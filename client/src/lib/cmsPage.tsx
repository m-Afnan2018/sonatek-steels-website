import { getBlockDefinition, type BlockFieldSchema } from '@/lib/blockRegistry';
import BlockErrorBoundary from '@/components/admin/BlockErrorBoundary';
import { fetchLatestNews, fetchProducts } from '@/lib/liveData';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export interface CmsBlock {
    _id?: string;
    blockType: string;
    order: number;
    anchorId?: string;
    data: Record<string, any>;
}
export interface CmsPage {
    title: string;
    seo?: { metaTitle?: string; metaDescription?: string; ogImage?: string };
    blocks: CmsBlock[];
}

export async function fetchCmsPage(slug: string): Promise<CmsPage | null> {
    try {
        const res = await fetch(`${API_URL}/api/pages/${slug}`, { cache: 'no-store' });
        if (!res.ok) return null;
        return (await res.json()).page ?? null;
    } catch { return null; }
}

export function cmsMetadata(page: CmsPage | null) {
    if (!page?.seo) return {};
    const { metaTitle, metaDescription, ogImage } = page.seo;
    return {
        ...(metaTitle ? { title: metaTitle } : {}),
        ...(metaDescription ? { description: metaDescription } : {}),
        ...(ogImage ? { openGraph: { images: [ogImage] } } : {}),
    };
}

// MediaPicker stores uploaded files as a path relative to the API server
// (e.g. "/uploads/media/xyz.jpg"), not the Next.js app. Block components
// render image/video fields as-is, so on the public site they'd otherwise
// resolve against the wrong origin and 404. Walk each block's data against
// its field schema (including rows inside `list` fields) and prefix any
// relative image/video value with the API origin before handing it to the
// component.
function resolveMediaUrl(value: unknown): unknown {
    return typeof value === 'string' && value.startsWith('/') ? `${API_URL}${value}` : value;
}

export function resolveBlockData(data: Record<string, any>, fields: BlockFieldSchema[]): Record<string, any> {
    const resolved = { ...data };
    for (const field of fields) {
        if (field.type === 'image' || field.type === 'video') {
            resolved[field.key] = resolveMediaUrl(resolved[field.key]);
        } else if (field.type === 'list' && field.itemSchema && Array.isArray(resolved[field.key])) {
            resolved[field.key] = resolved[field.key].map((row: Record<string, any>) =>
                resolveBlockData(row, field.itemSchema!),
            );
        }
    }
    return resolved;
}

/** Blocks that show live data when the admin hasn't filled in their list:
 *  fetch it on the server so the first paint already has it. */
async function withLiveData(blockType: string, data: Record<string, any>): Promise<Record<string, any>> {
    if (blockType === 'latest-news' && !data?.items?.length) {
        // The carousel can show more than the list's 3 posts.
        const fallbackCount = data?.layout === 'carousel' ? 6 : 3;
        const items = await fetchLatestNews(Number(data?.postCount) || fallbackCount);
        return items ? { ...data, items } : data;
    }
    if (blockType === 'services-home' && !data?.products?.length) {
        const products = await fetchProducts();
        return products ? { ...data, products } : data;
    }
    return data;
}

/** Renders one CMS block, with live data filled in where needed. */
export async function CmsBlockContent({ block }: { block: CmsBlock }) {
    const def = getBlockDefinition(block.blockType);
    if (!def) return null;
    const Cmp = def.component;
    const data = await withLiveData(block.blockType, block.data ?? {});
    return <Cmp {...resolveBlockData(data, def.fields)} />;
}

/** Generic block-list renderer — sequential, no page-specific layout tricks
 *  (Home's sticky/z-index scroll effect stays special-cased in its own page.tsx). */
export function renderCmsBlocks(page: CmsPage) {
    const sorted = [...page.blocks].sort((a, b) => a.order - b.order);
    return sorted.map((block, i) => {
        const def = getBlockDefinition(block.blockType);
        if (!def) return null; // unknown blockType: skip, don't crash the page
        return (
            <BlockErrorBoundary key={block._id ?? i} label={def.label}>
                <div id={block.anchorId}>
                    <CmsBlockContent block={block} />
                </div>
            </BlockErrorBoundary>
        );
    });
}
