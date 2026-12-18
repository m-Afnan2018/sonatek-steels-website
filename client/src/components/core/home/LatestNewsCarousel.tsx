"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import listStyles from "./LatestNews.module.css";
import styles from "./LatestNewsCarousel.module.css";
import type { NewsItem } from "./LatestNews";

interface Props {
    items: NewsItem[];
    heading: string;
    /** Cards visible at once on desktop (tablet max 2, phone 1). */
    cardsPerView?: number;
    /** Seconds between automatic slides. 0 = no autoplay. */
    autoplaySeconds?: number;
}

const GAP_PX = 24;

function usePerView(desktop: number) {
    const [perView, setPerView] = useState(desktop);
    useEffect(() => {
        const update = () => {
            const w = window.innerWidth;
            setPerView(w >= 1024 ? desktop : w >= 640 ? Math.min(desktop, 2) : 1);
        };
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, [desktop]);
    return perView;
}

const Arrow = ({ dir }: { dir: "left" | "right" }) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dir === "right"
            ? <><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></>
            : <><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></>}
    </svg>
);

function NewsCard({ item, hidden }: { item: NewsItem; hidden?: boolean }) {
    const title = item.title.length > 80 ? `${item.title.slice(0, 80)}…` : item.title;
    return (
        <article className={styles.card} aria-hidden={hidden || undefined}>
            <a href={item.href} className={styles.imgLink} tabIndex={hidden ? -1 : undefined} aria-label={item.title}>
                {item.isLogo || !item.image ? (
                    <div className={styles.logoPlaceholder}>SONATEK STEELS</div>
                ) : (
                    <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={styles.img}
                        unoptimized={!item.image.startsWith("https")}
                    />
                )}
            </a>
            <div className={styles.body}>
                <time className={styles.date}>{item.date}</time>
                <a href={item.href} className={styles.title} tabIndex={hidden ? -1 : undefined}>{title}</a>
                <a href={item.href} className={styles.readMore} tabIndex={hidden ? -1 : undefined}>
                    Read More <Arrow dir="right" />
                </a>
            </div>
        </article>
    );
}

/**
 * Latest News as a card carousel that slides right-to-left on a timer
 * (not tied to page scroll). Loops seamlessly by appending copies of the
 * first cards and snapping back to the start without animation.
 */
export default function LatestNewsCarousel({ items, heading, cardsPerView = 3, autoplaySeconds = 4 }: Props) {
    const perView = usePerView(Math.max(1, Math.min(4, Math.round(cardsPerView) || 3)));
    const n = items.length;
    const canSlide = n > perView;
    const slides = canSlide ? [...items, ...items.slice(0, perView)] : items;

    const [index, setIndex] = useState(0);
    const [animate, setAnimate] = useState(true);
    const [paused, setPaused] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);
    const touchX = useRef<number | null>(null);

    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setReducedMotion(mq.matches);
        update();
        mq.addEventListener("change", update);
        return () => mq.removeEventListener("change", update);
    }, []);

    // Reset when the layout changes (e.g. resize changes cards per view)
    useEffect(() => { setAnimate(false); setIndex(0); }, [perView, n]);
    useEffect(() => {
        if (animate) return;
        const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
        return () => cancelAnimationFrame(id);
    }, [animate]);

    const next = useCallback(() => {
        if (!canSlide) return;
        setAnimate(true);
        setIndex((i) => Math.min(i + 1, n));
    }, [canSlide, n]);

    const prev = useCallback(() => {
        if (!canSlide) return;
        if (index === 0) {
            // Jump (no animation) to the copy of the first card at the end, then slide back one.
            setAnimate(false);
            setIndex(n);
            requestAnimationFrame(() => requestAnimationFrame(() => { setAnimate(true); setIndex(n - 1); }));
        } else {
            setAnimate(true);
            setIndex((i) => i - 1);
        }
    }, [canSlide, index, n]);

    // After sliding onto the copies at the end, snap back to the real first card.
    const onTransitionEnd = () => {
        if (index >= n) { setAnimate(false); setIndex(0); }
    };

    // Autoplay: right-to-left on a timer, paused on hover/focus or hidden tab.
    const seconds = Number(autoplaySeconds);
    const autoplay = canSlide && !reducedMotion && !paused && Number.isFinite(seconds) && seconds > 0;
    useEffect(() => {
        if (!autoplay) return;
        const id = window.setInterval(() => { if (!document.hidden) next(); }, Math.max(1.5, seconds) * 1000);
        return () => window.clearInterval(id);
    }, [autoplay, seconds, next]);

    const trackStyle = {
        "--per-view": perView,
        "--gap": `${GAP_PX}px`,
        transform: `translateX(calc(-${index} * (100% + var(--gap)) / var(--per-view)))`,
        transition: animate ? undefined : "none",
    } as CSSProperties;

    return (
        <section className={listStyles.section}>
            <div className={listStyles.inner}>
                <div className={styles.headerRow}>
                    <h2 className={`${listStyles.heading} ${listStyles.visible} ${styles.heading}`}>{heading}</h2>
                    {canSlide && (
                        <div className={styles.controls}>
                            <button type="button" className={styles.navBtn} onClick={prev} aria-label="Previous news"><Arrow dir="left" /></button>
                            <button type="button" className={styles.navBtn} onClick={next} aria-label="Next news"><Arrow dir="right" /></button>
                        </div>
                    )}
                </div>

                <div
                    className={styles.viewport}
                    onMouseEnter={() => setPaused(true)}
                    onMouseLeave={() => setPaused(false)}
                    onFocusCapture={() => setPaused(true)}
                    onBlurCapture={() => setPaused(false)}
                    onTouchStart={(e) => { touchX.current = e.touches[0].clientX; setPaused(true); }}
                    onTouchEnd={(e) => {
                        const start = touchX.current;
                        touchX.current = null;
                        setPaused(false);
                        if (start == null) return;
                        const dx = start - e.changedTouches[0].clientX;
                        if (Math.abs(dx) > 50) (dx > 0 ? next : prev)();
                    }}
                    aria-roledescription="carousel"
                    aria-label={heading}
                >
                    <div className={styles.track} style={trackStyle} onTransitionEnd={onTransitionEnd}>
                        {slides.map((item, i) => (
                            <NewsCard key={`${item.href}-${i}`} item={item} hidden={i >= n} />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
