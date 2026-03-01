import { useLayoutEffect } from 'react';
import { useGlobalization } from '../context/GlobalizationContext';
import type { ThemeConfig } from '../types/storefront';

/**
 * Convert a hex color string (e.g. "#d4af37") to HSL components.
 * Returns { h, s, l } as numbers (h: 0-360, s: 0-100, l: 0-100).
 */
function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return null;

    const r = parseInt(result[1], 16) / 255;
    const g = parseInt(result[2], 16) / 255;
    const b = parseInt(result[3], 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch (max) {
            case r:
                h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
                break;
            case g:
                h = ((b - r) / d + 2) / 6;
                break;
            case b:
                h = ((r - g) / d + 4) / 6;
                break;
        }
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100),
    };
}

/**
 * Convert hex color to "R, G, B" string for CSS rgb() usage.
 */
function hexToRgb(hex: string): string | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return null;
    return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}

/**
 * Apply theme configuration as CSS custom properties on <html>.
 * This allows all components using var(--primary) etc. to
 * automatically pick up admin-configured theme colors.
 */
function applyTheme(theme: ThemeConfig): void {
    const root = document.documentElement;

    // Primary color (with HSL decomposition for opacity variants)
    const primaryHsl = hexToHsl(theme.primary);
    const primaryRgb = hexToRgb(theme.primary);

    if (primaryHsl) {
        root.style.setProperty('--primary-h', String(primaryHsl.h));
        root.style.setProperty('--primary-s', `${primaryHsl.s}%`);
        root.style.setProperty('--primary-l', `${primaryHsl.l}%`);
        root.style.setProperty('--primary', theme.primary);
    }
    if (primaryRgb) {
        root.style.setProperty('--primary-rgb', primaryRgb);
    }

    // Secondary color
    root.style.setProperty('--secondary', theme.secondary);

    // Accent
    root.style.setProperty('--accent', theme.accent);

    // Background
    if (theme.bg) {
        root.style.setProperty('--bg-main', theme.bg);
    }

    // Surface
    if (theme.surface) {
        root.style.setProperty('--bg-surface', theme.surface);
        root.style.setProperty('--bg-sidebar', theme.surface);
    }

    // Border
    if (theme.border) {
        root.style.setProperty('--border', theme.border);
    }

    // Text
    if (theme.text) {
        root.style.setProperty('--text-main', theme.text);
    }

    // Muted text
    if (theme.muted) {
        root.style.setProperty('--text-muted', theme.muted);
    }

    // Derived variables
    root.style.setProperty(
        '--primary-light',
        primaryHsl
            ? `hsla(${primaryHsl.h}, ${primaryHsl.s}%, ${primaryHsl.l}%, 0.1)`
            : 'rgba(212, 175, 55, 0.1)'
    );
    root.style.setProperty(
        '--primary-glow',
        primaryHsl
            ? `hsla(${primaryHsl.h}, ${primaryHsl.s}%, ${primaryHsl.l}%, 0.2)`
            : 'rgba(212, 175, 55, 0.2)'
    );
}

/**
 * Hook that reads admin theme colors from GlobalizationContext
 * and applies them as CSS custom properties on mount/change.
 *
 * Call this once in the root layout component.
 */
export function useTheme(): void {
    const { theme } = useGlobalization();

    useLayoutEffect(() => {
        if (theme) {
            applyTheme(theme);
        }
    }, [theme]);
}
