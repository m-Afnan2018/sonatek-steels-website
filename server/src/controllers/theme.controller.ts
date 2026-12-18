import { Request, Response } from 'express';
import Theme from '../models/Theme';

export async function getTheme(_req: Request, res: Response) {
    try {
        let doc = await Theme.findOne();
        if (!doc) doc = await Theme.create({});
        res.json({ theme: doc });
    } catch {
        res.status(500).json({ message: 'Server error' });
    }
}

export async function updateTheme(req: Request, res: Response) {
    try {
        const update: Record<string, unknown> = {};
        for (const key of ['brandColor', 'textColor', 'headingFont', 'bodyFont'] as const) {
            if (req.body?.[key] !== undefined) update[key] = req.body[key];
        }
        const doc = await Theme.findOneAndUpdate(
            {},
            update,
            { new: true, upsert: true, runValidators: true },
        );
        res.json({ theme: doc });
    } catch (err: any) {
        if (err?.name === 'ValidationError') {
            res.status(400).json({ message: 'Colours must be hex like #061954, and fonts must be Pilat Wide or Pilat Narrow.' });
            return;
        }
        res.status(500).json({ message: 'Server error' });
    }
}
