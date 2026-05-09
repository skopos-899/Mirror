export const filterChips = ["Today", "3D", "7D", "14D", "30D", "Custom"];

export const mockUsageData = [
  { day: "M", values: [180] },
  { day: "T", values: [210] },
  { day: "W", values: [150] },
  { day: "T", values: [195] },
  { day: "F", values: [250] },
  { day: "S", values: [320] },
  { day: "S", values: [260] }
];

export const userCircle = [
  { rank: 1, id: "u2", name: "David M.", avg: "2h 45m", color: "text-rank-1", you: false, streak: 18, shape: [60,80,90,75,85,110,80] },
  { rank: 2, id: "u1", name: "You", avg: "3h 12m", color: "text-rank-2", you: true, streak: 12, shape: [180,210,150,195,250,320,260] },
  { rank: 3, id: "u3", name: "Sarah K.", avg: "4h 05m", color: "text-rank-3", you: false, streak: 4, shape: [210,240,280,180,300,380,320] }
];

export const mockApps = [
  { name: "Instagram", category: "Social", duration: "1h 12m", delta: "↑ 14m", deltaType: "up", percent: 0.6 },
  { name: "Chrome", category: "Utility", duration: "45m", delta: "↓ 8m", deltaType: "down", percent: 0.35 },
  { name: "Spotify", category: "Entertainment", duration: "38m", delta: "↑ 2m", deltaType: "up", percent: 0.3 },
  { name: "Messages", category: "Social", duration: "24m", delta: "↓ 12m", deltaType: "down", percent: 0.2 },
  { name: "Maps", category: "Navigation", duration: "18m", delta: "↑ 18m", deltaType: "up", percent: 0.15 },
];
