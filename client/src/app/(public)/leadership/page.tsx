import LeadershipClient, { type Leader } from './LeadershipClient';
import { leadershipData } from './leadership-data';
import { absoluteMedia, fetchLeaders } from '@/lib/liveData';

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80';

export default async function LeadershipPage() {
    // Fetched on the server so visitors see the admin's leaders immediately;
    // the hardcoded list is only used when none have been added yet.
    const fetched = await fetchLeaders();
    const leaders: Leader[] = fetched
        ? fetched.map((l) => ({ ...l, image: absoluteMedia(l.image) ?? PLACEHOLDER_IMG }))
        : leadershipData.map((l) => ({ ...l, _id: String(l.id) }));

    return <LeadershipClient leaders={leaders} />;
}
