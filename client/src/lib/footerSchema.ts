import type { BlockFieldSchema } from '@/lib/blockRegistry';

export interface FooterLink { label: string; href: string; }
export interface FooterColumn { heading: string; links: FooterLink[]; }
export interface FooterSocialLink { platform: string; href: string; }
export type ContactItemType = 'phone' | 'email' | 'address' | 'link';
export interface FooterContactItem { type: ContactItemType; label: string; href: string; }

export interface FooterAppearance {
    backgroundImage: string;   // optional photo/artwork behind the footer
    backgroundColor: string;   // base colour (and overlay tint over the image)
    overlayOpacity: number;    // 0–100, how strongly the colour covers the image
    textColor: string;
    accentColor: string;       // contact icon circles
    showDividers: boolean;     // thin vertical lines between columns
    showChevrons: boolean;     // "›" before each link
}
export interface FooterBrand {
    logoUrl: string;           // empty = built-in Sonatek logo
    logoWhite: boolean;        // tint the logo white
    tagline: string;
    showSocial: boolean;
}
export interface FooterProductsColumn {
    show: boolean;
    heading: string;
    position: number;          // 1 = first column
    limit: number;
}
export interface FooterContact {
    show: boolean;
    heading: string;
    items: FooterContactItem[];
    showMap: boolean;
    mapEmbedUrl: string;
}
export interface FooterBottomBar {
    copyright: string;         // "{year}" is replaced with the current year
    showSocial: boolean;
    showDecoration: boolean;   // the faint "///" mark
}

export interface FooterSettings {
    columns: FooterColumn[];
    legalLinks: FooterLink[];
    socialLinks: FooterSocialLink[];
    appearance: FooterAppearance;
    brand: FooterBrand;
    productsColumn: FooterProductsColumn;
    contact: FooterContact;
    bottomBar: FooterBottomBar;
}

const LINK_ITEM_SCHEMA: BlockFieldSchema[] = [
    { key: 'label', label: 'Label', type: 'text' },
    { key: 'href', label: 'Link', type: 'text' },
];

// Field schema for one footer column — reuses the same BlockFieldForm/ListField
// system used by the Page Builder and Navbar settings.
export const COLUMN_ITEM_SCHEMA: BlockFieldSchema[] = [
    { key: 'heading', label: 'Column heading', type: 'text' },
    { key: 'links', label: 'Links', type: 'list', itemSchema: LINK_ITEM_SCHEMA },
];

export const APPEARANCE_SCHEMA: BlockFieldSchema[] = [
    { key: 'backgroundImage', label: 'Background image (optional)', type: 'image' },
    { key: 'backgroundColor', label: 'Background colour', type: 'color' },
    { key: 'overlayOpacity', label: 'Colour over the image, 0–100 (higher = darker, image less visible)', type: 'number' },
    { key: 'textColor', label: 'Text colour', type: 'color' },
    { key: 'accentColor', label: 'Contact icon circle colour', type: 'color' },
    { key: 'showDividers', label: 'Vertical lines between columns', type: 'boolean' },
    { key: 'showChevrons', label: 'Arrow (›) before each link', type: 'boolean' },
];

export const BRAND_SCHEMA: BlockFieldSchema[] = [
    { key: 'logoUrl', label: 'Logo (leave empty for the default Sonatek logo)', type: 'image' },
    { key: 'logoWhite', label: 'Show logo in white', type: 'boolean' },
    { key: 'tagline', label: 'Tagline under the logo', type: 'textarea' },
    { key: 'showSocial', label: 'Social icons under the tagline', type: 'boolean' },
];

export const PRODUCTS_COLUMN_SCHEMA: BlockFieldSchema[] = [
    { key: 'show', label: 'Show the Products column', type: 'boolean' },
    { key: 'heading', label: 'Heading', type: 'text' },
    { key: 'position', label: 'Position among the link columns (1 = first)', type: 'number' },
    { key: 'limit', label: 'How many products to list', type: 'number' },
];

export const CONTACT_ITEM_SCHEMA: BlockFieldSchema[] = [
    { key: 'type', label: 'Icon', type: 'select', options: ['phone', 'email', 'address', 'link'] },
    { key: 'label', label: 'Text (use a new line to wrap)', type: 'textarea' },
    { key: 'href', label: 'Link (tel:…, mailto:…, map URL — optional)', type: 'text' },
];

export const CONTACT_SCHEMA: BlockFieldSchema[] = [
    { key: 'show', label: 'Show the Contact column', type: 'boolean' },
    { key: 'heading', label: 'Heading', type: 'text' },
    { key: 'items', label: 'Contact details', type: 'list', itemSchema: CONTACT_ITEM_SCHEMA },
    { key: 'showMap', label: 'Show Google map under the contact details', type: 'boolean' },
    { key: 'mapEmbedUrl', label: 'Google Maps embed URL (https://www.google.com/maps/embed?…)', type: 'text' },
];

export const BOTTOM_BAR_SCHEMA: BlockFieldSchema[] = [
    { key: 'copyright', label: 'Copyright text ({year} = current year)', type: 'text' },
    { key: 'showSocial', label: 'Social icons on the right', type: 'boolean' },
    { key: 'showDecoration', label: 'Decorative "///" mark', type: 'boolean' },
];

export const LEGAL_LINK_ITEM_SCHEMA: BlockFieldSchema[] = LINK_ITEM_SCHEMA;

export const SOCIAL_LINK_ITEM_SCHEMA: BlockFieldSchema[] = [
    {
        key: 'platform', label: 'Platform', type: 'select',
        options: ['linkedin', 'facebook', 'instagram', 'youtube', 'twitter', 'x'],
    },
    { key: 'href', label: 'Profile URL (leave empty to hide this icon)', type: 'text' },
];

// Mirrors the real hardcoded footer content previously in Footer.tsx — used
// as the fallback when the API is unreachable or no settings doc exists yet,
// and as the admin form's starting values. The "Products" column is not
// included here — it's always auto-generated from live product data.
export const DEFAULT_FOOTER: FooterSettings = {
    columns: [
        {
            heading: 'Solutions',
            links: [
                { label: 'End to End Services', href: '/supply-chain' },
                { label: 'Freight Forwarding', href: '/freight-forwarding' },
                { label: 'Infrastructure and Industrial Projects', href: '/infrastructure-industrial-project' },
                { label: 'Steel Procurement', href: '/steel-procurement' },
                { label: 'Custom Steel Processing', href: '/custom-steel-processing' },
            ],
        },
        {
            heading: 'Sonatek',
            links: [
                { label: 'About Us', href: '/about-us' },
                { label: 'Our Leadership', href: '/leadership' },
                { label: 'Blogs', href: '/blogs' },
                { label: 'Sustainability', href: '/sustainability' },
            ],
        },
        {
            heading: 'Policy',
            links: [
                { label: 'Terms & Conditions', href: '/terms-conditions' },
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Return Policy', href: '#' },
            ],
        },
    ],
    legalLinks: [
        { label: 'Sitemap', href: '/sitemap.xml' },
        { label: 'Terms & Conditions', href: '/terms-conditions' },
        { label: 'Privacy Policy', href: '/privacy' },
    ],
    socialLinks: [
        { platform: 'linkedin', href: 'https://www.linkedin.com/company/107192641' },
        { platform: 'facebook', href: 'https://www.facebook.com/p/Sonatek-Steels-Private-Limited-61558543310042/' },
        { platform: 'instagram', href: 'https://www.instagram.com/sonateksteelsolutions' },
        { platform: 'youtube', href: 'https://www.youtube.com/@SonatekSteels' },
        { platform: 'x', href: '' },
    ],
    appearance: {
        backgroundImage: '',
        backgroundColor: '#061954',
        overlayOpacity: 70,
        textColor: '#FFFFFF',
        accentColor: '#1E3A8A',
        showDividers: true,
        showChevrons: true,
    },
    brand: {
        logoUrl: '',
        logoWhite: true,
        tagline: 'Building a Stronger Tomorrow\nwith Superior Steel Solutions.',
        showSocial: true,
    },
    productsColumn: { show: true, heading: 'Products', position: 2, limit: 6 },
    contact: {
        show: true,
        heading: 'Contact Us',
        items: [
            { type: 'phone', label: 'Vijay Jain (Owner):\n+918447083022', href: 'tel:+918447083022' },
            { type: 'phone', label: 'Rajesh (Sales, Delhi):\n+919015416940', href: 'tel:+919015416940' },
            { type: 'email', label: 'sonateksteels@gmail.com', href: 'mailto:sonateksteels@gmail.com' },
            { type: 'address', label: 'X-7, Loha Mandi, Naraina,\nNew Delhi - 110028', href: 'https://www.google.com/maps/search/?api=1&query=Sonatek+Steels+X-7+Loha+Mandi+Naraina+New+Delhi+110028' },
        ],
        showMap: false,
        mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3501.4428054452033!2d77.13524957616641!3d28.646452975657375!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390d031f41d3f835%3A0x83ddffc0dd8683a1!2sSonatek%20Steels!5e0!3m2!1sen!2sin!4v1717900000000!5m2!1sen!2sin',
    },
    bottomBar: {
        copyright: '© {year} Sonatek Steels. All Rights Reserved.',
        showSocial: true,
        showDecoration: true,
    },
};

/** Fill any settings missing from a saved footer (older saves only had
 *  columns/legal/social) with the defaults above. */
export function mergeFooter(saved: Partial<FooterSettings> | null | undefined): FooterSettings {
    const d = DEFAULT_FOOTER;
    const s = saved ?? {};
    return {
        columns: Array.isArray(s.columns) ? s.columns : d.columns,
        legalLinks: Array.isArray(s.legalLinks) ? s.legalLinks : d.legalLinks,
        socialLinks: Array.isArray(s.socialLinks) ? s.socialLinks : d.socialLinks,
        appearance: { ...d.appearance, ...(s.appearance ?? {}) },
        brand: { ...d.brand, ...(s.brand ?? {}) },
        productsColumn: { ...d.productsColumn, ...(s.productsColumn ?? {}) },
        contact: { ...d.contact, ...(s.contact ?? {}) },
        bottomBar: { ...d.bottomBar, ...(s.bottomBar ?? {}) },
    };
}
