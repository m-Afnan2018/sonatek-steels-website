// Brand palette + fonts, shared by the admin rich text editor and the
// site-wide Theme settings page.

export const BRAND_COLORS = [
    { label: 'Blue',  value: '#061954' },
    { label: 'White', value: '#FFFFFF' },
] as const;

// CSS values point at the next/font variables set on <html> in app/layout.tsx,
// so they work in the admin editor and on the public site alike.
export const BRAND_FONTS = [
    { key: 'pilat-wide',   label: 'Pilat Wide',   css: 'var(--font-pilat-wide), sans-serif' },
    { key: 'pilat-narrow', label: 'Pilat Narrow', css: 'var(--font-pilat-narrow), sans-serif' },
] as const;

export type BrandFontKey = (typeof BRAND_FONTS)[number]['key'];

export interface ThemeSettings {
    brandColor: string;   // accents, buttons, brand-blue sections
    textColor: string;    // default body text
    headingFont: BrandFontKey;
    bodyFont: BrandFontKey;
}

export const DEFAULT_THEME: ThemeSettings = {
    brandColor: '#061954',
    textColor: '#FFFFFF',
    headingFont: 'pilat-wide',
    bodyFont: 'pilat-narrow',
};

const HEX = /^#[0-9a-fA-F]{6}$/;

export function fontCss(key: string | undefined, fallback: BrandFontKey): string {
    return (BRAND_FONTS.find((f) => f.key === key) ?? BRAND_FONTS.find((f) => f.key === fallback)!).css;
}

/** CSS for the public site. Values are validated so nothing but a hex colour
 *  or a known font can reach the stylesheet. */
export function themeToCss(theme: Partial<ThemeSettings> | null | undefined): string {
    const t = { ...DEFAULT_THEME, ...(theme ?? {}) };
    const brand = HEX.test(t.brandColor) ? t.brandColor : DEFAULT_THEME.brandColor;
    const text  = HEX.test(t.textColor)  ? t.textColor  : DEFAULT_THEME.textColor;
    return `:root{--brand-blue:${brand};--brand-blue-dark:${brand};--brand-blue-accent:${brand};`
        + `--site-text:${text};`
        + `--font-heading:${fontCss(t.headingFont, 'pilat-wide')};`
        + `--font-body:${fontCss(t.bodyFont, 'pilat-narrow')};}`;
}
