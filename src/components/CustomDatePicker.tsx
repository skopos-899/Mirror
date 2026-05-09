import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface CustomDatePickerProps {
  onClose: () => void;
  onApply: (start: Date, end: Date) => void;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June', 
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function CustomDatePicker({ onClose, onApply }: CustomDatePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [start, setStart] = useState<Date | null>(null);
  const [end, setEnd] = useState<Date | null>(null);
  const [isEditingYear, setIsEditingYear] = useState(false);
  const [yearInput, setYearInput] = useState(currentMonth.getFullYear().toString());

  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const todayDate = new Date();
  todayDate.setHours(23, 59, 59, 999);

  const isFuture = (d: Date) => {
    return d.getTime() > todayDate.getTime();
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const nextMonthObj = new Date(year, month + 1, 1);
  const canGoNextMonth = !isFuture(nextMonthObj);

  const handleNextMonth = () => {
    if (canGoNextMonth) {
      setCurrentMonth(nextMonthObj);
    }
  };

  const handleYearSubmit = () => {
    const newYear = parseInt(yearInput, 10);
    if (!isNaN(newYear) && newYear > 1900 && newYear <= todayDate.getFullYear()) {
      setCurrentMonth(new Date(newYear, month, 1));
    } else {
      setYearInput(year.toString());
    }
    setIsEditingYear(false);
  };

  const isSameDay = (d1: Date | null, d2: Date) => {
    if (!d1) return false;
    return d1.getFullYear() === d2.getFullYear() && 
           d1.getMonth() === d2.getMonth() && 
           d1.getDate() === d2.getDate();
  };

  const isBefore = (d1: Date, d2: Date) => {
    return d1.getTime() < d2.getTime();
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(year, month, day);
    if (isFuture(clickedDate)) return;

    if (!start || (start && end)) {
      setStart(clickedDate);
      setEnd(null);
    } else if (isBefore(clickedDate, start)) {
      setStart(clickedDate);
      setEnd(null);
    } else {
      setEnd(clickedDate);
    }
  };

  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-[340px] bg-base border border-border-strong rounded-[24px] overflow-hidden flex flex-col shadow-modal">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-border-subtle">
          <h2 className="font-heading text-[18px] text-primary">Select Date Range</h2>
          <button onClick={onClose} className="text-secondary hover:text-primary transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between px-5 py-4">
          <button onClick={handlePrevMonth} className="text-secondary hover:text-primary transition-colors p-1">
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-1 font-heading text-[16px] text-primary">
            <span>{MONTHS[month]}</span>
            {isEditingYear ? (
              <input
                type="number"
                value={yearInput}
                onChange={(e) => setYearInput(e.target.value)}
                onBlur={handleYearSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleYearSubmit()}
                className="w-14 bg-surface-2 border border-border-strong text-primary rounded px-1 outline-none text-center"
                autoFocus
              />
            ) : (
              <span onClick={() => { setYearInput(year.toString()); setIsEditingYear(true); }} className="cursor-pointer hover:text-white-full">
                {year}
              </span>
            )}
          </div>
          <button onClick={handleNextMonth} disabled={!canGoNextMonth} className={cn("transition-colors p-1", canGoNextMonth ? "text-secondary hover:text-primary" : "text-ghost cursor-not-allowed opacity-50")}>
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="px-5 pb-2">
          <div className="grid grid-cols-7 mb-3 text-center">
            {weekDays.map((d, i) => (
              <div key={i} className="font-mono text-[11px] text-ghost">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1 text-center font-body text-[14px]">
            {/* Empty slots for spacing before 1st day */}
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            
            {days.map((day) => {
              const currentDateObj = new Date(year, month, day);
              const disabled = isFuture(currentDateObj);
              const isStart = isSameDay(start, currentDateObj);
              const isEnd = isSameDay(end, currentDateObj);
              const inRange = start && end && isBefore(start, currentDateObj) && isBefore(currentDateObj, end);
              const isSelected = isStart || isEnd;

              return (
                <div key={day} className="relative w-full h-10 flex items-center justify-center">
                  {(inRange || (isStart && end && !isSameDay(start, end)) || (isEnd && start && !isSameDay(start, end))) && (
                    <div className={cn(
                      "absolute h-full bg-surface-2",
                      inRange ? "w-full" : isStart ? "w-1/2 right-0" : "w-1/2 left-0"
                    )} />
                  )}
                  
                  <button 
                    onClick={() => handleDateClick(day)}
                    disabled={disabled}
                    className={cn(
                      "relative z-10 w-9 h-9 flex items-center justify-center rounded-full transition-colors",
                      isSelected ? "bg-white-full text-inverse" : 
                      inRange ? "text-primary" : 
                      disabled ? "text-ghost cursor-not-allowed opacity-50" : "text-primary hover:bg-surface-3"
                    )}
                  >
                    {day}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="px-5 py-4 border-t border-border-subtle flex justify-end gap-3 pb-5">
          <button 
            onClick={onClose}
            className="px-5 py-2 rounded-full font-body text-[14px] text-secondary border border-border-strong hover:bg-surface-2 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => onApply(start!, end || start!)}
            className="px-5 py-2 rounded-full font-body text-[14px] bg-white-full text-inverse hover:opacity-90 transition-opacity"
            disabled={!start}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
