'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import styles from './Navbar.module.css';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Logo from '@/assets/images/logo.png';
import { DEFAULT_NAVBAR, type NavbarSettings } from '@/lib/navbarSchema';


// SVG Icons
const MapPinIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const PhoneIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
  </svg>
);

const MenuIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="3" y1="12" x2="21" y2="12"></line>
    <line x1="3" y1="6" x2="21" y2="6"></line>
    <line x1="3" y1="18" x2="21" y2="18"></line>
  </svg>
);

const CloseIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
);

const ArrowRightIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="5" y1="12" x2="19" y2="12"></line>
    <polyline points="12 5 19 12 12 19"></polyline>
  </svg>
);

const ChevronDownIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

const FALLBACK_PRODUCTS = [
  { label: 'Cold Rolled (CR) Coils', href: '/products/cr-coils' },
  { label: 'CR Sheets', href: '/products/cr-sheets' },
  { label: 'Hot Rolled (HR) Coils', href: '/products/hr-coils' },
  { label: 'HR Sheets/Plates', href: '/products/hr-sheets' },
  { label: 'Chequered Plates', href: '/products/chequered-plates' },
];

interface NavbarProps {
  /** Admin navbar settings, fetched server-side in the public layout. */
  initialSettings?: NavbarSettings | null;
  /** Live product links for the FLAT STEEL PRODUCTS mega-menu column. */
  initialProducts?: { label: string; href: string }[] | null;
}

export default function Navbar({ initialSettings, initialProducts }: NavbarProps = {}) {
  const pathname = usePathname();
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMobileMenu, setActiveMobileMenu] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const navProducts = initialProducts?.length ? initialProducts : FALLBACK_PRODUCTS;
  const settings: NavbarSettings = initialSettings ?? DEFAULT_NAVBAR;
  const [hoveredLink, setHoveredLink] = useState<{ label: string; href: string; previewImg?: string; previewCta?: string } | null>(null);
  const [isPhoneMenuOpen, setIsPhoneMenuOpen] = useState(false);
  // At the very top the navbar sits flush and transparent over the hero;
  // once the page scrolls it floats as a rounded "pill".
  const [isScrolled, setIsScrolled] = useState(false);
  const phoneWrapperRef = useRef<HTMLDivElement>(null);

  const getNavData = () => {
    return settings.navItems.map(item => {
      if (item.hasMegaMenu && item.sections) {
        return {
          ...item,
          sections: item.sections.map(section => {
            if (section.title === 'FLAT STEEL PRODUCTS') {
              return {
                ...section,
                links: navProducts,
              };
            }
            return section;
          }),
        };
      }
      return item;
    });
  };

  const navData = getNavData();

  const isActive = (item: any) => {
    // Direct match for the item itself
    if (item.href !== '#' && pathname === item.href) return true;

    // Match for sub-links in mega menu
    if (item.sections) {
      return item.sections.some((section: any) =>
        section.links.some((link: any) => {
          if (pathname !== link.href) return false;
          const isPrimaryTopLevelMatch = navData.some(navItem =>
            navItem !== item && navItem.href === pathname
          );

          return !isPrimaryTopLevelMatch;
        })
      );
    }
    return false;
  };

  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const onScroll = () => {
      const scrolled = window.scrollY > 24;
      setIsScrolled(scrolled);
      // Lets other fixed/sticky bars (mega menu, StickyNav) sit under the pill.
      root.toggleAttribute('data-nav-scrolled', scrolled);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      root.removeAttribute('data-nav-scrolled');
    };
  }, []);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 1024);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close mega menu when mobile menu is closed
  useEffect(() => {
    if (!isMobileMenuOpen) {
      setActiveMobileMenu(null);
    }
  }, [isMobileMenuOpen]);

  // Reset the hover preview whenever the open mega menu changes
  useEffect(() => {
    setHoveredLink(null);
  }, [activeMenu]);

  const FeaturedCard = ({ feature }: { feature: { img?: string; title: string; cta?: string; href: string } }) => (
    <div className={styles.featuredCard}>
      <img src={feature.img} alt={feature.title} className={styles.featuredImg} />
      <div className={styles.featuredContent}>
        <h4>{feature.title}</h4>
        <a href={feature.href} className={styles.caseStudyLink}>
          {feature.cta || 'Learn More'} <ArrowRightIcon />
        </a>
      </div>
    </div>
  );

  const MegaMenuContent = ({ item }: { item: any }) => {
    if (!item || !item.sections) return null;

    const columnCount = isMobile
      ? Math.min(item.sections.length, 2)
      : item.sections.length;

    const hasDefaultFeatured = item.featured && item.featured.length > 0;
    const showHoverPreview = !isMobile && !!hoveredLink?.previewImg;

    return (
      <div className={styles.megaMenuContainer}>
        <div className={styles.megaMenuLeft}>
          <h2 className={styles.megaMenuTitle}>{item.label}</h2>
          <div
            className={styles.megaMenuColumns}
            style={{ gridTemplateColumns: `repeat(${Math.max(columnCount, 1)}, 1fr)`, overflowX: 'auto' }}
          >
            {item.sections.map((section: any) => (
              <div key={section.title} className={styles.column}>
                <h3>{section.title}</h3>
                <ul>
                  {section.links.map((link: any) => (
                    <li
                      key={link.label}
                      onMouseEnter={() => setHoveredLink(link)}
                      onMouseLeave={() => setHoveredLink(null)}
                    >
                      <a href={link.href}>{link.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        {(hasDefaultFeatured || showHoverPreview) && (
          <div className={styles.megaMenuRight}>
            <AnimatePresence mode="wait">
              {showHoverPreview ? (
                <motion.div
                  key={hoveredLink!.href}
                  className={styles.featuredSlider}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <FeaturedCard
                    feature={{
                      img: hoveredLink!.previewImg,
                      title: hoveredLink!.label,
                      cta: hoveredLink!.previewCta,
                      href: hoveredLink!.href,
                    }}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="default"
                  className={styles.featuredSlider}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  {item.featured.map((feature: any, index: number) => (
                    <FeaturedCard key={index} feature={feature} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    );
  };
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
        setIsMobileMenuOpen(false);
      }
      if (phoneWrapperRef.current && !phoneWrapperRef.current.contains(event.target as Node)) {
        setIsPhoneMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div ref={navRef}>
      <nav
        className={[
          styles.navbar,
          isScrolled ? styles.navbarPill : '',
          !isScrolled && (activeMenu || isMobileMenuOpen) ? styles.navbarSolid : '',
        ].filter(Boolean).join(' ')}
      >
        <div className={styles.navContainer}>
          {/* Logo */}
          <div className={styles.logo}>
            <a href="/">
              <Image src={settings.logoUrl || Logo} alt="Sonatek Steels Logo" width={160} height={40} priority />
            </a>
          </div>



          {/* Desktop Nav Links */}
          <div className={styles.navLinks}>
            {navData.map((item) =>
              item.hasMegaMenu ? (
                <button
                  key={item.label}
                  className={`${styles.navLink} ${activeMenu === item.label || isActive(item) ? styles.active : ''
                    }`}
                  onClick={() =>
                    setActiveMenu(activeMenu === item.label ? null : item.label)
                  }
                >
                  {item.label}
                </button>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className={`${styles.navLink} ${isActive(item) ? styles.active : ''}`}
                >
                  {item.label}
                </a>
              )
            )}
          </div>

          {/* Right Icons */}
          <div className={styles.navIcons}>
            <a
              href={settings.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.iconBtn}
              aria-label="View our location on Google Maps"
            >
              <MapPinIcon />
            </a>
            <div className={styles.phoneWrapper} ref={phoneWrapperRef}>
              <button
                type="button"
                className={styles.iconBtn}
                aria-label="Call us"
                onClick={() => setIsPhoneMenuOpen((v) => !v)}
              >
                <PhoneIcon />
              </button>
              <AnimatePresence>
                {isPhoneMenuOpen && (
                  <motion.div
                    className={styles.phoneDropdown}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                  >
                    {settings.phones.map((c) => (
                      <a key={c.tel} href={`tel:+${c.tel}`} className={styles.phoneDropdownItem}>
                        <span className={styles.phoneRole}>{c.role}</span>
                        <span className={styles.phoneName}>{c.name}</span>
                        <span className={styles.phoneNumber}>{c.phone}</span>
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {/* Mobile menu toggle */}
            <button
              className={styles.mobileToggle}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </nav>

      {/* Desktop Solutions Mega Menu Dropdown */}
      <AnimatePresence>
        {!isMobile && activeMenu && (
          <motion.div
            className={styles.megaMenu}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <MegaMenuContent
              item={navData.find((i) => i.label === activeMenu)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {isMobile && isMobileMenuOpen && (
          <motion.div
            className={styles.mobileNav}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className={styles.mobileNavLinks}>
              {navData.map((item) =>
                item.hasMegaMenu ? (
                  <React.Fragment key={item.label}>
                    <button
                      className={`${styles.mobileNavLink} ${activeMobileMenu === item.label || isActive(item) ? styles.active : ''
                        }`}
                      onClick={() =>
                        setActiveMobileMenu(
                          activeMobileMenu === item.label ? null : item.label
                        )
                      }
                    >
                      {item.label}
                      <ChevronDownIcon
                        className={`${styles.chevron} ${activeMobileMenu === item.label ? styles.rotated : ''
                          }`}
                      />
                    </button>

                    <AnimatePresence>
                      {activeMobileMenu === item.label && (
                        <motion.div
                          className={styles.mobileMegaMenu}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <MegaMenuContent item={item} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    className={`${styles.mobileNavLink} ${isActive(item) ? styles.active : ''}`}
                  >
                    {item.label}
                  </a>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
