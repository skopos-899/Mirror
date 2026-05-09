import React, { useMemo, useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DataPoint, UserGraphData } from '../hooks/useUsageData';
import { cn } from '../lib/utils';

interface GraphSystemProps {
  data: UserGraphData[];
  height?: number;
  showComparison?: boolean;
  activeUserId?: string | null;
  onHover?: (point: DataPoint | null, userId: string | null) => void;
  simplified?: boolean;
}

export function GraphSystem({ 
  data, 
  height = 200, 
  showComparison = true, 
  activeUserId = null,
  onHover,
  simplified = false
}: GraphSystemProps) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [touchX, setTouchX] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Calculate dynamic global max for true proportional scaling
  const dynamicMax = useMemo(() => {
    let highest = 0;
    data.forEach(user => {
      // Only consider visible users for scaling if showComparison is applied, 
      // but for honesty, we scale across all provided data in the current view.
      user.points.forEach(p => {
        if (p.value > highest) highest = p.value;
      });
    });
    
    // Set a sensible minimum baseline (e.g., 2 hours) so very low days don't look massive
    const baseline = Math.max(highest, 120); 
    // Add 20% padding above the highest point so the graph breathes
    return baseline * 1.2; 
  }, [data]);

  const processedData = useMemo(() => {
    return data.map(user => {
      const points = user.points.map((p, i) => {
        // Map x from 5 to 95 for horizontal padding
        const x = 5 + (i / (Math.max(user.points.length - 1, 1))) * 90;
        // True proportional scaling without hard clamping unless it exceeds the padded max
        const y = 100 - Math.min((p.value / dynamicMax) * 100, 100);
        return { x, y, raw: p };
      });

      // Simple Bezier smoothing
      let path = "";
      if (points.length > 1) {
        path = `M ${points[0].x},${points[0].y}`;
        for (let i = 0; i < points.length - 1; i++) {
          const p0 = points[i];
          const p1 = points[i + 1];
          const cp1x = p0.x + (p1.x - p0.x) / 2;
          path += ` C ${cp1x},${p0.y} ${cp1x},${p1.y} ${p1.x},${p1.y}`;
        }
      }

      const fillPath = path ? `${path} L 95,100 L 5,100 Z` : "";

      return {
        ...user,
        points,
        path,
        fillPath
      };
    });
  }, [data]);

  const handlePointer = (e: React.PointerEvent | React.TouchEvent) => {
    if (simplified || !svgRef.current) return;
    
    const rect = svgRef.current.getBoundingClientRect();
    let clientX = 0;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
    } else {
      clientX = (e as React.PointerEvent).clientX;
    }

    const x = ((clientX - rect.left) / rect.width) * 100;
    setTouchX(x);

    // Find closest index
    const currentUser = processedData.find(u => u.isCurrentUser);
    if (currentUser) {
      const idx = Math.min(
        Math.max(Math.round((x / 100) * (currentUser.points.length - 1)), 0),
        currentUser.points.length - 1
      );
      setHoverIndex(idx);
      if (onHover) onHover(currentUser.points[idx].raw, currentUser.userId);
    }
  };

  const handlePointerLeave = () => {
    setHoverIndex(null);
    setTouchX(null);
    if (onHover) onHover(null, null);
  };

  const activePoint = useMemo(() => {
    if (hoverIndex === null) return null;
    const currentUser = processedData.find(u => u.isCurrentUser);
    return currentUser ? currentUser.points[hoverIndex] : null;
  }, [hoverIndex, processedData]);

  return (
    <div className="relative w-full select-none touch-none" style={{ height }}>
      {/* Grid Lines */}
      {!simplified && (
        <div className="absolute inset-0 flex flex-col justify-between py-6 px-4 opacity-20">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-full h-px border-t border-dashed border-white/30" />
          ))}
        </div>
      )}

      <svg 
        ref={svgRef}
        className="w-full h-full overflow-visible" 
        viewBox="0 0 100 100" 
        preserveAspectRatio="none"
        onPointerMove={handlePointer}
        onPointerLeave={handlePointerLeave}
        onTouchMove={handlePointer}
        onTouchEnd={handlePointerLeave}
      >
        <AnimatePresence>
          {processedData.map((user) => {
            const isSecondary = !user.isCurrentUser;
            if (isSecondary && !showComparison) return null;

            const isMuted = activeUserId ? activeUserId !== user.userId : isSecondary;
            const opacity = isMuted ? (isSecondary ? 0.15 : 0.3) : (user.isCurrentUser ? 1 : 0.8);
            const strokeWidth = user.isCurrentUser ? 1.5 : 1;

            return (
              <g key={user.userId}>
                {/* Fill Gradient (only for current user) */}
                {user.isCurrentUser && !simplified && (
                  <motion.path
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.1 }}
                    transition={{ duration: 1 }}
                    d={user.fillPath}
                    fill="url(#graphGradient)"
                  />
                )}
                
                {/* Main Line */}
                <motion.path
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity }}
                  transition={{ duration: 1.2, ease: "circOut" }}
                  d={user.path}
                  fill="none"
                  stroke={user.isCurrentUser ? "var(--color-graph-line)" : "var(--color-graph-compare)"}
                  strokeWidth={strokeWidth}
                  vectorEffect="non-scaling-stroke"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </AnimatePresence>

        {/* Hover Indicator */}
        {!simplified && activePoint && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <line 
              x1={activePoint.x} y1="0" x2={activePoint.x} y2="100" 
              stroke="white" strokeWidth="0.5" strokeDasharray="2,2" opacity="0.3"
            />
            <circle 
              cx={activePoint.x} cy={activePoint.y} r="1.5" 
              fill="var(--color-graph-line)" stroke="white" strokeWidth="0.5"
            />
          </motion.g>
        )}

        <defs>
          <linearGradient id="graphGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-graph-line)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--color-graph-line)" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Modern Tooltip Overlay */}
      {!simplified && activePoint && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute z-50 pointer-events-none"
          style={{ 
            left: `${activePoint.x}%`, 
            top: `${activePoint.y}%`,
            transform: `translate(${activePoint.x > 70 ? '-110%' : '10%'}, -120%)`
          }}
        >
          <div className="bg-surface-3/90 backdrop-blur-md border border-white/10 rounded-lg p-3 shadow-2xl min-w-[140px]">
             <div className="font-mono text-[10px] text-ghost uppercase tracking-wider mb-1">
               {activePoint.raw.label}
             </div>
             <div className="font-heading text-lg text-white leading-tight">
               {Math.floor(activePoint.raw.value / 60)}h {activePoint.raw.value % 60}m
             </div>
             <div className="flex items-center gap-2 mt-2">
                <div className={cn(
                  "font-mono text-[10px]",
                  activePoint.raw.delta! <= 0 ? "text-delta-down" : "text-delta-up"
                )}>
                  {activePoint.raw.delta! <= 0 ? '↓' : '↑'} {Math.abs(activePoint.raw.delta!)}m
                </div>
                <div className="h-3 w-px bg-white/10" />
                <div className="font-mono text-[10px] text-primary">
                  {activePoint.raw.streakStatus === 'On Fire' ? '🔥' : '✨'} {activePoint.raw.streakStatus}
                </div>
             </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
