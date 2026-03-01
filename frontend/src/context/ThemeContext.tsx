import React, { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react';
import axios from 'axios';

type Theme = 'light' | 'dark';
type GradientTarget = 'buttons' | 'backgrounds' | 'text' | 'all';

export interface ThemeConfig {
    id: string;
    name: string;
    preset_id: string;
    primary: string;
    secondary: string;
    accent: string;
    bg?: string;
    surface?: string;
    border?: string;
    text?: string;
    muted?: string;
    neutral?: string;
}

interface ThemeContextType {
    theme: Theme;
    toggleTheme: () => void;
    setTheme: (theme: Theme) => void;
    activeTheme: ThemeConfig;
    refreshTheme: () => Promise<void>;
    gradientTargets: GradientTarget[];
    toggleGradientTarget: (target: GradientTarget) => void;
    isGradientActive: (target: GradientTarget) => boolean;
    activePreset: ThemeConfig;
    setPreset: (presetId: string) => void;
    presets: ThemeConfig[];
}

const defaultTheme: ThemeConfig = {
    id: 'gold-rush',
    name: 'Gold Rush',
    preset_id: 'gold-rush',
    primary: '#d4af37',
    secondary: '#1a1a1a',
    accent: '#ffffff',
    bg: '#fcfcfc',
    surface: '#ffffff',
    border: '#f3f4f6',
    text: '#1a1a1a',
    muted: '#9ca3af',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<Theme>(() => {
        return (localStorage.getItem('theme') as Theme) || 'light';
    });

    const [activeTheme, setActiveTheme] = useState<ThemeConfig>(() => {
        try {
            const saved = localStorage.getItem('active_theme_preset');
            if (saved) return JSON.parse(saved);
        } catch { }
        return defaultTheme;
    });
    const [gradientTargets, setGradientTargets] = useState<GradientTarget[]>(() => {
        const saved = localStorage.getItem('theme-gradient-targets');
        return saved ? JSON.parse(saved) : [];
    });

    const refreshTheme = async () => {
        try {
            const response = await axios.get('/api/v1/context', {
                headers: {
                    'X-Currency': localStorage.getItem('currency') || 'USD',
                    'X-Timezone': Intl.DateTimeFormat().resolvedOptions().timeZone
                }
            });

            if (response.data?.theme) {
                const apiTheme = {
                    ...response.data.theme,
                    id: response.data.theme.id || response.data.theme.preset_id || 'custom',
                    name: response.data.theme.name || response.data.theme.preset_id || 'Custom',
                };
                setActiveTheme(apiTheme);
                localStorage.setItem('active_theme_preset', JSON.stringify(apiTheme));
            }
        } catch (error) {
            console.error('Failed to fetch theme context:', error);
        }
    };

    const presets: ThemeConfig[] = [
        {
            id: 'gold-rush', name: 'Gold Rush', preset_id: 'gold-rush',
            primary: '#d4af37', secondary: '#1a1a1a', accent: '#ffffff',
            bg: '#fcfcfc', surface: '#ffffff', border: '#f3f4f6', text: '#1a1a1a', muted: '#9ca3af', neutral: '#f3f4f6'
        },
        {
            id: 'rose', name: 'Rose Petal', preset_id: 'rose',
            primary: '#e11d7c', secondary: '#1a1a1a', accent: '#ffffff',
            bg: '#fff7fb', surface: '#ffffff', border: '#f1dbe8', text: '#2a0f1d', muted: '#6e4a5a', neutral: '#fcebf4'
        },
        {
            id: 'midnight', name: 'Midnight Indigo', preset_id: 'midnight',
            primary: '#6366f1', secondary: '#0f172a', accent: '#1e293b',
            bg: '#020617', surface: '#0f172a', border: '#1e293b', text: '#f8fafc', muted: '#94a3b8', neutral: '#1e293b'
        },
        {
            id: 'ocean', name: 'Ocean Breeze', preset_id: 'ocean',
            primary: '#0ea5e9', secondary: '#0c4a6e', accent: '#f0f9ff',
            bg: '#f0f9ff', surface: '#ffffff', border: '#bae6fd', text: '#0c4a6e', muted: '#64748b', neutral: '#e0f2fe'
        },
        {
            id: 'emerald', name: 'Emerald Forest', preset_id: 'emerald',
            primary: '#059669', secondary: '#064e3b', accent: '#ecfdf5',
            bg: '#f0fdf4', surface: '#ffffff', border: '#a7f3d0', text: '#064e3b', muted: '#6b7280', neutral: '#d1fae5'
        },
        {
            id: 'sunset', name: 'Sunset Blaze', preset_id: 'sunset',
            primary: '#f97316', secondary: '#431407', accent: '#fff7ed',
            bg: '#fff7ed', surface: '#ffffff', border: '#fed7aa', text: '#431407', muted: '#78716c', neutral: '#ffedd5'
        },
        {
            id: 'cherry', name: 'Cherry Blossom', preset_id: 'cherry',
            primary: '#f472b6', secondary: '#500724', accent: '#fdf2f8',
            bg: '#fdf2f8', surface: '#ffffff', border: '#fbcfe8', text: '#500724', muted: '#9ca3af', neutral: '#fce7f3'
        },
        {
            id: 'arctic', name: 'Arctic Frost', preset_id: 'arctic',
            primary: '#06b6d4', secondary: '#164e63', accent: '#ecfeff',
            bg: '#ecfeff', surface: '#ffffff', border: '#a5f3fc', text: '#164e63', muted: '#64748b', neutral: '#cffafe'
        },
        {
            id: 'lavender', name: 'Lavender Dream', preset_id: 'lavender',
            primary: '#a78bfa', secondary: '#2e1065', accent: '#f5f3ff',
            bg: '#f5f3ff', surface: '#ffffff', border: '#ddd6fe', text: '#2e1065', muted: '#7c7c9a', neutral: '#ede9fe'
        },
        {
            id: 'crimson', name: 'Crimson Tide', preset_id: 'crimson',
            primary: '#dc2626', secondary: '#1c1917', accent: '#fef2f2',
            bg: '#fef2f2', surface: '#ffffff', border: '#fecaca', text: '#1c1917', muted: '#78716c', neutral: '#fee2e2'
        },
        {
            id: 'moss', name: 'Forest Moss', preset_id: 'moss',
            primary: '#84cc16', secondary: '#1a2e05', accent: '#f7fee7',
            bg: '#f7fee7', surface: '#ffffff', border: '#bef264', text: '#1a2e05', muted: '#6b7280', neutral: '#ecfccb'
        },
        {
            id: 'royal', name: 'Royal Purple', preset_id: 'royal',
            primary: '#7c3aed', secondary: '#1e1b4b', accent: '#f5f3ff',
            bg: '#faf5ff', surface: '#ffffff', border: '#c4b5fd', text: '#1e1b4b', muted: '#6b7280', neutral: '#ede9fe'
        },
        {
            id: 'slate', name: 'Slate Steel', preset_id: 'slate',
            primary: '#64748b', secondary: '#0f172a', accent: '#f8fafc',
            bg: '#f8fafc', surface: '#ffffff', border: '#cbd5e1', text: '#0f172a', muted: '#94a3b8', neutral: '#e2e8f0'
        },
        {
            id: 'copper', name: 'Copper Bronze', preset_id: 'copper',
            primary: '#b45309', secondary: '#27160d', accent: '#fffbeb',
            bg: '#fffbeb', surface: '#ffffff', border: '#fbbf24', text: '#27160d', muted: '#78716c', neutral: '#fef3c7'
        },
        {
            id: 'sapphire', name: 'Sapphire Blue', preset_id: 'sapphire',
            primary: '#2563eb', secondary: '#1e3a5f', accent: '#eff6ff',
            bg: '#eff6ff', surface: '#ffffff', border: '#93c5fd', text: '#1e3a5f', muted: '#64748b', neutral: '#dbeafe'
        },
        {
            id: 'mint', name: 'Mint Fresh', preset_id: 'mint',
            primary: '#10b981', secondary: '#064e3b', accent: '#ecfdf5',
            bg: '#ecfdf5', surface: '#ffffff', border: '#6ee7b7', text: '#064e3b', muted: '#6b7280', neutral: '#d1fae5'
        },
        {
            id: 'amber', name: 'Amber Glow', preset_id: 'amber',
            primary: '#f59e0b', secondary: '#451a03', accent: '#fffbeb',
            bg: '#fffbeb', surface: '#ffffff', border: '#fcd34d', text: '#451a03', muted: '#78716c', neutral: '#fef3c7'
        },
        {
            id: 'neon-violet', name: 'Neon Violet', preset_id: 'neon-violet',
            primary: '#c026d3', secondary: '#2a0a30', accent: '#fdf4ff',
            bg: '#fdf4ff', surface: '#ffffff', border: '#e879f9', text: '#2a0a30', muted: '#7c7c9a', neutral: '#fae8ff'
        },
        {
            id: 'teal', name: 'Deep Teal', preset_id: 'teal',
            primary: '#14b8a6', secondary: '#134e4a', accent: '#f0fdfa',
            bg: '#f0fdfa', surface: '#ffffff', border: '#5eead4', text: '#134e4a', muted: '#64748b', neutral: '#ccfbf1'
        },
        {
            id: 'charcoal', name: 'Charcoal Elegance', preset_id: 'charcoal',
            primary: '#475569', secondary: '#0f172a', accent: '#f8fafc',
            bg: '#f1f5f9', surface: '#ffffff', border: '#94a3b8', text: '#0f172a', muted: '#64748b', neutral: '#e2e8f0'
        },
        // ── 30 NEW professional / modern / stylish presets ──
        { id: 'obsidian', name: 'Obsidian Night', preset_id: 'obsidian', primary: '#8b5cf6', secondary: '#0c0a1d', accent: '#1a1433', bg: '#0c0a1d', surface: '#1a1433', border: '#2d2552', text: '#e2e0f0', muted: '#8a85a0', neutral: '#1f1a3d' },
        { id: 'coral', name: 'Coral Reef', preset_id: 'coral', primary: '#ff6b6b', secondary: '#2d1f1f', accent: '#fff5f5', bg: '#fff5f5', surface: '#ffffff', border: '#fecaca', text: '#2d1f1f', muted: '#9c7878', neutral: '#ffe3e3' },
        { id: 'nordic', name: 'Nordic Ice', preset_id: 'nordic', primary: '#38bdf8', secondary: '#0b2e4a', accent: '#e8f7ff', bg: '#f0f9ff', surface: '#ffffff', border: '#7dd3fc', text: '#0b2e4a', muted: '#64748b', neutral: '#e0f2fe' },
        { id: 'wine', name: 'Rich Wine', preset_id: 'wine', primary: '#9f1239', secondary: '#1a0812', accent: '#fff1f2', bg: '#fff1f2', surface: '#ffffff', border: '#fda4af', text: '#1a0812', muted: '#7c6068', neutral: '#ffe4e6' },
        { id: 'lime', name: 'Lime Zest', preset_id: 'lime', primary: '#65a30d', secondary: '#1a2e05', accent: '#f7fee7', bg: '#f7fee7', surface: '#ffffff', border: '#a3e635', text: '#1a2e05', muted: '#6b7280', neutral: '#ecfccb' },
        { id: 'graphite', name: 'Graphite Pro', preset_id: 'graphite', primary: '#6b7280', secondary: '#111827', accent: '#f9fafb', bg: '#f9fafb', surface: '#ffffff', border: '#d1d5db', text: '#111827', muted: '#9ca3af', neutral: '#f3f4f6' },
        { id: 'bubblegum', name: 'Bubblegum Pop', preset_id: 'bubblegum', primary: '#ec4899', secondary: '#3b0c2c', accent: '#fdf2f8', bg: '#fdf2f8', surface: '#ffffff', border: '#f9a8d4', text: '#3b0c2c', muted: '#9f6689', neutral: '#fce7f3' },
        { id: 'military', name: 'Military OD', preset_id: 'military', primary: '#4d7c0f', secondary: '#1a2e05', accent: '#f7fee7', bg: '#fefce8', surface: '#ffffff', border: '#a3e635', text: '#1a2e05', muted: '#737d63', neutral: '#ecfccb' },
        { id: 'mocha', name: 'Mocha Latte', preset_id: 'mocha', primary: '#92400e', secondary: '#27160a', accent: '#fffbeb', bg: '#fefdf4', surface: '#ffffff', border: '#d6a464', text: '#27160a', muted: '#8b7355', neutral: '#fef3c7' },
        { id: 'electric', name: 'Electric Blue', preset_id: 'electric', primary: '#3b82f6', secondary: '#0a1628', accent: '#0f1d32', bg: '#0a1628', surface: '#0f1d32', border: '#1e3a5f', text: '#dbeafe', muted: '#7da0c9', neutral: '#152238' },
        { id: 'peach', name: 'Peach Blossom', preset_id: 'peach', primary: '#fb923c', secondary: '#431407', accent: '#fff7ed', bg: '#fff7ed', surface: '#ffffff', border: '#fdba74', text: '#431407', muted: '#9c7a5e', neutral: '#ffedd5' },
        { id: 'steel', name: 'Steel Gray', preset_id: 'steel', primary: '#78716c', secondary: '#1c1917', accent: '#fafaf9', bg: '#fafaf9', surface: '#ffffff', border: '#d6d3d1', text: '#1c1917', muted: '#a8a29e', neutral: '#f5f5f4' },
        { id: 'aqua', name: 'Aqua Marine', preset_id: 'aqua', primary: '#2dd4bf', secondary: '#042f2e', accent: '#f0fdfa', bg: '#f0fdfa', surface: '#ffffff', border: '#5eead4', text: '#042f2e', muted: '#6b7c7a', neutral: '#ccfbf1' },
        { id: 'cherry-dark', name: 'Cherry Cola', preset_id: 'cherry-dark', primary: '#ef4444', secondary: '#1a0505', accent: '#2a0f0f', bg: '#1a0505', surface: '#2a0f0f', border: '#4a1a1a', text: '#fecaca', muted: '#b07070', neutral: '#2a1010' },
        { id: 'marigold', name: 'Marigold Sun', preset_id: 'marigold', primary: '#eab308', secondary: '#422006', accent: '#fefce8', bg: '#fefce8', surface: '#ffffff', border: '#fde047', text: '#422006', muted: '#8a7a40', neutral: '#fef9c3' },
        { id: 'plum', name: 'Velvet Plum', preset_id: 'plum', primary: '#a855f7', secondary: '#1e0a3a', accent: '#faf5ff', bg: '#faf5ff', surface: '#ffffff', border: '#d8b4fe', text: '#1e0a3a', muted: '#7e5fa0', neutral: '#f3e8ff' },
        { id: 'ice-blue', name: 'Ice Crystal', preset_id: 'ice-blue', primary: '#67e8f9', secondary: '#083344', accent: '#ecfeff', bg: '#ecfeff', surface: '#ffffff', border: '#a5f3fc', text: '#083344', muted: '#527580', neutral: '#cffafe' },
        { id: 'terracotta', name: 'Terracotta', preset_id: 'terracotta', primary: '#c2410c', secondary: '#2d1208', accent: '#fff7ed', bg: '#fff7ed', surface: '#ffffff', border: '#ea8b5e', text: '#2d1208', muted: '#8c6a50', neutral: '#fed7aa' },
        { id: 'spring', name: 'Spring Green', preset_id: 'spring', primary: '#22c55e', secondary: '#052e16', accent: '#f0fdf4', bg: '#f0fdf4', surface: '#ffffff', border: '#86efac', text: '#052e16', muted: '#5e8a6e', neutral: '#dcfce7' },
        { id: 'dusk', name: 'Twilight Dusk', preset_id: 'dusk', primary: '#f472b6', secondary: '#1a0a22', accent: '#220e2e', bg: '#1a0a22', surface: '#220e2e', border: '#3a1a50', text: '#f9d4e8', muted: '#a07090', neutral: '#2a1238' },
        { id: 'sand', name: 'Desert Sand', preset_id: 'sand', primary: '#d97706', secondary: '#2a1a05', accent: '#fffbeb', bg: '#fefdf2', surface: '#ffffff', border: '#fbbf24', text: '#2a1a05', muted: '#9c8a60', neutral: '#fef3c7' },
        { id: 'navy', name: 'Navy Command', preset_id: 'navy', primary: '#1d4ed8', secondary: '#0a1a3a', accent: '#eff6ff', bg: '#eff6ff', surface: '#ffffff', border: '#60a5fa', text: '#0a1a3a', muted: '#6b7ea0', neutral: '#dbeafe' },
        { id: 'flamingo', name: 'Flamingo Pink', preset_id: 'flamingo', primary: '#f43f5e', secondary: '#2a0810', accent: '#fff1f2', bg: '#fff1f2', surface: '#ffffff', border: '#fda4af', text: '#2a0810', muted: '#a07080', neutral: '#ffe4e6' },
        { id: 'jade', name: 'Jade Stone', preset_id: 'jade', primary: '#047857', secondary: '#022c22', accent: '#ecfdf5', bg: '#ecfdf5', surface: '#ffffff', border: '#6ee7b7', text: '#022c22', muted: '#5a8070', neutral: '#d1fae5' },
        { id: 'nebula', name: 'Cosmic Nebula', preset_id: 'nebula', primary: '#e879f9', secondary: '#18061e', accent: '#240a2e', bg: '#18061e', surface: '#240a2e', border: '#3d1a50', text: '#f5d0fe', muted: '#a870b8', neutral: '#2e1038' },
        { id: 'clay', name: 'Studio Clay', preset_id: 'clay', primary: '#a16207', secondary: '#2a1d08', accent: '#fefce8', bg: '#fefdf4', surface: '#ffffff', border: '#ca8a04', text: '#2a1d08', muted: '#8a7a55', neutral: '#fef9c3' },
        { id: 'frost', name: 'Winter Frost', preset_id: 'frost', primary: '#94a3b8', secondary: '#0f172a', accent: '#f1f5f9', bg: '#f8fafc', surface: '#ffffff', border: '#cbd5e1', text: '#0f172a', muted: '#64748b', neutral: '#e2e8f0' },
        { id: 'tangerine', name: 'Tangerine Dream', preset_id: 'tangerine', primary: '#ea580c', secondary: '#2d1208', accent: '#fff7ed', bg: '#fff7ed', surface: '#ffffff', border: '#fb923c', text: '#2d1208', muted: '#8c6a50', neutral: '#ffedd5' },
        { id: 'sky', name: 'Clear Sky', preset_id: 'sky', primary: '#0284c7', secondary: '#082f49', accent: '#f0f9ff', bg: '#f0f9ff', surface: '#ffffff', border: '#38bdf8', text: '#082f49', muted: '#5a7a95', neutral: '#e0f2fe' },
        { id: 'noir', name: 'Film Noir', preset_id: 'noir', primary: '#a1a1aa', secondary: '#09090b', accent: '#18181b', bg: '#09090b', surface: '#18181b', border: '#27272a', text: '#e4e4e7', muted: '#71717a', neutral: '#1c1c1f' },
    ];

    const setPreset = (presetId: string) => {
        const selected = presets.find(p => p.id === presetId);
        if (selected) {
            setActiveTheme(selected);
            localStorage.setItem('active_theme_preset', JSON.stringify(selected));
        }
    };

    // Initial Fetch
    useEffect(() => {
        refreshTheme();
    }, []);

    useLayoutEffect(() => {
        const root = window.document.documentElement;

        // Dark/Light Class
        root.classList.remove('light', 'dark');
        root.classList.add(theme);

        // Clean old gradient classes
        const gradientClasses = ['style-gradient-buttons', 'style-gradient-backgrounds', 'style-gradient-text', 'style-gradient-all'];
        root.classList.remove(...gradientClasses);

        // Add active gradient classes
        gradientTargets.forEach(target => {
            root.classList.add(`style-gradient-${target}`);
        });

        // 1. Convert HEX to HSL for variable manipulation
        const hexToHsl = (hex: string) => {
            let r = 0, g = 0, b = 0;
            if (hex.length === 4) {
                r = parseInt('0x' + hex[1] + hex[1]);
                g = parseInt('0x' + hex[2] + hex[2]);
                b = parseInt('0x' + hex[3] + hex[3]);
            } else if (hex.length === 7) {
                r = parseInt('0x' + hex[1] + hex[2]);
                g = parseInt('0x' + hex[3] + hex[4]);
                b = parseInt('0x' + hex[5] + hex[6]);
            }
            r /= 255; g /= 255; b /= 255;
            const cmin = Math.min(r, g, b), cmax = Math.max(r, g, b), delta = cmax - cmin;
            let h = 0, s = 0, l = 0;

            if (delta === 0) h = 0;
            else if (cmax === r) h = ((g - b) / delta) % 6;
            else if (cmax === g) h = (b - r) / delta + 2;
            else h = (r - g) / delta + 4;

            h = Math.round(h * 60);
            if (h < 0) h += 360;
            l = (cmax + cmin) / 2;
            s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
            s = +(s * 100).toFixed(1);
            l = +(l * 100).toFixed(1);

            return { h, s, l };
        };

        const setHslVars = (name: string, hex: string) => {
            const { h, s, l } = hexToHsl(hex);
            root.style.setProperty(`--${name}-h`, `${h}`);
            root.style.setProperty(`--${name}-s`, `${s}%`);
            root.style.setProperty(`--${name}-l`, `${l}%`);
            root.style.setProperty(`--${name}`, hex);
        };

        // Inject Core Colors
        setHslVars('primary', activeTheme.primary);
        setHslVars('secondary', activeTheme.secondary);
        root.style.setProperty('--accent', activeTheme.accent);

        if (activeTheme.neutral) root.style.setProperty('--neutral', activeTheme.neutral);

        // Inject Extended Colors ONLY if NOT in Dark Mode (or if user wants to override)
        // If Dark Mode is active, we rely on index.css defaults for bg/surface/text
        // UNLESS the preset specifically defines dark mode colors (which we don't have yet)
        if (theme === 'light') {
            if (activeTheme.bg) root.style.setProperty('--bg-main', activeTheme.bg);
            if (activeTheme.surface) root.style.setProperty('--bg-surface', activeTheme.surface);
            if (activeTheme.border) root.style.setProperty('--border', activeTheme.border);
            if (activeTheme.text) root.style.setProperty('--text-main', activeTheme.text);
            if (activeTheme.muted) root.style.setProperty('--text-muted', activeTheme.muted);
        } else {
            // Clean up inline styles so CSS classes take over
            root.style.removeProperty('--bg-main');
            root.style.removeProperty('--bg-surface');
            root.style.removeProperty('--border');
            root.style.removeProperty('--text-main');
            root.style.removeProperty('--text-muted');
        }

        // Generate dynamic tints
        root.style.setProperty('--primary-light', `color-mix(in srgb, var(--primary), transparent 90%)`);
        root.style.setProperty('--primary-glow', `color-mix(in srgb, var(--primary), transparent 80%)`);

        localStorage.setItem('theme', theme);
        localStorage.setItem('theme-gradient-targets', JSON.stringify(gradientTargets));
    }, [theme, gradientTargets, activeTheme]);

    const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

    const toggleGradientTarget = (target: GradientTarget) => {
        setGradientTargets(prev => {
            if (target === 'all') {
                return prev.includes('all') ? [] : ['all', 'buttons', 'backgrounds', 'text'];
            }
            const filtered = prev.filter(t => t !== 'all');
            if (filtered.includes(target)) {
                return filtered.filter(t => t !== target);
            } else {
                return [...filtered, target];
            }
        });
    };

    const isGradientActive = (target: GradientTarget) => gradientTargets.includes(target);

    return (
        <ThemeContext.Provider value={{
            theme, toggleTheme, setTheme,
            activeTheme, refreshTheme,
            gradientTargets, toggleGradientTarget, isGradientActive,
            activePreset: activeTheme, // Alias for Settings
            setPreset,
            presets
        }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (context === undefined) throw new Error('useTheme must be used within a ThemeProvider');
    return context;
};
