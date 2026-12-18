'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/adminApi';
import ListField from '@/components/admin/ListField';
import BlockFieldForm from '@/components/admin/BlockFieldForm';
import {
    DEFAULT_FOOTER, COLUMN_ITEM_SCHEMA, LEGAL_LINK_ITEM_SCHEMA, SOCIAL_LINK_ITEM_SCHEMA,
    APPEARANCE_SCHEMA, BRAND_SCHEMA, PRODUCTS_COLUMN_SCHEMA, CONTACT_SCHEMA, BOTTOM_BAR_SCHEMA,
    mergeFooter, type FooterSettings,
} from '@/lib/footerSchema';

type DesignGroup = 'appearance' | 'brand' | 'productsColumn' | 'contact' | 'bottomBar';
import styles from '../blogs/blogs.module.css';
import pageStyles from './footer.module.css';

export default function FooterSettingsPage() {
    const [form, setForm]       = useState<FooterSettings>(DEFAULT_FOOTER);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving]   = useState(false);
    const [error, setError]     = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        adminApi.get('/footer')
            .then((r) => setForm(mergeFooter(r.data.footer)))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    function setGroup<K extends DesignGroup>(key: K) {
        return (data: Record<string, any>) => setForm((p) => ({ ...p, [key]: data as FooterSettings[K] }));
    }

    async function handleSave() {
        setSaving(true); setError(''); setSuccess('');
        try {
            await adminApi.put('/footer', form);
            setSuccess('Footer saved successfully.');
        } catch {
            setError('Failed to save. Please try again.');
        } finally { setSaving(false); }
    }

    if (loading) return <div className={styles.empty}>Loading…</div>;

    return (
        <div className={styles.formPage}>
            <div className={pageStyles.stickyBar}>
                <h2 className={styles.formTitle}>Footer</h2>
                <div className={pageStyles.stickyActions}>
                    <button className={styles.saveBtn} disabled={saving} onClick={handleSave}>
                        {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                    {error   && <span className={styles.formError}>{error}</span>}
                    {success && <span className={styles.formSuccess}>{success}</span>}
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionTitle}>Appearance</div>
                <span className={styles.formHint}>
                    Upload a background image (e.g. steel coils / warehouse artwork) and choose how much of the
                    background colour sits over it. With no image, the background colour is used on its own.
                </span>
                <div style={{ marginTop: 16 }}>
                    <BlockFieldForm fields={APPEARANCE_SCHEMA} data={form.appearance as unknown as Record<string, any>} onChange={setGroup('appearance')} />
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionTitle}>Logo &amp; Tagline</div>
                <div style={{ marginTop: 4 }}>
                    <BlockFieldForm fields={BRAND_SCHEMA} data={form.brand as unknown as Record<string, any>} onChange={setGroup('brand')} />
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionTitle}>Link Columns</div>
                <span className={styles.formHint}>
                    Each column becomes one link group in the footer (e.g. Solutions, Sonatek, Policy).
                    The Products and Contact columns have their own sections below.
                </span>
                <div style={{ marginTop: 12 }}>
                    <ListField
                        itemSchema={COLUMN_ITEM_SCHEMA}
                        value={form.columns as unknown as Record<string, unknown>[]}
                        onChange={(rows) => setForm((p) => ({ ...p, columns: rows as unknown as FooterSettings['columns'] }))}
                    />
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionTitle}>Products Column</div>
                <span className={styles.formHint}>Lists your live products automatically.</span>
                <div style={{ marginTop: 16 }}>
                    <BlockFieldForm fields={PRODUCTS_COLUMN_SCHEMA} data={form.productsColumn as unknown as Record<string, any>} onChange={setGroup('productsColumn')} />
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionTitle}>Contact Column</div>
                <span className={styles.formHint}>Always shown as the last column, each line with a round icon.</span>
                <div style={{ marginTop: 16 }}>
                    <BlockFieldForm fields={CONTACT_SCHEMA} data={form.contact as unknown as Record<string, any>} onChange={setGroup('contact')} />
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionTitle}>Bottom Bar</div>
                <div style={{ marginTop: 4 }}>
                    <BlockFieldForm fields={BOTTOM_BAR_SCHEMA} data={form.bottomBar as unknown as Record<string, any>} onChange={setGroup('bottomBar')} />
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionTitle}>Legal Links</div>
                <span className={styles.formHint}>Shown in the bottom bar after the copyright, separated by pipes.</span>
                <div style={{ marginTop: 12 }}>
                    <ListField
                        itemSchema={LEGAL_LINK_ITEM_SCHEMA}
                        value={form.legalLinks as unknown as Record<string, unknown>[]}
                        onChange={(rows) => setForm((p) => ({ ...p, legalLinks: rows as unknown as FooterSettings['legalLinks'] }))}
                    />
                </div>
            </div>

            <div className={styles.section}>
                <div className={styles.sectionTitle}>Social Links</div>
                <span className={styles.formHint}>Used under the tagline and in the bottom bar. Leave the URL empty to hide an icon.</span>
                <div style={{ marginTop: 12 }}>
                    <ListField
                        itemSchema={SOCIAL_LINK_ITEM_SCHEMA}
                        value={form.socialLinks as unknown as Record<string, unknown>[]}
                        onChange={(rows) => setForm((p) => ({ ...p, socialLinks: rows as unknown as FooterSettings['socialLinks'] }))}
                    />
                </div>
            </div>
        </div>
    );
}
