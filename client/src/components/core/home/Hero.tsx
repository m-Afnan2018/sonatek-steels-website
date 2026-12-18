"use client";

import { useRef, useEffect } from "react";
import styles from "./Hero.module.css";
import { resolveVideoMedia } from "@/lib/videoMedia";

const DEFAULT_VIDEO = "https://cdn.pixabay.com/video/2021/02/05/64212-509543056_large.mp4";
const DEFAULT_POSTER = "https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1920&q=80";

interface HeroProps {
    title?: string;
    description?: string;
    btnText?: string;
    btnLink?: string;
    videoUrl?: string;
    posterUrl?: string;
    paragraph?: string;
    id?: string;
}

export default function Hero({ title = "Your Partner in", description = "Flat Steel", paragraph = "Established in 2014, Sonatek Steels Pvt. Ltd. are the leading distributors of flat steel products in Northern India.", btnText = "Explore Our Products", btnLink = "/products", videoUrl, posterUrl, ...props }: HeroProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const { video, poster } = resolveVideoMedia(videoUrl, posterUrl, { video: DEFAULT_VIDEO, poster: DEFAULT_POSTER });

    useEffect(() => {
        // Ensure video plays on mount (some browsers need a nudge)
        if (videoRef.current) {
            videoRef.current.play().catch(() => {
                // Autoplay blocked — silently fallback to poster image
            });
        }
    }, []);

    return (
        <section className={styles.hero} {...props}>
            {/* ── Video background ── */}
            <div className={styles.videoWrap}>
                <video
                    ref={videoRef}
                    className={styles.video}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    poster={poster}
                    aria-hidden="true"
                >
                    {/*
            Replace these src URLs with your actual video files.
            Using a free sample port/logistics video for demo.
          */}
                    <source
                        src={video}
                        type="video/mp4"
                    />
                </video>

                {/* Dark gradient overlay — heavy bottom-left, light top-right */}
                <div className={styles.overlay} />
            </div>

            {/* ── Content — lower third ── */}
            <div className={styles.content}>
                <div className={styles.contentInner}>
                    {/* Left: headline + sub + rule */}
                    <div className={styles.left}>
                        <h1 className={styles.headline}>
                            <span className={styles.headlineLine}>
                                {title}
                            </span>
                            <span className={styles.headlineLine}>{description}</span>
                        </h1>

                        <p className={styles.sub}>
                            {paragraph}
                        </p>

                        <div className={styles.rule} />
                    </div>

                    {/* Right: CTA button */}
                    <div className={styles.right}>
                        <a href={btnLink} className={styles.ctaBtn}>
                            {btnText}
                            <div className={styles.arrowContainer}>
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    className={styles.arrow1}
                                >
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                    <polyline points="12 5 19 12 12 19" />
                                </svg>
                                <svg
                                    width="18"
                                    height="18"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                    className={styles.arrow2}
                                >
                                    <line x1="5" y1="12" x2="19" y2="12" />
                                    <polyline points="12 5 19 12 12 19" />
                                </svg>
                            </div>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}
