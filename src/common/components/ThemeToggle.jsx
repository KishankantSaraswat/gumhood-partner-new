import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const ThemeToggle = ({ className = '', showLabel = true }) => {
    const { themeMode, setThemeMode, isDark, currentThemeConfig } = useTheme();

    return (
        <div
            className={`inline-flex items-center p-0.5 rounded-lg border border-slate-200/80 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 transition-all shadow-2xs ${className}`}
            role="group"
            aria-label="Theme mode switcher"
        >
            <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold transition-all duration-200 cursor-pointer select-none ${
                    isDark
                        ? 'text-white shadow-xs scale-[1.02]'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
                style={isDark ? {
                    background: `var(--gradient-primary, ${currentThemeConfig?.primary || '#f97316'})`,
                    boxShadow: `0 2px 8px var(--color-primary-glow, ${currentThemeConfig?.ringColor || 'rgba(249,115,22,0.35)'})`
                } : undefined}
                title="Switch to Dark Theme"
                aria-pressed={isDark}
            >
                <Moon className="w-3 h-3 shrink-0" />
                {showLabel && <span>Dark</span>}
            </button>

            <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold transition-all duration-200 cursor-pointer select-none ${
                    !isDark
                        ? 'text-white shadow-xs scale-[1.02]'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
                }`}
                style={!isDark ? {
                    background: `var(--gradient-primary, ${currentThemeConfig?.primary || '#f97316'})`,
                    boxShadow: `0 2px 8px var(--color-primary-glow, ${currentThemeConfig?.ringColor || 'rgba(249,115,22,0.35)'})`
                } : undefined}
                title="Switch to Light Theme"
                aria-pressed={!isDark}
            >
                <Sun className="w-3 h-3 shrink-0" />
                {showLabel && <span>Light</span>}
            </button>
        </div>
    );
};

export default ThemeToggle;
