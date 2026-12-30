# Graph Report - DARUMA  (2026-12-30)

## Corpus Check
- 38 files · ~17,168 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: .xml 2, (none) 1, .icns 1)

## Summary
- 274 nodes · 472 edges · 18 communities (14 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `be46789b`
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
- useGoals.ts
- .oxlintrc.json
- tsconfig.json
- daruma
- react

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 18 edges
2. `Daruma()` - 16 edges
3. `compilerOptions` - 15 edges
4. `HomeScreen()` - 14 edges
5. `framer-motion` - 14 edges
6. `Goal` - 13 edges
7. `react` - 13 edges
8. `Shell()` - 10 edges
9. `useGoals()` - 10 edges
10. `useApp()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `submit()` --calls--> `playBrush()`  [EXTRACTED]
  src/components/AddGoalForm.tsx → src/lib/sfx.ts
- `handleComplete()` --indirect_call--> `playTaiko()`  [INFERRED]
  src/screens/HomeScreen.tsx → src/lib/sfx.ts
- `Header()` --calls--> `Daruma()`  [EXTRACTED]
  src/App.tsx → src/components/Daruma.tsx
- `TraditionSection()` --calls--> `Daruma()`  [EXTRACTED]
  src/components/TraditionSection.tsx → src/components/Daruma.tsx
- `GoalCardProps` --references--> `Goal`  [EXTRACTED]
  src/components/GoalCard.tsx → src/types.ts

## Import Cycles
- None detected.

## Communities (18 total, 4 thin omitted)

### Community 0 - "App.tsx"
Cohesion: 0.22
Nodes (14): framer-motion, react-router-dom, App(), Header(), Shell(), Toast(), BottomNav(), TABS (+6 more)

### Community 1 - "types.ts"
Cohesion: 0.08
Nodes (39): AddGoalForm(), submit(), AddGoalFormProps, BrushStroke(), Daruma(), DarumaProps, Eye(), EYE_L (+31 more)

### Community 2 - "package.json"
Cohesion: 0.08
Nodes (33): devDependencies, oxlint@^1.81.0, @tauri-apps/api@^2.12.0, @tauri-apps/cli@^2.11.5, @tauri-apps/plugin-notification@^2.5.0, @types/node@^24.13.3, @types/react@^19.2.18, @types/react-dom@^19.2.7 (+25 more)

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
Cohesion: 0.19
Nodes (16): handleComplete(), startOfDay(), useDueNotifications(), COLORS, makeConfettiBurst(), Piece, audio(), playBrush() (+8 more)

### Community 8 - "daruma_process.py"
Cohesion: 0.35
Nodes (6): draw_eyes(), erase_kanji(), find_kanji_bbox(), main(), remove_background(), shift_red_hue()

### Community 9 - "dnd-browser-test.mjs"
Cohesion: 0.22
Nodes (8): errors, evalJs(), list, orderNow(), pending, rects, send(), ws

### Community 10 - "check-classes.cjs"
Cohesion: 0.18
Nodes (7): css, defined, files, fs, missing, path, used

### Community 11 - "useGoals.ts"
Cohesion: 0.39
Nodes (10): dateStr(), examples(), loadSync(), maybeUpgrade(), recordRemovedSeed(), sanitize(), useGoals(), fileLoad() (+2 more)

### Community 12 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 17 - "react"
Cohesion: 0.25
Nodes (7): dependencies, framer-motion@^13.4.3, react@^19.2.8, react-dom@^19.2.8, react-router-dom@^7.18.8, react, react-dom

## Knowledge Gaps
- **1 isolated node(s):** `daruma`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 119 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `types.ts`, `package.json`, `useGoals.ts`, `useGoals.ts`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **What connects `daruma` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `types.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07756813417190776 - nodes in this community are weakly interconnected._
- **Why does `framer-motion` connect `App.tsx` to `types.ts`, `package.json`, `react`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07563025210084033 - nodes in this community are weakly interconnected._
- **Should `tauri.conf.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._