'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/adminApi';
import MediaPicker from '@/components/admin/MediaPicker/MediaPicker';
import RichTextEditor from '@/components/admin/RichTextEditor/RichTextEditor';
import styles from './blogs.module.css';

interface Tag { _id: string; label: string; slug: string; }

export interface BlogData {
    _id?: string;
    title: string; slug: string; excerpt: string; content: string;
    author: string; readTime: number;
    isFeatured: boolean; isPublished: boolean;
    coverImage?: string; tags: string[];
    publishedAt?: string;
}

type PublishMode = 'draft' | 'now' | 'schedule';

// <input type="datetime-local"> works in the browser's local time without a
// timezone suffix; these convert to/from the ISO strings the API stores.
function toLocalInput(iso?: string) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function formatWhen(local: string) {
    return new Date(local).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
}

function slugify(s: string) {
    return s.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
}
// Keystroke-safe variant for the Slug field's own input: normalizes case and
// disallowed characters without trimming or collapsing hyphens, so a
// trailing "-" or space mid-typing isn't erased before the user can
// continue composing a multi-word slug. Full slugify() runs on blur/submit.
function slugifyLive(s: string) {
    return s.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-');
}

export default function BlogForm({ initial }: { initial?: Partial<BlogData> }) {
    const router = useRouter();
    const isEdit = !!initial?._id;

    const [form, setForm] = useState<BlogData>({
        title:       initial?.title       ?? '',
        slug:        initial?.slug        ?? '',
        excerpt:     initial?.excerpt     ?? '',
        content:     initial?.content     ?? '',
        author:      initial?.author      ?? '',
        readTime:    initial?.readTime    ?? 3,
        isFeatured:  initial?.isFeatured  ?? false,
        isPublished: initial?.isPublished ?? false,
        coverImage:  initial?.coverImage,
        tags:        initial?.tags        ?? [],
    });

    // Lazy initializers: computed once on mount, not on every render.
    const [mode, setMode] = useState<PublishMode>(() => {
        if (!initial?.isPublished) return 'draft';
        return initial.publishedAt && new Date(initial.publishedAt).getTime() > Date.now() ? 'schedule' : 'now';
    });
    const [scheduleAt, setScheduleAt] = useState(() => (mode === 'schedule' ? toLocalInput(initial?.publishedAt) : ''));
    const [minSchedule] = useState(() => toLocalInput(new Date().toISOString()));

    // Tracks whether the user has manually edited the Slug field directly —
    // until then, it auto-derives from the Title field on every keystroke.
    // (Using `!!form.slug` instead would freeze auto-generation after the
    // first typed character, since slug becomes non-empty immediately.)
    const [slugTouched, setSlugTouched] = useState(isEdit || !!initial?.slug);
    const [allTags, setAllTags] = useState<Tag[]>([]);
    const [saving, setSaving]   = useState(false);
    const [error, setError]     = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        adminApi.get('/tags').then((r) => setAllTags(r.data.tags ?? [])).catch(() => {});
    }, []);

    function toggleTag(id: string) {
        setForm((p) => ({
            ...p,
            tags: p.tags.includes(id) ? p.tags.filter((t) => t !== id) : [...p.tags, id],
        }));
    }

    async function handleSubmit() {
        if (!form.title.trim()) { setError('Title is required.'); return; }
        if (!form.slug.trim())  { setError('Slug is required.');  return; }
        const slug = slugify(form.slug);
        if (mode === 'schedule') {
            if (!scheduleAt) { setError('Pick a date and time to schedule this post.'); return; }
            if (new Date(scheduleAt).getTime() <= Date.now()) {
                setError('Scheduled time must be in the future. Choose "Publish now" to publish immediately.');
                return;
            }
        }
        setSaving(true); setError(''); setSuccess('');
        try {
            const fd = new FormData();
            fd.append('title',       form.title);
            fd.append('slug',        slug);
            fd.append('excerpt',     form.excerpt);
            fd.append('content',     form.content);
            fd.append('author',      form.author);
            fd.append('readTime',    String(form.readTime));
            fd.append('isFeatured',  String(form.isFeatured));
            fd.append('isPublished', String(mode !== 'draft'));
            if (mode === 'schedule') fd.append('publishedAt', new Date(scheduleAt).toISOString());
            fd.append('tags',        JSON.stringify(form.tags));
            if (form.coverImage !== undefined) fd.append('coverImage', form.coverImage);

            const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
            if (isEdit) {
                await adminApi.put(`/blogs/${initial!._id}`, fd, cfg);
                setSuccess(mode === 'schedule' ? `Post scheduled for ${formatWhen(scheduleAt)}.` : 'Post updated successfully.');
            } else {
                await adminApi.post('/blogs', fd, cfg);
                setSuccess(mode === 'schedule' ? `Post scheduled for ${formatWhen(scheduleAt)}. Redirecting…` : 'Post created. Redirecting…');
                setTimeout(() => router.push('/admin/blogs'), 1200);
            }
        } catch (e: unknown) {
            const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
            setError(msg || 'Something went wrong. Please try again.');
        } finally { setSaving(false); }
    }

    return (
        <div className={styles.formPage}>
            <div className={styles.formHeader}>
                <Link href="/admin/blogs" className={styles.backLink}>← Blogs</Link>
                <h2 className={styles.formTitle}>{isEdit ? 'Edit Post' : 'New Post'}</h2>
            </div>

            {/* Basic info */}
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Basic Information</div>
                <div className={styles.grid2}>
                    <div className={`${styles.formGroup} ${styles.fullSpan}`}>
                        <label className={styles.formLabel}>Title *</label>
                        <input className={styles.formInput} value={form.title}
                            onChange={(e) => {
                                const title = e.target.value;
                                setForm((p) => ({ ...p, title, slug: slugTouched ? p.slug : slugify(title) }));
                            }}
                            placeholder="e.g. Basics of Steel Grades" />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Slug *</label>
                        <input className={styles.formInput} value={form.slug}
                            onChange={(e) => {
                                setSlugTouched(true);
                                const val = e.target.value;
                                setForm((p) => ({ ...p, slug: slugifyLive(val) }));
                            }}
                            onBlur={() => setForm((p) => ({ ...p, slug: slugify(p.slug) }))}
                            placeholder="auto-generated" />
                        <span className={styles.formHint}>URL: /blogs/{form.slug || '…'}</span>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Author</label>
                        <input className={styles.formInput} value={form.author}
                            onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))}
                            placeholder="e.g. Sonatek Editorial" />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.formLabel}>Read Time (min)</label>
                        <input className={styles.formInput} type="number" min={1} max={60} value={form.readTime}
                            onChange={(e) => setForm((p) => ({ ...p, readTime: Number(e.target.value) }))} />
                        <span className={styles.formHint}>The editor counts words automatically — update this if needed.</span>
                    </div>
                    <div className={`${styles.formGroup} ${styles.fullSpan}`}>
                        <label className={styles.formLabel}>Excerpt</label>
                        <textarea className={styles.formTextarea} value={form.excerpt}
                            onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                            placeholder="Short summary shown on the blog listing page" />
                    </div>
                </div>
            </div>

            {/* Rich text editor */}
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Content</div>
                <RichTextEditor
                    value={form.content}
                    onChange={(html) => setForm((p) => ({ ...p, content: html }))}
                    placeholder="Start writing your blog post here…"
                />
            </div>

            {/* Cover image */}
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Cover Image</div>
                <MediaPicker
                    accept="image"
                    value={form.coverImage}
                    onChange={(url) => setForm((p) => ({ ...p, coverImage: url || undefined }))}
                />
            </div>

            {/* Tags */}
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Tags / Categories</div>
                {allTags.length === 0
                    ? <p className={styles.noTags}>No tags yet. <Link href="/admin/tags" className={styles.emptyLink}>Create tags →</Link></p>
                    : (
                        <div className={styles.tagGrid}>
                            {allTags.map((tag) => {
                                const checked = form.tags.includes(tag._id);
                                return (
                                    <label key={tag._id} className={`${styles.tagCheckbox}${checked ? ` ${styles.checked}` : ''}`}>
                                        <input type="checkbox" checked={checked} onChange={() => toggleTag(tag._id)} />
                                        {tag.label}
                                    </label>
                                );
                            })}
                        </div>
                    )
                }
            </div>

            {/* Visibility & scheduling */}
            <div className={styles.section}>
                <div className={styles.sectionTitle}>Visibility</div>
                <div className={styles.publishModes} role="radiogroup" aria-label="Publishing">
                    {([
                        ['draft',    'Draft',       'Hidden from the public'],
                        ['now',      'Publish now', 'Visible on the website immediately'],
                        ['schedule', 'Schedule',    'Goes live automatically at a set time'],
                    ] as const).map(([value, label, hint]) => (
                        <label key={value} className={`${styles.publishMode}${mode === value ? ` ${styles.publishModeActive}` : ''}`}>
                            <input type="radio" name="publishMode" value={value} checked={mode === value}
                                onChange={() => setMode(value)} />
                            <span className={styles.publishModeLabel}>{label}</span>
                            <span className={styles.publishModeHint}>{hint}</span>
                        </label>
                    ))}
                </div>

                {mode === 'schedule' && (
                    <div className={styles.formGroup} style={{ marginTop: 16, maxWidth: 320 }}>
                        <label className={styles.formLabel} htmlFor="scheduleAt">Publish on</label>
                        <input id="scheduleAt" type="datetime-local" className={styles.formInput}
                            value={scheduleAt} min={minSchedule}
                            onChange={(e) => setScheduleAt(e.target.value)} />
                        <span className={styles.formHint}>
                            {scheduleAt ? `Goes live ${formatWhen(scheduleAt)} (your local time).` : 'Your local time.'}
                        </span>
                    </div>
                )}

                <div className={styles.toggleRow} style={{ marginTop: 16 }}>
                    <input type="checkbox" id="isFeatured" checked={form.isFeatured}
                        onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))} />
                    <label htmlFor="isFeatured" className={styles.toggleLabel}>
                        {form.isFeatured ? 'Featured — shown in hero slot' : 'Not featured'}
                    </label>
                </div>
            </div>

            <div className={styles.formFooter}>
                <button className={styles.saveBtn} disabled={saving} onClick={handleSubmit}>
                    {saving ? 'Saving…'
                        : mode === 'schedule' ? (isEdit ? 'Update Schedule' : 'Schedule Post')
                        : isEdit ? 'Update Post' : 'Create Post'}
                </button>
                <Link href="/admin/blogs" className={styles.cancelLink}>Cancel</Link>
                {error   && <span className={styles.formError}>{error}</span>}
                {success && <span className={styles.formSuccess}>{success}</span>}
            </div>
        </div>
    );
}
