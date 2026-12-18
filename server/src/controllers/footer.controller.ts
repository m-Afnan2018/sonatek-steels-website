import { Request, Response } from 'express';
import Footer from '../models/Footer';

const DESIGN_KEYS = ['appearance', 'brand', 'productsColumn', 'contact', 'bottomBar'] as const;

function contactTypeFor(href: string): string {
    if (href.startsWith('tel:')) return 'phone';
    if (href.startsWith('mailto:')) return 'email';
    if (/maps|goo\.gl/i.test(href)) return 'address';
    return 'link';
}

// Footers saved before the Contact column existed kept the phone numbers,
// email and address as a plain "Support" link column. Turn that column into
// the new Contact column once, so the details aren't shown twice.
async function migrateSupportColumn(doc: any) {
    if (doc.contact) return doc;
    const columns: any[] = Array.isArray(doc.columns) ? doc.columns : [];
    const idx = columns.findIndex((c) => String(c?.heading ?? '').trim().toLowerCase() === 'support');
    if (idx === -1) return doc;
    const links: any[] = Array.isArray(columns[idx].links) ? columns[idx].links : [];
    doc.contact = {
        items: links.map((l) => ({
            type: contactTypeFor(String(l?.href ?? '')),
            label: String(l?.label ?? ''),
            href: String(l?.href ?? ''),
        })),
    };
    doc.columns = columns.filter((_, i) => i !== idx);
    doc.markModified('columns');
    doc.markModified('contact');
    await doc.save();
    return doc;
}

export async function getFooter(_req: Request, res: Response) {
    try {
        let doc = await Footer.findOne();
        if (!doc) doc = await Footer.create({});
        doc = await migrateSupportColumn(doc);
        res.json({ footer: doc });
    } catch {
        res.status(500).json({ message: 'Server error' });
    }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
    return !!v && typeof v === 'object' && !Array.isArray(v);
}

export async function updateFooter(req: Request, res: Response) {
    try {
        const { columns, legalLinks, socialLinks } = req.body;
        const update: Record<string, unknown> = { columns, legalLinks, socialLinks };
        for (const key of DESIGN_KEYS) {
            if (isPlainObject(req.body?.[key])) update[key] = req.body[key];
        }
        const doc = await Footer.findOneAndUpdate(
            {},
            update,
            { new: true, upsert: true, runValidators: true },
        );
        res.json({ footer: doc });
    } catch {
        res.status(500).json({ message: 'Server error' });
    }
}
