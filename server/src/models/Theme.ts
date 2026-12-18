import mongoose, { Document, Schema } from 'mongoose';

// Site-wide brand theme, edited in Admin → Theme and applied to the public
// site as CSS variables. Single document, like Navbar/Footer.
export const THEME_FONTS = ['pilat-wide', 'pilat-narrow'] as const;
const HEX = /^#[0-9a-fA-F]{6}$/;

export interface ITheme extends Document {
    brandColor: string;
    textColor: string;
    headingFont: (typeof THEME_FONTS)[number];
    bodyFont: (typeof THEME_FONTS)[number];
}

const ThemeSchema = new Schema<ITheme>(
    {
        brandColor:  { type: String, default: '#061954', match: HEX },
        textColor:   { type: String, default: '#FFFFFF', match: HEX },
        headingFont: { type: String, default: 'pilat-wide',   enum: THEME_FONTS },
        bodyFont:    { type: String, default: 'pilat-narrow', enum: THEME_FONTS },
    },
    { timestamps: true },
);

export default mongoose.model<ITheme>('Theme', ThemeSchema);
