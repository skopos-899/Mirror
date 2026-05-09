import React from 'react';
import { cn } from '../lib/utils';
import { Home, LineChart, BarChart2, SlidersHorizontal } from 'lucide-react';

export function Navigation({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) {
  const tabs = [
    { id: 'dashboard', icon: Home },
    { id: 'trends', icon: LineChart },
    { id: 'leaderboard', icon: BarChart2 },
    { id: 'settings', icon: SlidersHorizontal },
  ];

  return (
    <div className="h-[56px] bg-base border-t border-border-subtle flex items-center justify-around px-4 sticky bottom-0 z-50">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="relative flex flex-col items-center justify-center w-12 h-full"
          >
            {isActive && (
              <div className="absolute top-0 w-6 h-[2px] bg-white-full rounded-b-sm" />
            )}
            <Icon 
              className={cn(
                "w-[22px] h-[22px] transition-colors duration-180",
                isActive ? "text-primary" : "text-ghost"
              )} 
              strokeWidth={1.5}
            />
          </button>
        );
      })}
    </div>
  );
}
