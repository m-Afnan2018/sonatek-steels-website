// Original hardcoded Home page, preserved untouched. Not a route (filename
// isn't "page.tsx"), rendered as a fallback by ./page.tsx. To fully restore
// this as the live homepage, flip BUILDER_HOME_ENABLED to false in page.tsx
// (or delete/unpublish the CMS "home" Page doc) — no other change needed.
import Hero from "@/components/core/home/Hero";
import Impact from "@/components/core/home/Impact";
import SinglePlatform from "@/components/core/home/SinglePlatform";
import GlobalNetwork from "@/components/core/home/GlobalNetwork";
import BeyondBusiness from "@/components/core/home/BeyondBusiness";
import LatestNews from "@/components/core/home/LatestNews";
import CTABanner from "@/components/core/home/CTABanner";
import Testimonials from "@/components/core/home/Testimonials";
import Services from "@/components/core/home/Services";
import WhySonatek from "@/components/core/home/WhySonatek";
import { LIVE, fetchLatestNews } from "@/lib/liveData";

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

async function fetchHomeContent() {
    try {
        const res = await fetch(`${API_URL}/api/home-content`, LIVE);
        if (!res.ok) return null;
        return (await res.json()).homeContent ?? null;
    } catch { return null; }
}

async function fetchTestimonials() {
    try {
        const res = await fetch(`${API_URL}/api/testimonials`, LIVE);
        if (!res.ok) return [];
        return (await res.json()).testimonials ?? [];
    } catch { return []; }
}

async function fetchProducts() {
    try {
        const res = await fetch(`${API_URL}/api/products`, LIVE);
        if (!res.ok) return [];
        return (await res.json()).products ?? [];
    } catch { return []; }
}

export default async function LegacyHome() {
    const [hc, testimonials, products, latestNews] = await Promise.all([
        fetchHomeContent(),
        fetchTestimonials(),
        fetchProducts(),
        fetchLatestNews(),
    ]);

    return (
        <main>
            <Hero
                title={hc?.hero?.title}
                description={hc?.hero?.description}
                paragraph={hc?.hero?.paragraph}
                btnText={hc?.hero?.btnText}
                btnLink={hc?.hero?.btnLink}
                videoUrl={hc?.hero?.videoUrl}
                posterUrl={hc?.hero?.posterUrl}
            />
            <WhySonatek />
            <Impact
                label={hc?.impact?.label}
                headline={hc?.impact?.headline}
                sub={hc?.impact?.sub}
                stats={hc?.impact?.stats}
            />
            <SinglePlatform />
            <Services products={products} />
            <GlobalNetwork />
            {/* Sticky-pin wrapper: BeyondBusiness sticks at top while bottom sections scroll over it */}
            <div style={{ position: "sticky", top: 0, zIndex: 1 }}>
                <BeyondBusiness />
            </div>
            <div style={{ position: "relative", zIndex: 2 }}>
                <LatestNews items={latestNews ?? undefined} />
                <Testimonials items={testimonials} />
                <CTABanner
                    headline={hc?.cta?.headline}
                    sub={hc?.cta?.sub}
                    btnText={hc?.cta?.btnText}
                    btnLink={hc?.cta?.btnLink}
                    bgImage={hc?.cta?.bgImage}
                />
            </div>
        </main>
    );
}
