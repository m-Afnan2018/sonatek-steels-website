'use client';
import React from 'react';
import { motion } from 'motion/react';
import styles from './BeyondBusiness.module.css';

const DEFAULT_DATA = [
  {
    img: 'https://aagamshreefoundation.org/wp-content/uploads/2026/01/Donate.svg',
    title: 'Aagamshree Foundation',
    des: 'Every individual should have the opportunity to lead a healthy and productive life.',
    href: 'https://aagamshreefoundation.org',
    newTab: true,
  },
  {
    img: 'https://cdn.prod.website-files.com/6938169ca88035d1476d6905/69fdba2a2e78b0e42257cd78_780x1000%20mobile.jpg',
    title: 'Using Sustainable Transporation',
    des: "We're committed to understanding and reducing our environmental impact until we reach net zero.",
    href: '/sustainability',
  },
  {
    img: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80',
    title: 'Empowering People',
    des: 'We focus on improving well-being and making a positive social impact.',
    href: '/sustainability',
  }
];

const DEFAULT_BG =
  'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1800&q=90';

interface BeyondBusinessProps {
  data?: {
    img: string;
    title: string;
    des: string;
    /** Where the card goes when clicked (empty = not clickable). */
    href?: string;
    /** Open the link in a new browser tab. */
    newTab?: boolean;
  }[];
  bgImage?: string;
  heading?: string;
  subheading?: string;
  id?: string;
}

export default function BeyondBusiness({
  data = DEFAULT_DATA,
  bgImage = DEFAULT_BG,
  heading = 'BEYOND BUSINESS',
  subheading = 'Our sustainability, education, and social impact initiatives ensure that global trade leaves a positive footprint.',
  id,
}: BeyondBusinessProps) {
  
  const renderHeading = (text: string) => {
    const parts = text.split(' ');
    if (parts.length === 2) {
      return (
        <>
          {parts[0]}<br />{parts[1]}
        </>
      );
    }
    return text;
  };

  return (
    <section
      className={styles.outerContainer}
      id={id}
    >
      {/* Background image */}
      <div className={styles.bgWrapper}>
        <img src={bgImage} alt="Background" className={styles.bgImage} />
      </div>

      {/* Dark overlay */}
      <div className={styles.overlay} />

      {/* Content Inner Container */}
      <div className={styles.contentWrapper}>
        {/* Text block — top left */}
        <div className={styles.textBlock}>
          <h2 className={styles.heading}>{renderHeading(heading)}</h2>
          <p className={styles.subheading}>{subheading}</p>
        </div>

        {/* Cards Grid */}
        <div className={styles.cardsGrid}>
          {data.map((item, i) => {
            const href = item.href?.trim();
            // External links always open in a new tab; internal ones only if asked.
            const external = !!href && /^https?:\/\//i.test(href);
            const newTab = !!href && (item.newTab || external);
            const motionProps = {
              initial: { opacity: 0, y: 30 },
              whileInView: { opacity: 1, y: 0 },
              transition: { duration: 0.5, delay: i * 0.1 },
              viewport: { once: true, margin: '-40px' },
            } as const;
            const inner = (
              <>
              <div className={styles.cardImgWrapper}>
                <img
                  src={item.img}
                  alt={item.title}
                  className={styles.cardImg}
                />
                <div className={styles.cardImgOverlay} />
              </div>
              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.cardDes}>{item.des}</p>
              </div>
              </>
            );
            return href ? (
              <motion.a
                key={i}
                href={href}
                className={`${styles.card} ${styles.cardLink}`}
                aria-label={item.title}
                {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                {...motionProps}
                whileHover={{ y: -4, transition: { duration: 0.25, delay: 0 } }}
              >
                {inner}
              </motion.a>
            ) : (
              <motion.div key={i} className={`${styles.card} ${styles.cardStatic}`} {...motionProps}>
                {inner}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
