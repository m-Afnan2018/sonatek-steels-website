'use client';

import { useEffect, useState } from 'react';
import { BRAND_COLORS } from '@/lib/brandTheme';
import styles from './BrandColorField.module.css';
import formStyles from '@/app/admin/(protected)/blogs/blogs.module.css';

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Brand-colour swatches (Blue / White) plus a hex box for any other colour. */
export default function BrandColorField({ value, onChange, label = 'Colour' }: {
    value: string;
    onChange: (v: string) => void;
    label?: string;
}) {
    const [draft, setDraft] = useState(value ?? '');
    useEffect(() => setDraft(value ?? ''), [value]);
    const current = (value ?? '').toUpperCase();

    return (
        <div className={styles.swatches}>
            {BRAND_COLORS.map((c) => (
                <button
                    key={c.value}
                    type="button"
                    className={`${styles.swatch}${current === c.value ? ` ${styles.swatchActive}` : ''}`}
                    onClick={() => onChange(c.value)}
                >
                    <span className={styles.chip} style={{ background: c.value }} />
                    {c.label}
                </button>
            ))}
            <span className={styles.chip} style={{ background: HEX.test(draft) ? draft : 'transparent' }} aria-hidden="true" />
            <input
                className={`${formStyles.formInput} ${styles.hexInput}`}
                value={draft}
                maxLength={7}
                placeholder="#RRGGBB"
                aria-label={`${label} hex code`}
                onChange={(e) => {
                    const raw = e.target.value.trim();
                    const v = raw === '' || raw.startsWith('#') ? raw : `#${raw}`;
                    setDraft(v);
                    if (HEX.test(v)) onChange(v.toUpperCase());
                }}
            />
        </div>
    );
}
