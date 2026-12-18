'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/adminApi';
import BrandColorField from '@/components/admin/BrandColorField';
import {
    BRAND_FONTS, DEFAULT_THEME, fontCss,
    type BrandFontKey, type ThemeSettings,
} from '@/lib/brandTheme';
import styles from '../blogs/blogs.module.css';
import t from './theme.module.css';

function ColorField({ label, hint, value, onChange }: {
    label: string; hint: string; value: string; onChange: (v: string) => void;
}) {
    return (
        <div className={styles.formGroup}>
            <label className={styles.formLabel}>{label}</label>
            <BrandColorField label={label} value={value} onChange={onChange} />
            <span className={styles.formHint}>{hint}</span>
        </div>
    );
}

function FontField({ label, hint, value, onChange }: {
    label: string; hint: string; value: BrandFontKey; onChange: (v: BrandFontKey) => void;
}) {
    return (
        <div className={styles.formGroup}>
            <label className={styles.formLabel}>{label}</label>
            <select
                className={styles.formSelect}
                value={value}
                style={{ fontFamily: fontCss(value, value) }}
                onChange={(e) => onChange(e.target.value as BrandFontKey)}
            >
                {BRAND_FONTS.map((f) => (
                    <option key={f.key} value={f.key} style={{ fontFamily: f.css }}>{f.label}</option>
                ))}
            </select>
            <span className={styles.formHint}>{hint}</span>
        </div>
    );
}

export default function ThemeSettingsPage() {
    const [form, setForm]       = useState<ThemeSettings>(DEFAULT_THEME);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving]   = useState(false);
    const [error, setError]     = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        adminApi.get('/theme')
            .then((r) => { if (r.data.theme) setForm({ ...DEFAULT_THEME, ...r.data.theme }); })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    function set<K extends keyof ThemeSettings>(key: K, value: ThemeSettings[K]) {
        setForm((f) => ({ ...f, [key]: value }));
        setSuccess('');
    }

    async function handleSave() {
        setSaving(true); setError(''); setSuccess('');
        try {
            const { brandColor, textColor, headingFont, bodyFont } = form;
            await adminApi.put('/theme', { brandColor, textColor, headingFont, bodyFont });
            setSuccess('Theme saved. Refresh the website to see it.');
        } catch (err: any) {
            setError(err?.response?.data?.message || 'Failed to save. Please try again.');
        } finally { setSaving(false); }
    }

    if (loading) return <div className={styles.empty}>Loading…</div>;

    return (
        <div className={styles.formPage}>
            <div className={t.stickyBar}>
                <h2 className={styles.formTitle}>Theme</h2>
                <div className={t.stickyActions}>
                    <button type="button" className={t.resetBtn} onClick={() => { setForm(DEFAULT_THEME); setSuccess(''); }}>
                        Reset to defaults
                    </button>
                    <button className={styles.saveBtn} disabled={saving} onClick={handleSave}>
                        {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                    {error   && <span className={styles.formError}>{error}</span>}
                    {success && <span className={styles.formSuccess}>{success}</span>}
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionTitle}>Colours</div>
                <div className={t.grid}>
                    <ColorField
                        label="Brand colour"
                        hint="Buttons, accents and brand-blue sections across the site."
                        value={form.brandColor}
                        onChange={(v) => set('brandColor', v)}
                    />
                    <ColorField
                        label="Text colour"
                        hint="Default text colour of the website."
                        value={form.textColor}
                        onChange={(v) => set('textColor', v)}
                    />
                </div>
            </div>

            <div className={styles.section} style={{ marginTop: 20 }}>
                <div className={styles.sectionTitle}>Fonts</div>
                <div className={t.grid}>
                    <FontField
                        label="Headings"
                        hint="Page titles and section headings."
                        value={form.headingFont}
                        onChange={(v) => set('headingFont', v)}
                    />
                    <FontField
                        label="Paragraphs"
                        hint="Body text and descriptions."
                        value={form.bodyFont}
                        onChange={(v) => set('bodyFont', v)}
                    />
                </div>
            </div>

            <div className={styles.section} style={{ marginTop: 20 }}>
                <div className={styles.sectionTitle}>Preview</div>
                <div className={t.preview} style={{ background: '#060c1a', color: form.textColor }}>
                    <div className={t.previewHeading} style={{ fontFamily: fontCss(form.headingFont, 'pilat-wide') }}>
                        Your Partner in Flat Steel
                    </div>
                    <div className={t.previewText} style={{ fontFamily: fontCss(form.bodyFont, 'pilat-narrow') }}>
                        Established in 2014, Sonatek Steels Pvt. Ltd. are the leading distributors of flat steel
                        products in Northern India.
                    </div>
                    <span
                        className={t.previewBtn}
                        style={{ background: form.brandColor, color: '#FFFFFF', fontFamily: fontCss(form.bodyFont, 'pilat-narrow') }}
                    >
                        Explore Our Products
                    </span>
                </div>
            </div>
        </div>
    );
}
