import React from 'react';
import { FilterChips, MiniGraph, AppRow, InsightCard } from '../components/Shared';
import { mockApps } from '../lib/data';
import { useAppContext } from '../AppContext';

import { useUsageData, CustomRange } from '../hooks/useUsageData';

export default function Dashboard({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const [filter, setFilter] = React.useState('7D');
  const [customRange, setCustomRange] = React.useState<CustomRange | null>(null);
  const { currentUser, usage, isLoading } = useAppContext();

  const { sortedApps, isLoading: isUsageLoading } = useUsageData(filter, customRange);

  // Calculate today's usage and yesterday's for delta
  const userUsage = usage.filter(u => u.userId === (currentUser?.id || "u1")).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const todayRecord = userUsage.length > 0 ? userUsage[0] : null;
  const yesterdayRecord = userUsage.length > 1 ? userUsage[1] : null;

  const todayMinutes = todayRecord ? todayRecord.totalMinutes : 0; // Default to 0 if not present
  const todayHours = Math.floor(todayMinutes / 60);
  const todayMins = todayMinutes % 60;

  const yesterdayMinutes = yesterdayRecord ? yesterdayRecord.totalMinutes : 0;
  const diffMinutes = todayMinutes - yesterdayMinutes;
  
  const diffStr = diffMinutes !== 0 ? `${Math.abs(Math.floor(diffMinutes / 60))}h ${Math.abs(diffMinutes % 60)}m` : '0m';
  const deltaText = yesterdayMinutes === 0 ? "No data from yesterday" : diffMinutes > 0 ? `↑ ${diffStr} more than yesterday` : `↓ ${diffStr} less than yesterday`;

  const initial = currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'M';
  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: '2-digit' }).toUpperCase().replace(',', ' ·');

  const formattedApps = sortedApps.map(app => ({
    ...app,
    duration: app.time, // Map time to duration for AppRow
    delta: "", // No delta for now in dashboard apps
    deltaType: "down"
  }));

  return (
    <div className="flex flex-col w-full min-h-full">
      {/* Section 1 - Date + Greeting - STICKY HEADER */}
      <div className="sticky top-0 z-50 bg-base/90 backdrop-blur-md flex justify-between items-center px-4 pt-6 pb-4 border-b border-border-subtle/50">
        <span className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase">{dateStr}</span>
        <div 
          className="w-8 h-8 rounded-full bg-surface-2 flex items-center justify-center cursor-pointer hover:bg-surface-3 transition-colors"
          onClick={() => setActiveTab('settings')}
        >
          <span className="font-heading text-secondary text-sm">{initial}</span>
        </div>
      </div>

      {/* Section 2 - Hero */}
      <div className="px-4 py-4">
        <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase">TODAY'S SCREENTIME</div>
        {isLoading ? (
          <div className="font-mono text-[clamp(2.5rem,10vw,4.5rem)] text-ghost leading-none mt-3 animate-pulse">
            --h --m
          </div>
        ) : (
          <div>
            <div className="font-mono text-[clamp(2.5rem,10vw,4.5rem)] text-primary leading-none tracking-[-0.04em] mt-3">
              {todayHours}<span className="text-secondary text-[clamp(1.75rem,7vw,3rem)] ml-[1px]">h</span> {todayMins}<span className="text-secondary text-[clamp(1.75rem,7vw,3rem)] ml-[1px]">m</span>
            </div>
            <div className={diffMinutes > 0 ? "font-mono text-[11px] text-delta-up mt-4" : diffMinutes < 0 ? "font-mono text-[11px] text-delta-down mt-4" : "font-mono text-[11px] text-ghost mt-4"}>
              {deltaText}
            </div>
          </div>
        )}
      </div>
      
      <div className="px-4">
        <div className="h-px bg-border-subtle w-full my-2" />
      </div>

      {/* Section 3 - Filter Chips */}
      <div className="mt-2">
        <FilterChips 
          active={filter} 
          setActive={setFilter} 
          customRange={customRange}
          onCustomRangeSelect={(start, end) => {
            setCustomRange({ start, end });
            setFilter('Custom');
          }}
        />
      </div>

      {/* Section 4 - Trend mini-graph */}
      <div className="mt-2">
        <MiniGraph filter={filter} customRange={customRange} />
      </div>

      {/* Section 6 - Top Apps */}
      <div className="px-4 mt-8 mb-4">
        <div className="font-mono text-[11px] text-ghost tracking-[0.08em] uppercase mb-2">TOP APPS · {filter.toUpperCase()}</div>
        <div className="flex flex-col">
          {isLoading || isUsageLoading ? (
            <div className="w-full bg-surface-2 rounded h-16 animate-pulse" />
          ) : formattedApps.length === 0 ? (
            <div className="font-body text-ghost text-[13px] py-4">No app tracking data available for {filter}.</div>
          ) : (
            formattedApps.slice(0, 3).map(app => (
              <AppRow key={app.name} app={app} />
            ))
          )}
        </div>
        <div className="text-right mt-3">
          <span 
            className="font-body text-[13px] text-ghost cursor-pointer hover:text-primary transition-colors"
            onClick={() => setActiveTab('settings')}
          >
            Configure →
          </span>
        </div>
      </div>

      {/* Section 7 - Insight */}
      <div className="px-4 mt-6 pb-8">
        <InsightCard 
          label="INSIGHT"
          text="Usage data is now directly synced with your Google Sheet. It will automatically rehydrate on page load."
          timestamp="Based on live circle data."
        />
      </div>
    </div>
  );
}
