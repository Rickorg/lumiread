'use client';

import { useState } from 'react';
import {
  ChevronLeft, ChevronDown, ListFilter, FileText, Hash,
  Table2, Calculator, Quote, Link, Parentheses, Braces,
  Brackets, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AppSettings } from '@/lib/settings-store';

interface AutoSkipContentScreenProps {
  settings: AppSettings;
  onUpdateSetting: <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => void;
  onBack: () => void;
}

const AUTO_SKIP_MODE_OPTIONS: AppSettings['autoSkipMode'][] = ['AI Enhanced', 'Basic', 'Off'];

export function AutoSkipContentScreen({
  settings,
  onUpdateSetting,
  onBack
}: AutoSkipContentScreenProps) {
  const [showModeDropdown, setShowModeDropdown] = useState(false);

  // When Skip All is ON, all sub-toggles should be ON
  const handleSkipAllChange = (value: boolean) => {
    onUpdateSetting('autoSkipEnabled', value);
    if (value) {
      // Enable all sub-toggles
      onUpdateSetting('autoSkipHeaders', true);
      onUpdateSetting('autoSkipFooters', true);
      onUpdateSetting('autoSkipFootnotes', true);
      onUpdateSetting('autoSkipTables', true);
      onUpdateSetting('autoSkipFormulas', true);
      onUpdateSetting('autoSkipCitations', true);
      onUpdateSetting('autoSkipUrls', true);
      onUpdateSetting('autoSkipParentheses', true);
      onUpdateSetting('autoSkipBrackets', true);
      onUpdateSetting('autoSkipBraces', true);
    }
  };

  // Check if sub-toggle should be disabled (when Skip All is ON)
  const isSubToggleDisabled = settings.autoSkipEnabled;

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950 overflow-y-auto">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center px-4 py-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold flex-1 text-center pr-10">Auto Skip Content</h1>
        </div>
      </header>

      <div className="px-4 py-4">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
          {/* Skip All */}
          <SkipToggleRow
            icon={<ListFilter className="w-5 h-5 text-zinc-600" />}
            label="Skip All"
            value={settings.autoSkipEnabled}
            onChange={handleSkipAllChange}
          />

          {/* Headers */}
          <SkipToggleRow
            icon={<FileText className="w-5 h-5 text-zinc-400" />}
            label="Headers"
            subtitle="Title, Author and more"
            value={settings.autoSkipHeaders}
            onChange={(v) => onUpdateSetting('autoSkipHeaders', v)}
            disabled={isSubToggleDisabled}
          />

          {/* Footers */}
          <SkipToggleRow
            icon={<Hash className="w-5 h-5 text-zinc-400" />}
            label="Footers"
            subtitle="Page number and more"
            value={settings.autoSkipFooters}
            onChange={(v) => onUpdateSetting('autoSkipFooters', v)}
            disabled={isSubToggleDisabled}
          />

          {/* Footnotes */}
          <SkipToggleRow
            icon={<FileText className="w-5 h-5 text-zinc-400" />}
            label="Footnotes"
            subtitle="1. René Stauffer 2, Simon Graf"
            value={settings.autoSkipFootnotes}
            onChange={(v) => onUpdateSetting('autoSkipFootnotes', v)}
            disabled={isSubToggleDisabled}
          />

          {/* Tables */}
          <SkipToggleRow
            icon={<Table2 className="w-5 h-5 text-zinc-400" />}
            label="Tables"
            subtitle="| ABC | 123 |"
            value={settings.autoSkipTables}
            onChange={(v) => onUpdateSetting('autoSkipTables', v)}
            disabled={isSubToggleDisabled}
          />

          {/* Formulas */}
          <SkipToggleRow
            icon={<Calculator className="w-5 h-5 text-zinc-400" />}
            label="Formulas"
            subtitle="f = v / λ"
            value={settings.autoSkipFormulas}
            onChange={(v) => onUpdateSetting('autoSkipFormulas', v)}
            disabled={isSubToggleDisabled}
          />

          {/* Citations */}
          <SkipToggleRow
            icon={<Quote className="w-5 h-5 text-zinc-400" />}
            label="Citations"
            subtitle="(Author, 1995)"
            value={settings.autoSkipCitations}
            onChange={(v) => onUpdateSetting('autoSkipCitations', v)}
            disabled={isSubToggleDisabled}
          />

          {/* URLs */}
          <SkipToggleRow
            icon={<Link className="w-5 h-5 text-zinc-400" />}
            label="URL-s"
            subtitle="sitename.com/author/..."
            value={settings.autoSkipUrls}
            onChange={(v) => onUpdateSetting('autoSkipUrls', v)}
            disabled={isSubToggleDisabled}
          />

          {/* Parentheses */}
          <SkipToggleRow
            icon={<span className="text-lg text-zinc-400 font-mono">( )</span>}
            label="Parentheses"
            subtitle="(some text)"
            value={settings.autoSkipParentheses}
            onChange={(v) => onUpdateSetting('autoSkipParentheses', v)}
            disabled={isSubToggleDisabled}
          />

          {/* Brackets */}
          <SkipToggleRow
            icon={<span className="text-lg text-zinc-400 font-mono">[ ]</span>}
            label="Brackets"
            subtitle="[dvm3322]"
            value={settings.autoSkipBrackets}
            onChange={(v) => onUpdateSetting('autoSkipBrackets', v)}
            disabled={isSubToggleDisabled}
          />

          {/* Braces */}
          <SkipToggleRow
            icon={<span className="text-lg text-zinc-400 font-mono">{ }</span>}
            label="Braces"
            subtitle="{xyz123}"
            value={settings.autoSkipBraces}
            onChange={(v) => onUpdateSetting('autoSkipBraces', v)}
            disabled={isSubToggleDisabled}
          />

          {/* Auto Skip Mode Dropdown */}
          <div className="border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={() => setShowModeDropdown(!showModeDropdown)}
              className="w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-zinc-400" />
                <span className="text-sm font-medium">Auto Skip Mode</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-zinc-500">{settings.autoSkipMode}</span>
                <ChevronDown className={cn(
                  "w-4 h-4 text-zinc-400 transition-transform",
                  showModeDropdown && "rotate-180"
                )} />
              </div>
            </button>

            {showModeDropdown && (
              <div className="px-4 pb-4 space-y-1">
                {AUTO_SKIP_MODE_OPTIONS.map((mode) => (
                  <button
                    key={mode}
                    onClick={() => {
                      onUpdateSetting('autoSkipMode', mode);
                      setShowModeDropdown(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-colors",
                      settings.autoSkipMode === mode
                        ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600"
                        : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    )}
                  >
                    <span className="text-sm font-medium">{mode}</span>
                    {settings.autoSkipMode === mode && (
                      <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Helper text */}
        <p className="text-sm text-zinc-500 text-center mt-4 px-4">
          Having trouble with Auto Skip? Try switching modes.
        </p>
      </div>
    </div>
  );
}

// Toggle Row for Skip options
function SkipToggleRow({
  icon,
  label,
  subtitle,
  value,
  onChange,
  disabled = false,
}: {
  icon: React.ReactNode;
  label: string;
  subtitle?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={() => !disabled && onChange(!value)}
      disabled={disabled}
      className={cn(
        "w-full flex items-center justify-between px-4 py-4 transition-colors border-b border-zinc-100 dark:border-zinc-800",
        disabled
          ? "opacity-70 cursor-not-allowed"
          : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="w-6 flex items-center justify-center">
          {icon}
        </div>
        <div className="text-left">
          <p className="text-sm font-medium">{label}</p>
          {subtitle && <p className="text-xs text-zinc-500">{subtitle}</p>}
        </div>
      </div>
      <div className={cn(
        "w-12 h-7 rounded-full transition-colors flex items-center px-1",
        value ? "bg-blue-500" : "bg-zinc-200 dark:bg-zinc-700"
      )}>
        <div className={cn(
          "w-5 h-5 rounded-full bg-white shadow-sm transition-transform",
          value && "translate-x-5"
        )} />
      </div>
    </button>
  );
}
