'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import HeroSection from "@/components/common/HeroSection/HeroSection";
import styles from './leadership.module.css';
import Link from 'next/link';

export interface Leader { _id?: string; id?: number; name: string; title: string; category: string; image: string; }

export default function LeadershipClient({ leaders }: { leaders: Leader[] }) {
    const categories = Array.from(new Set(leaders.map((l) => l.category)));
    const [selectedCategory, setSelectedCategory] = useState('All');

    const filtered = selectedCategory === 'All'
        ? leaders
        : leaders.filter((l) => l.category === selectedCategory);

    return (
        <main>
            <HeroSection
                title="Leadership"
                description="Our leadership team drives Sonatek Steels forward with a clear vision, strong values, and a commitment to excellence."
                bgImage="https://images.unsplash.com/photo-1528819622765-d6bcf132f793?q=80&w=1170"
                breadcrumb={[
                    { href: '/', label: 'Home' },
                    { href: '/leadership', label: 'Leadership' },
                ]}
            />

            <section className={styles.section}>
                <div className={styles.container}>
                    <div className={styles.filterBar}>
                        <div className={styles.selectWrapper}>
                            <select
                                className={styles.select}
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="All">Leader Category</option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                        <button className={styles.resetBtn} onClick={() => setSelectedCategory('All')}>
                            Reset
                        </button>
                    </div>

                    <div className={styles.grid}>
                        {filtered.map((leader) => (
                            <div key={leader._id ?? leader.id} className={styles.card}>
                                <div className={styles.imageWrapper}>
                                    <Image
                                        src={leader.image}
                                        alt={leader.name}
                                        className={styles.image}
                                        fill
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 400px"
                                    />
                                </div>
                                <h3 className={styles.name}>{leader.name}</h3>
                                <p className={styles.title}>{leader.title}</p>
                            </div>
                        ))}
                    </div>

                </div>
            </section>

            <section className={styles.joinTeam}>
                <div className={styles.joinTeamInner}>
                    <h2 className={styles.joinTitle}>
                        Join the team building Northern India's steel supply chain.
                    </h2>
                    <div className={styles.joinContent}>
                        <p className={styles.joinDesc}>
                            Discover career opportunities that challenge you to think differently,
                            act boldly, and create a lasting impact across the industries we serve.
                        </p>
                        <Link href="/contact-us" className={styles.outlineBtn}>Learn More</Link>
                    </div>
                </div>
            </section>
        </main>
    );
}
