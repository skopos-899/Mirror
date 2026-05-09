# Graph Report - Mirror_Updated-main  (2026-05-08)

## Corpus Check
- 19 files · ~8,346 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 64 nodes · 125 edges · 6 communities (4 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]

## God Nodes (most connected - your core abstractions)
1. `useAppContext()` - 13 edges
2. `useUsageData()` - 8 edges
3. `cn()` - 8 edges
4. `usePermission()` - 5 edges
5. `FilterChips()` - 4 edges
6. `MiniGraph()` - 4 edges
7. `AppRow()` - 4 edges
8. `CustomRange` - 4 edges
9. `Settings()` - 4 edges
10. `CustomDatePicker()` - 3 edges

## Surprising Connections (you probably didn't know these)
- `Leaderboard()` --calls--> `useAppContext()`  [EXTRACTED]
  src/screens/Leaderboard.tsx → src/AppContext.tsx
- `App()` --calls--> `usePermission()`  [EXTRACTED]
  src/App.tsx → src/hooks/usePermission.ts
- `Settings()` --calls--> `useAppContext()`  [EXTRACTED]
  src/screens/Settings.tsx → src/AppContext.tsx
- `useUsageData()` --calls--> `useAppContext()`  [EXTRACTED]
  src/hooks/useUsageData.ts → src/AppContext.tsx
- `Dashboard()` --calls--> `useAppContext()`  [EXTRACTED]
  src/screens/Dashboard.tsx → src/AppContext.tsx

## Communities (6 total, 2 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.17
Nodes (10): fetchCircleData(), syncDailyUsage(), updateUserNameInSheet(), AppContext, AppContextType, AppProvider(), AppUsageRecord, SyncStatus (+2 more)

### Community 1 - "Community 1"
Cohesion: 0.23
Nodes (9): CustomDatePicker(), CustomDatePickerProps, MONTHS, AppRow(), FilterChips(), InsightCard(), cn(), Leaderboard() (+1 more)

### Community 2 - "Community 2"
Cohesion: 0.2
Nodes (7): Navigation(), PermissionStatus, usePermission(), PermissionRecoveryProps, formatSyncTime(), Settings(), App()

### Community 3 - "Community 3"
Cohesion: 0.32
Nodes (10): MiniGraph(), CustomRange, useUsageData(), filterChips, mockApps, mockUsageData, userCircle, Dashboard() (+2 more)

## Knowledge Gaps
- **16 isolated node(s):** `env`, `User`, `UsageRecord`, `AppUsageRecord`, `SyncStatus` (+11 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAppContext()` connect `Community 3` to `Community 0`, `Community 1`, `Community 2`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Why does `cn()` connect `Community 1` to `Community 2`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **What connects `env`, `User`, `UsageRecord` to the rest of the system?**
  _16 weakly-connected nodes found - possible documentation gaps or missing edges._