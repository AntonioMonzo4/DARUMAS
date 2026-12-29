use std::fs;
use std::path::PathBuf;
use tauri::Manager;

#[cfg(desktop)]
use tauri::menu::{MenuBuilder, MenuItemBuilder};
#[cfg(desktop)]
use tauri::tray::{TrayIconBuilder, TrayIconEvent};

/// Portable-first data file: next to the executable if that folder is
/// writable, otherwise the app data dir.
fn data_file(app: &tauri::AppHandle) -> PathBuf {
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let probe = dir.join(".daruma-write-test");
            if fs::write(&probe, b"ok").is_ok() {
                let _ = fs::remove_file(&probe);
                return dir.join("daruma-goals.json");
            }
        }
    }
    let dir = app
        .path()
        .app_data_dir()
        .unwrap_or_else(|_| PathBuf::from("."));
    let _ = fs::create_dir_all(&dir);
    dir.join("daruma-goals.json")
}

#[tauri::command]
fn storage_load(app: tauri::AppHandle) -> Option<String> {
    fs::read_to_string(data_file(&app)).ok()
}

#[tauri::command]
fn storage_save(app: tauri::AppHandle, data: String) -> Result<(), String> {
    let path = data_file(&app);
    if let Some(parent) = path.parent() {
        let _ = fs::create_dir_all(parent);
    }
    fs::write(path, data).map_err(|e| e.to_string())
}

#[cfg(windows)]
#[link(name = "shell32")]
extern "system" {
    fn SetCurrentProcessExplicitAppUserModelID(app_id: *const u16) -> i32;
}

/// Unpackaged (portable) exes have no registered AppUserModelID, so WinRT
/// toasts would silently fail. Register it under HKCU + set it on this
/// process so notifications render from any folder.
#[cfg(windows)]
fn register_aumid(id: &str, display: &str) {
    use std::process::{Command, Stdio};

    let key = format!(r"HKCU\Software\Classes\AppUserModelId\{id}");
    let _ = Command::new("reg")
        .args(["add", &key, "/v", "DisplayName", "/t", "REG_SZ", "/d", display, "/f"])
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status();

    let wide: Vec<u16> = id.encode_utf16().chain(std::iter::once(0)).collect();
    unsafe { SetCurrentProcessExplicitAppUserModelID(wide.as_ptr()) };
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .invoke_handler(tauri::generate_handler![storage_load, storage_save])
        .setup(|app| {
            let _ = &app; // used on desktop builds (tray / AUMID)

            // Toasts need a registered AUMID when running unpackaged (portable exe)
            #[cfg(windows)]
            register_aumid(app.config().identifier.as_str(), "DARUMA");

            // Desktop-only: system tray (show / quit) + close-to-tray behaviour.
            #[cfg(desktop)]
            {
                // Tray: show window / quit
                let show = MenuItemBuilder::with_id("show", "Mostrar DARUMA").build(app)?;
                let quit = MenuItemBuilder::with_id("quit", "Salir").build(app)?;
                let menu = MenuBuilder::new(app).items(&[&show, &quit]).build()?;

                let mut tray = TrayIconBuilder::with_id("main-tray")
                    .tooltip("DARUMA · Metas y objetivos")
                    .menu(&menu)
                    .show_menu_on_left_click(true)
                    .on_menu_event(|app, event| match event.id.as_ref() {
                        "show" => {
                            if let Some(w) = app.get_webview_window("main") {
                                let _ = w.show();
                                let _ = w.unminimize();
                                let _ = w.set_focus();
                            }
                        }
                        "quit" => {
                            // Give the frontend's debounced save (350ms) time to flush
                            let handle = app.clone();
                            std::thread::spawn(move || {
                                std::thread::sleep(std::time::Duration::from_millis(450));
                                handle.exit(0);
                            });
                        }
                        _ => {}
                    })
                    .on_tray_icon_event(|tray, event| {
                        if let TrayIconEvent::DoubleClick { .. } = event {
                            if let Some(w) = tray.app_handle().get_webview_window("main") {
                                let _ = w.show();
                                let _ = w.unminimize();
                                let _ = w.set_focus();
                            }
                        }
                    });

                if let Some(icon) = app.default_window_icon() {
                    tray = tray.icon(icon.clone());
                }
                tray.build(app)?;

                // Closing the window hides it to the tray instead of quitting
                if let Some(win) = app.get_webview_window("main") {
                    let win_hide = win.clone();
                    win.on_window_event(move |event| {
                        if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                            api.prevent_close();
                            let _ = win_hide.hide();
                        }
                    });
                }
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
