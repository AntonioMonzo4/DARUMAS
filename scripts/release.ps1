# Crea una nueva versión de DARUMA: actualiza el número en todos los archivos,
# compila, etiqueta en GitHub y publica la Release con los adjuntos.
#
# Uso:
#   .\scripts\release.ps1 -Version 0.3.0
#
# Requisitos: git, gh (autenticado), Node, Rust, Android SDK/NDK (para la APK).

param(
  [Parameter(Mandatory = $true)][string]$Version,
  [string]$Notes = ''
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root

Write-Host "==> Actualizando versión a $Version en los archivos..." -ForegroundColor Cyan

# package.json
$pkg = Get-Content package.json -Raw
$pkg = $pkg -replace '"version":\s*"[^"]+"', ('"version": "' + $Version + '"')
Set-Content package.json $pkg -NoNewline

# tauri.conf.json
$conf = Get-Content src-tauri/tauri.conf.json -Raw
$conf = $conf -replace '"version":\s*"[^"]+"', ('"version": "' + $Version + '"')
Set-Content src-tauri/tauri.conf.json $conf -NoNewline

# src/version.ts
Set-Content src/version.ts "/** Versión de la app — sincronizada con package.json y src-tauri/tauri.conf.json */`nexport const APP_VERSION = '$Version'`n"

Write-Host "==> Compilando app de escritorio..." -ForegroundColor Cyan
cmd /c "npm run tauri:build > `$env:TEMP\daruma-release-desktop.log 2>&1"
if ($LASTEXITCODE -ne 0) { throw 'Falló el build de escritorio' }

Write-Host "==> Compilando APK de Android..." -ForegroundColor Cyan
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
cmd /c "npx tauri android build > `$env:TEMP\daruma-release-android.log 2>&1"
# El paso del symlink falla en Windows sin Modo Desarrollador: es esperado.
Copy-Item "src-tauri\target\aarch64-linux-android\release\libdaruma_lib.so" "src-tauri\gen\android\app\src\main\jniLibs\arm64-v8a\libdaruma_lib.so" -Force
cmd /c "set ANDROID_HOME=$env:ANDROID_HOME&& cd /d src-tauri\gen\android && gradlew.bat assembleArm64Release -x rustBuildArm64Release > `$env:TEMP\daruma-release-gradle.log 2>&1"
if ($LASTEXITCODE -ne 0) { throw 'Falló el build de la APK' }

Write-Host "==> Firmando la APK..." -ForegroundColor Cyan
$apksigner = "$env:LOCALAPPDATA\Android\Sdk\build-tools\36.0.0\apksigner.bat"
& $apksigner sign --ks daruma-release.keystore --ks-pass "pass:daruma2026" --key-pass "pass:daruma2026" `
  --out "releases\DARUMA-$Version-arm64.apk" "src-tauri\gen\android\app\build\outputs\apk\arm64\release\app-arm64-release-unsigned.apk"
& $apksigner verify "releases\DARUMA-$Version-arm64.apk"

Write-Host "==> Copiando artefactos versionados a releases\..." -ForegroundColor Cyan
New-Item -ItemType Directory -Force -Path releases | Out-Null
Copy-Item "src-tauri\target\release\bundle\nsis\DARUMA_${Version}_x64-setup.exe" "releases\DARUMA-$Version-instalador.exe" -Force
Copy-Item "src-tauri\target\release\daruma.exe" "releases\DARUMA-$Version-portable.exe" -Force

Write-Host "==> Commit, etiqueta y Release en GitHub..." -ForegroundColor Cyan
git add -A
git commit -m "v${Version}: nueva versión"
git tag "v$Version"
git push origin main
git push origin "v$Version"

if ($Notes -ne '') {
  gh release create "v$Version" "releases\DARUMA-$Version-arm64.apk" "releases\DARUMA-$Version-instalador.exe" "releases\DARUMA-$Version-portable.exe" --title "DARUMA v$Version" --notes "$Notes"
} else {
  gh release create "v$Version" "releases\DARUMA-$Version-arm64.apk" "releases\DARUMA-$Version-instalador.exe" "releases\DARUMA-$Version-portable.exe" --title "DARUMA v$Version" --generate-notes
}

Write-Host "==> ¡Release v$Version publicada!" -ForegroundColor Green
