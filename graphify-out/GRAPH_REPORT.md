# Graph Report - DARUMA  (2027-01-02)

## Corpus Check
- 60 files · ~67,366 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 34 file(s) not represented in the graph (top: .xml 20, (none) 4, .exe 2)

## Summary
- 385 nodes · 691 edges · 25 communities (15 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6701ad4a`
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
- BuildTask.kt

## God Nodes (most connected - your core abstractions)
1. `DarumaWidgetRenderer` - 20 edges
2. `compilerOptions` - 18 edges
3. `Daruma()` - 17 edges
4. `framer-motion` - 15 edges
5. `react` - 15 edges
6. `compilerOptions` - 15 edges
7. `HomeScreen()` - 14 edges
8. `Goal` - 14 edges
9. `Shell()` - 12 edges
10. `useApp()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Header()` --calls--> `Daruma()`  [EXTRACTED]
  src/App.tsx → src/components/Daruma.tsx
- `Shell()` --calls--> `AchievementsScreen()`  [EXTRACTED]
  src/App.tsx → src/screens/AchievementsScreen.tsx
- `Shell()` --calls--> `HomeScreen()`  [EXTRACTED]
  src/App.tsx → src/screens/HomeScreen.tsx
- `App()` --calls--> `AppProvider()`  [EXTRACTED]
  src/App.tsx → src/state/AppContext.tsx
- `AddGoalFormProps` --references--> `Goal`  [EXTRACTED]
  src/components/AddGoalForm.tsx → src/types.ts

## Import Cycles
- None detected.

## Communities (25 total, 10 thin omitted)

### Community 0 - "App.tsx"
Cohesion: 0.12
Nodes (22): react-router-dom, App(), Header(), Shell(), Toast(), BottomNav(), TABS, Confetti() (+14 more)

### Community 1 - "types.ts"
Cohesion: 0.07
Nodes (56): dependencies, framer-motion@^13.4.3, react@^19.2.8, react-router-dom@^7.18.8, framer-motion, react, AddGoalForm(), submit() (+48 more)

### Community 2 - "package.json"
Cohesion: 0.07
Nodes (35): react-dom@^19.2.8, devDependencies, oxlint@^1.81.0, @tauri-apps/api@^2.12.0, @tauri-apps/cli@^2.11.5, @tauri-apps/plugin-notification@^2.5.0, @types/node@^24.13.3, @types/react@^19.2.18 (+27 more)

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
Cohesion: 0.17
Nodes (21): dateStr(), examples(), loadSync(), maybeUpgrade(), recordRemovedSeed(), sanitize(), useGoals(), startOfDay() (+13 more)

### Community 8 - "daruma_process.py"
Cohesion: 0.35
Nodes (6): draw_eyes(), erase_kanji(), find_kanji_bbox(), main(), remove_background(), shift_red_hue()

### Community 9 - "dnd-browser-test.mjs"
Cohesion: 0.22
Nodes (8): errors, evalJs(), list, orderNow(), pending, rects, send(), ws

### Community 10 - "check-classes.cjs"
Cohesion: 0.18
Nodes (7): css, defined, files, fs, missing, path, used

### Community 11 - "DarumaWidgetRenderer.kt"
Cohesion: 0.12
Nodes (4): DarumaWidgetRenderer, GoalsSnapshot, GoalSummary, Slide

### Community 12 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 17 - "MainActivity"
Cohesion: 0.14
Nodes (3): MainActivity, DarumaMediumWidgetProvider, DarumaWidgetProvider

### Community 18 - "BuildTask.kt"
Cohesion: 0.15
Nodes (3): BuildTask, Config, RustPlugin

## Knowledge Gaps
- **1 isolated node(s):** `daruma`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 148 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `types.ts` to `App.tsx`, `package.json`, `useGoals.ts`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `daruma` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12299465240641712 - nodes in this community are weakly interconnected._
- **Why does `framer-motion` connect `types.ts` to `App.tsx`, `package.json`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06590151795631248 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07057057057057058 - nodes in this community are weakly interconnected._
- **Should `tauri.conf.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._