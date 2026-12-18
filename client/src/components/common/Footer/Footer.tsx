import type { CSSProperties, ReactNode } from "react";
import styles from "./Footer.module.css";
import Image from "next/image";
import Logo from "@/assets/images/logo.png";
import Link from "next/link";
import { mergeFooter, type ContactItemType, type FooterLink, type FooterSettings, type FooterSocialLink } from "@/lib/footerSchema";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const HEX = /^#[0-9a-fA-F]{6}$/;

async function fetchProducts() {
    try {
        const res = await fetch(`${API_URL}/api/products`, { cache: 'no-store' });
        if (!res.ok) return [];
        const data = await res.json();
        return data.products || [];
    } catch (error) {
        console.error('Error fetching products for footer:', error);
        return [];
    }
}

async function fetchFooterSettings(): Promise<FooterSettings> {
    try {
        const res = await fetch(`${API_URL}/api/footer`, { cache: 'no-store' });
        if (!res.ok) return mergeFooter(null);
        const data = await res.json();
        return mergeFooter(data.footer);
    } catch (error) {
        console.error('Error fetching footer settings:', error);
        return mergeFooter(null);
    }
}

function media(src: string): string {
    return src.startsWith('/') && !src.startsWith('//') ? `${API_URL}${src}` : src;
}
function hex(value: string | undefined, fallback: string): string {
    return value && HEX.test(value) ? value : fallback;
}
function hexToRgba(h: string, alpha: number): string {
    const n = parseInt(h.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
/** Text with "\n" line breaks → lines separated by <br/> */
function Lines({ text }: { text: string }) {
    const parts = String(text ?? '').split('\n');
    return <>{parts.map((p, i) => <span key={i}>{i > 0 && <br />}{p}</span>)}</>;
}

// Social icon SVGs — the platform key picks which of these renders per
// admin-configured socialLinks entry; unrecognized platforms fall back to a
// generic link icon rather than being skipped.
const SOCIAL_ICON_PATHS: Record<string, ReactNode> = {
    linkedin: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
            <rect x="2" y="9" width="4" height="12" />
            <circle cx="4" cy="4" r="2" />
        </svg>
    ),
    facebook: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
    ),
    instagram: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
    ),
    x: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    ),
    youtube: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.95A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" />
            <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="var(--footer-bg, #061954)" />
        </svg>
    ),
};
const GENERIC_SOCIAL_ICON = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
);

const SocialIcons = ({ links, className }: { links: FooterSocialLink[]; className?: string }) => (
    <div className={`${styles.socials} ${className ?? ''}`}>
        {links.filter((s) => s.href).map((s) => {
            const key = s.platform.toLowerCase();
            const icon = SOCIAL_ICON_PATHS[key] ?? SOCIAL_ICON_PATHS[key === 'twitter' ? 'x' : key] ?? GENERIC_SOCIAL_ICON;
            return (
                <a key={s.platform} href={s.href} className={styles.socialBtn} aria-label={s.platform} target="_blank" rel="noopener noreferrer">
                    {icon}
                </a>
            );
        })}
    </div>
);

const CONTACT_ICONS: Record<ContactItemType, ReactNode> = {
    phone: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
        </svg>
    ),
    email: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4-8 5-8-5V6l8 5 8-5z" />
        </svg>
    ),
    address: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
        </svg>
    ),
    link: (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
    ),
};

const FALLBACK_PRODUCTS = [
    { name: "Hot Rolled Sheets", slug: "hr-sheets" },
    { name: "Hot Rolled Coils", slug: "hr-coils" },
    { name: "Cold Rolled Sheets", slug: "cr-sheets" },
    { name: "Cold Rolled Coils", slug: "cr-coils" },
    { name: "Chequered Plates", slug: "chequered-plates" },
    { name: "Heavy Plates", slug: "heavy-plates" },
];

export default async function Footer() {
    const [products, f] = await Promise.all([fetchProducts(), fetchFooterSettings()]);
    const { appearance: look, brand, productsColumn, contact, bottomBar } = f;

    // ── Link columns, with the live Products column slotted in ──
    const columns: { heading: string; links: FooterLink[] }[] = [...f.columns];
    if (productsColumn.show) {
        const limit = Math.max(1, Math.min(20, Number(productsColumn.limit) || 6));
        const list = (products.length > 0 ? products : FALLBACK_PRODUCTS).slice(0, limit);
        const pos = Math.max(0, Math.min(columns.length, (Number(productsColumn.position) || 1) - 1));
        columns.splice(pos, 0, {
            heading: productsColumn.heading || 'Products',
            links: list.map((p: any) => ({ label: p.name, href: `/products/${p.slug}` })),
        });
    }

    // ── Colours (validated hex only) ──
    const bg = hex(look.backgroundColor, '#061954');
    const text = hex(look.textColor, '#FFFFFF');
    const accent = hex(look.accentColor, '#1E3A8A');
    const overlay = Math.max(0, Math.min(100, Number(look.overlayOpacity) || 0)) / 100;
    const bgImage = look.backgroundImage ? media(look.backgroundImage) : '';
    const mapUrl = contact.showMap && /^https:\/\/www\.google\.com\/maps\/embed/.test(contact.mapEmbedUrl) ? contact.mapEmbedUrl : '';
    const year = new Date().getFullYear();
    const copyright = (bottomBar.copyright || '').replace(/\{year\}/g, String(year));

    const footerStyle = {
        '--footer-bg': bg,
        '--footer-text': text,
        '--footer-accent': accent,
        '--footer-overlay': hexToRgba(bg, bgImage ? overlay : 1),
        ...(bgImage ? { backgroundImage: `url(${JSON.stringify(bgImage)})` } : {}),
    } as CSSProperties;

    return (
        <footer className={`${styles.footer} ${bgImage ? styles.hasImage : ''}`} style={footerStyle}>
            <div className={styles.overlay} aria-hidden="true" />

            {/* ── Main footer area ── */}
            <div className={styles.main}>
                <div className={`${styles.inner} ${look.showDividers ? styles.withDividers : ''}`}>
                    {/* Brand column */}
                    <div className={styles.brandCol}>
                        <Link href="/" className={`${styles.logo} ${brand.logoWhite ? styles.logoWhite : ''}`} aria-label="Sonatek Steels home">
                            {brand.logoUrl
                                // eslint-disable-next-line @next/next/no-img-element
                                ? <img src={media(brand.logoUrl)} alt="Sonatek Steels" />
                                : <Image src={Logo} alt="Sonatek Steels" width={200} height={50} />}
                        </Link>
                        {brand.tagline && <p className={styles.tagline}><Lines text={brand.tagline} /></p>}
                        {brand.showSocial && <SocialIcons links={f.socialLinks} className={styles.brandSocials} />}
                    </div>

                    {/* Link columns */}
                    {columns.map((col, ci) => (
                        <div key={`${col.heading}-${ci}`} className={styles.col}>
                            <h3 className={styles.colHeading}>{col.heading}</h3>
                            <ul className={styles.linkList}>
                                {(col.links ?? []).map((link, li) => (
                                    <li key={`${link.label}-${li}`}>
                                        <Link href={link.href || '#'} className={styles.link}>
                                            {look.showChevrons && <span className={styles.chevron} aria-hidden="true">›</span>}
                                            <span>{link.label}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    {/* Contact column */}
                    {contact.show && (
                        <div className={`${styles.col} ${styles.contactCol}`}>
                            <h3 className={styles.colHeading}>{contact.heading}</h3>
                            <ul className={styles.contactList}>
                                {(contact.items ?? []).map((item, i) => {
                                    const body = (
                                        <>
                                            <span className={styles.contactIcon}>{CONTACT_ICONS[item.type || 'phone'] ?? CONTACT_ICONS.link}</span>
                                            <span className={styles.contactText}><Lines text={item.label} /></span>
                                        </>
                                    );
                                    const external = /^https?:/.test(item.href || '');
                                    return (
                                        <li key={i}>
                                            {item.href
                                                ? <a href={item.href} className={styles.contactItem} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{body}</a>
                                                : <div className={styles.contactItem}>{body}</div>}
                                        </li>
                                    );
                                })}
                            </ul>
                            {mapUrl && (
                                <div className={styles.footerMapWrapper}>
                                    <iframe
                                        src={mapUrl}
                                        width="100%"
                                        height="130"
                                        style={{ border: 0 }}
                                        allowFullScreen={false}
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        title="Sonatek Steels location map"
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* ── Bottom bar ── */}
            <div className={styles.bottomBar}>
                <div className={styles.bottomInner}>
                    <div className={styles.bottomLeft}>
                        {copyright && <span className={styles.copyright}>{copyright}</span>}
                        {f.legalLinks.length > 0 && (
                            <nav className={styles.legalLinks} aria-label="Legal">
                                {f.legalLinks.map((link, i) => (
                                    <span key={`${link.label}-${i}`} className={styles.legalItem}>
                                        {i > 0 && <span className={styles.pipe}>|</span>}
                                        <Link href={link.href || '#'} className={styles.legalLink}>{link.label}</Link>
                                    </span>
                                ))}
                            </nav>
                        )}
                    </div>
                    <div className={styles.bottomRight}>
                        {bottomBar.showDecoration && <span className={styles.decoration} aria-hidden="true">///</span>}
                        {bottomBar.showSocial && <SocialIcons links={f.socialLinks} />}
                    </div>
                </div>
            </div>
        </footer>
    );
}
