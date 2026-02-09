'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { AppSettings } from '@/lib/settings-store';

interface DailyGoalScreenProps {
  settings: AppSettings;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onBack: () => void;
}

const GOAL_OPTIONS = [5, 10, 15, 20, 30, 45, 60, 90, 120];
const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const TIME_OPTIONS = [
  '6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM',
  '8:00 PM', '9:00 PM', '10:00 PM'
];

export function DailyGoalScreen({
  settings,
  onUpdateSettings,
  onBack
}: DailyGoalScreenProps) {
  // Local state for editing
  const [weeklyDays, setWeeklyDays] = useState<boolean[]>(settings.weeklyScheduleDays);
  const [goalMinutes, setGoalMinutes] = useState(settings.dailyGoalMinutes);
  const [reminderEnabled, setReminderEnabled] = useState(settings.readingReminderEnabled);
  const [reminderTime, setReminderTime] = useState(settings.readingReminderTime);

  const [showGoalDropdown, setShowGoalDropdown] = useState(false);
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleDay = (index: number) => {
    const updated = [...weeklyDays];
    updated[index] = !updated[index];
    setWeeklyDays(updated);
  };

  const handleSave = () => {
    onUpdateSettings({
      weeklyScheduleDays: weeklyDays,
      dailyGoalMinutes: goalMinutes,
      readingReminderEnabled: reminderEnabled,
      readingReminderTime: reminderTime,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  // Calculate estimated books per month (rough estimate: 30 min/day = ~2 books)
  const booksPerMonth = Math.round((goalMinutes / 30) * 2);

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center px-4 py-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold flex-1 text-center pr-10">Daily Goal</h1>
        </div>
      </header>

      <div className="flex-1 px-4 py-6 overflow-y-auto">
        {/* Illustration */}
        <div className="flex justify-center mb-6">
          <div className="relative w-48 h-32">
            {/* Stylized book stack illustration */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
              {/* Books */}
              <div className="relative">
                <div className="w-32 h-6 bg-blue-500 rounded-sm transform -rotate-3 absolute -bottom-0 left-0" />
                <div className="w-28 h-6 bg-blue-600 rounded-sm transform rotate-2 absolute -bottom-1 left-2" />
                <div className="w-30 h-6 bg-purple-500 rounded-sm transform -rotate-1 absolute -bottom-2 left-1" />
                <div className="w-24 h-6 bg-pink-500 rounded-sm absolute -bottom-3 left-4" />
              </div>
              {/* Decorative elements */}
              <div className="absolute -top-8 -right-4 w-8 h-8 bg-cyan-200 rounded-full opacity-60" />
              <div className="absolute -top-12 left-0 w-4 h-4 bg-emerald-300 rounded-full opacity-60" />
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">Build your reading habit</h2>
          <p className="text-zinc-500">{booksPerMonth} books per month</p>
        </div>

        {/* Settings Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
          {/* Weekly Schedule */}
          <div className="px-4 py-4 border-b border-zinc-100 dark:border-zinc-800">
            <p className="text-sm font-medium mb-3">Weekly schedule</p>
            <div className="flex justify-between">
              {DAY_LABELS.map((day, index) => (
                <button
                  key={index}
                  onClick={() => toggleDay(index)}
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                    weeklyDays[index]
                      ? "bg-blue-500 text-white"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
                  )}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          {/* Goal per day */}
          <div className="relative">
            <button
              onClick={() => setShowGoalDropdown(!showGoalDropdown)}
              className="w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-b border-zinc-100 dark:border-zinc-800"
            >
              <span className="text-sm font-medium">Goal per day</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-500">{goalMinutes} minutes</span>
                <ChevronDown className={cn(
                  "w-4 h-4 text-zinc-400 transition-transform",
                  showGoalDropdown && "rotate-180"
                )} />
              </div>
            </button>

            {showGoalDropdown && (
              <div className="absolute right-4 top-full mt-1 z-20 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-1 w-40 max-h-60 overflow-y-auto">
                {GOAL_OPTIONS.map((minutes) => (
                  <button
                    key={minutes}
                    onClick={() => {
                      setGoalMinutes(minutes);
                      setShowGoalDropdown(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800",
                      goalMinutes === minutes && "text-blue-600"
                    )}
                  >
                    {minutes} minutes
                    {goalMinutes === minutes && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Remind me to read */}
          <button
            onClick={() => setReminderEnabled(!reminderEnabled)}
            className="w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors border-b border-zinc-100 dark:border-zinc-800"
          >
            <span className="text-sm font-medium">Remind me to read</span>
            <div className={cn(
              "w-12 h-7 rounded-full transition-colors flex items-center px-1",
              reminderEnabled ? "bg-blue-500" : "bg-zinc-200 dark:bg-zinc-700"
            )}>
              <div className={cn(
                "w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
                reminderEnabled && "translate-x-5"
              )} />
            </div>
          </button>

          {/* Reminder time */}
          <div className="relative">
            <button
              onClick={() => reminderEnabled && setShowTimeDropdown(!showTimeDropdown)}
              disabled={!reminderEnabled}
              className={cn(
                "w-full flex items-center justify-between px-4 py-4 transition-colors",
                reminderEnabled
                  ? "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  : "opacity-50 cursor-not-allowed"
              )}
            >
              <span className={cn(
                "text-sm",
                reminderEnabled ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-400"
              )}>
                Reminder time
              </span>
              <span className={cn(
                "text-sm",
                reminderEnabled ? "text-zinc-500" : "text-zinc-400"
              )}>
                {reminderTime}
              </span>
            </button>

            {showTimeDropdown && (
              <div className="absolute right-4 bottom-full mb-1 z-20 bg-white dark:bg-zinc-900 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 py-1 w-40 max-h-60 overflow-y-auto">
                {TIME_OPTIONS.map((time) => (
                  <button
                    key={time}
                    onClick={() => {
                      setReminderTime(time);
                      setShowTimeDropdown(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800",
                      reminderTime === time && "text-blue-600"
                    )}
                  >
                    {time}
                    {reminderTime === time && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="p-4 pb-8">
        <Button
          onClick={handleSave}
          className={cn(
            "w-full py-6 rounded-full text-base font-medium transition-all",
            saved
              ? "bg-emerald-500 hover:bg-emerald-600"
              : "bg-blue-500 hover:bg-blue-600"
          )}
        >
          {saved ? (
            <span className="flex items-center gap-2">
              <Check className="w-5 h-5" /> Saved!
            </span>
          ) : (
            'Save'
          )}
        </Button>
      </div>

      {/* Click outside to close dropdowns */}
      {(showGoalDropdown || showTimeDropdown) && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => {
            setShowGoalDropdown(false);
            setShowTimeDropdown(false);
          }}
        />
      )}
    </div>
  );
}
