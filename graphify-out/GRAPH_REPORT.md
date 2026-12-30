# Graph Report - DARUMA  (2026-12-30)

## Corpus Check
- 58 files · ~68,128 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 30 file(s) not represented in the graph (top: .xml 19, (none) 4, .properties 2)

## Summary
- 383 nodes · 686 edges · 24 communities (14 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8d1e6b99`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- App.tsx
- types.ts
- package.json
- tauri.conf.json
- compilerOptions
- compilerOptions
- lib.rs
- useGoals.ts
- daruma_process.py
- dnd-browser-test.mjs
- check-classes.cjs
- DarumaWidgetRenderer.kt
- .oxlintrc.json
- tsconfig.json
- daruma
- MainActivity
- RustPlugin.kt

## God Nodes (most connected - your core abstractions)
1. `Daruma()` - 18 edges
2. `compilerOptions` - 18 edges
3. `DarumaWidgetRenderer` - 17 edges
4. `framer-motion` - 15 edges
5. `react` - 15 edges
6. `compilerOptions` - 15 edges
7. `Goal` - 14 edges
8. `HomeScreen()` - 14 edges
9. `Shell()` - 12 edges
10. `useApp()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `handleComplete()` --indirect_call--> `playTaiko()`  [INFERRED]
  src/screens/HomeScreen.tsx → src/lib/sfx.ts
- `Header()` --calls--> `Daruma()`  [EXTRACTED]
  src/App.tsx → src/components/Daruma.tsx
- `Shell()` --calls--> `AchievementsScreen()`  [EXTRACTED]
  src/App.tsx → src/screens/AchievementsScreen.tsx
- `Shell()` --calls--> `HomeScreen()`  [EXTRACTED]
  src/App.tsx → src/screens/HomeScreen.tsx
- `App()` --calls--> `AppProvider()`  [EXTRACTED]
  src/App.tsx → src/state/AppContext.tsx

## Import Cycles
- None detected.

## Communities (24 total, 10 thin omitted)

### Community 0 - "App.tsx"
Cohesion: 0.14
Nodes (22): framer-motion, react-router-dom, App(), Header(), Shell(), Toast(), BottomNav(), TABS (+14 more)

### Community 1 - "types.ts"
Cohesion: 0.06
Nodes (50): AddGoalForm(), submit(), AddGoalFormProps, BrushStroke(), Daruma(), DarumaProps, darumaSvgMarkup(), Eye() (+42 more)

### Community 2 - "package.json"
Cohesion: 0.06
Nodes (40): dependencies, framer-motion@^13.4.3, react@^19.2.8, react-dom@^19.2.8, react-router-dom@^7.18.8, devDependencies, oxlint@^1.81.0, @tauri-apps/api@^2.12.0 (+32 more)

### Community 3 - "tauri.conf.json"
Cohesion: 0.08
Nodes (23): app, security, windows, build, beforeBuildCommand, beforeDevCommand, devUrl, frontendDist (+15 more)

### Community 4 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 5 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 6 - "lib.rs"
Cohesion: 0.19
Nodes (6): data_file(), register_aumid(), run(), SetCurrentProcessExplicitAppUserModelID(), storage_load(), storage_save()

### Community 7 - "useGoals.ts"
Cohesion: 0.15
Nodes (24): dateStr(), examples(), loadSync(), maybeUpgrade(), recordRemovedSeed(), sanitize(), useGoals(), startOfDay() (+16 more)

### Community 8 - "daruma_process.py"
Cohesion: 0.16
Nodes (7): draw_eyes(), erase_kanji(), find_kanji_bbox(), main(), remove_background(), shift_red_hue(), BuildTask

### Community 9 - "dnd-browser-test.mjs"
Cohesion: 0.22
Nodes (8): errors, evalJs(), list, orderNow(), pending, rects, send(), ws

### Community 10 - "check-classes.cjs"
Cohesion: 0.18
Nodes (7): css, defined, files, fs, missing, path, used

### Community 11 - "DarumaWidgetRenderer.kt"
Cohesion: 0.12
Nodes (4): DarumaWidgetRenderer, GoalsSnapshot, GoalSummary, WidgetPresentation

### Community 12 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 17 - "MainActivity"
Cohesion: 0.14
Nodes (3): MainActivity, DarumaMediumWidgetProvider, DarumaWidgetProvider

## Knowledge Gaps
- **1 isolated node(s):** `daruma`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 150 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `package.json` to `App.tsx`, `types.ts`, `useGoals.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `daruma` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.14408602150537633 - nodes in this community are weakly interconnected._
- **Why does `framer-motion` connect `App.tsx` to `types.ts`, `package.json`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0649692712906058 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06025369978858351 - nodes in this community are weakly interconnected._
- **Should `tauri.conf.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._