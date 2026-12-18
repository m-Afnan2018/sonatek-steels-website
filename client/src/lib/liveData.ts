// Server-side fetchers for content managed in the admin panel.
//
// Everything here runs on the server during render, so the first HTML a
// visitor receives already contains the admin's data — no hardcoded sample
// content that flashes and then gets swapped out after a client-side fetch.
// `cache: 'no-store'` means an admin edit shows up on the very next refresh
// (no 60s/1h stale window from ISR).
import type { NavbarSettings } from '@/lib/navbarSchema';
import type { ThemeSettings } from '@/lib/brandTheme';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export const LIVE: RequestInit = { cache: 'no-store' };

async function getJson<T = any>(path: string): Promise<T | null> {
    try {
        const res = await fetch(`${API_URL}/api${path}`, LIVE);
        if (!res.ok) return null;
        return (await res.json()) as T;
    } catch (err) {
        console.error(`Failed to fetch ${path}:`, err);
        return null;
    }
}

export function absoluteMedia(src?: string): string | undefined {
    if (!src) return undefined;
    return src.startsWith('http') ? src : `${API_URL}${src}`;
}

export async function fetchNavbarSettings(): Promise<NavbarSettings | null> {
    const data = await getJson<{ navbar?: NavbarSettings }>('/navbar');
    const navbar = data?.navbar;
    return navbar && Array.isArray(navbar.navItems) && navbar.navItems.length > 0 ? navbar : null;
}

export async function fetchNavProducts(): Promise<{ label: string; href: string }[] | null> {
    const data = await getJson<{ products?: any[] }>('/products');
    if (!data?.products?.length) return null;
    return data.products.slice(0, 5).map((p) => ({ label: p.name, href: `/products/${p.slug}` }));
}

export interface LatestNewsItem {
    date: string;
    title: string;
    href: string;
    image?: string;
    isLogo?: boolean;
}

const NEWS_PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?w=800&q=80';

export async function fetchLatestNews(limit = 3): Promise<LatestNewsItem[] | null> {
    const n = Math.max(1, Math.min(12, Math.round(Number(limit)) || 3));
    const data = await getJson<{ blogs?: any[] }>(`/blogs?limit=${n}`);
    if (!data?.blogs?.length) return null;
    return data.blogs.map((b) => ({
        date: new Date(b.publishedAt || b.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        title: String(b.title).toUpperCase(),
        href: `/blogs/${b.slug}`,
        image: absoluteMedia(b.coverImage) ?? NEWS_PLACEHOLDER_IMG,
        isLogo: false,
    }));
}

export async function fetchProducts(): Promise<any[] | null> {
    const data = await getJson<{ products?: any[] }>('/products');
    return data?.products?.length ? data.products : null;
}

export async function fetchLeaders(): Promise<any[] | null> {
    const data = await getJson<{ leaders?: any[] }>('/leadership');
    return data?.leaders?.length ? data.leaders : null;
}

export async function fetchTheme(): Promise<Partial<ThemeSettings> | null> {
    const data = await getJson<{ theme?: Partial<ThemeSettings> }>('/theme');
    return data?.theme ?? null;
}
