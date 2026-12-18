import type { CSSProperties } from 'react';

// Page-builder "width" settings: the admin types a number of pixels; 0 or
// empty means "use the section's built-in default". Values are kept to a
// sensible range so a typo can't break the layout.

export const WIDTH_MIN_PX = 280;
export const WIDTH_MAX_PX = 1600;

export function widthPx(value: unknown): string | undefined {
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0) return undefined;
    return `${Math.round(Math.min(WIDTH_MAX_PX, Math.max(WIDTH_MIN_PX, n)))}px`;
}

/** Builds a style object of CSS variables, skipping any width left at default. */
export function widthVars(vars: Record<string, unknown>): CSSProperties {
    const style: Record<string, string> = {};
    for (const [name, value] of Object.entries(vars)) {
        const px = widthPx(value);
        if (px) style[name] = px;
    }
    return style as CSSProperties;
}
