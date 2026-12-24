import { page } from '$app/state';
import slugify from 'slugify';
import { differenceInCalendarDays } from 'date-fns';
import { get } from 'svelte/store';
import { codebases, dataOrigins, groups, multiWorlds, resources, talkers } from '$lib/data/talkers.json';
import { getActiveTalkersSnapshot } from '$lib/stores/activeTalkers';
import type { Talker } from '$lib/types';

const RECENTLY_UPDATED_WINDOW_DAYS = 90;

export function getLocationFlagEmoji(location: string): string {
	const locationFlags = {
		"us": "🇺🇸",
		"usa": "🇺🇸",
		"ca": "🇨🇦",
		"canada": "🇨🇦",
		"uk": "🇬🇧",
		"united kingdom": "🇬🇧",
		"nl": "🇳🇱",
		"netherlands": "🇳🇱",
		"au": "🇦🇺",
		"australia": "🇦🇺",
		"pt": "🇵🇹",
		"portugal": "🇵🇹",
		"ch": "🇨🇭",
		"switzerland": "🇨🇭",
		"gu": "🇬🇺",
		"guam": "🇬🇺",
		"it": "🇮🇹",
		"italy": "🇮🇹",
		"scotland": "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
		"ee": "🇪🇪",
		"estonia": "🇪🇪",
		"mx": "🇲🇽",
		"mexico": "🇲🇽",
		"de": "🇩🇪",
		"germany": "🇩🇪",
		"sk": "🇸🇰",
		"slovakia": "🇸🇰"
	}

	if (!locationFlags[location.toLowerCase()]) {
		return '';
	}

	return locationFlags[location.toLowerCase()];
}

export function isRecentlyUpdated(talker: Talker): talker is Talker & { updatedAt: string } {
	if (!talker.updatedAt) {
		return false;
	}

	const updatedAt = new Date(`${talker.updatedAt}T00:00:00`);

	if (Number.isNaN(updatedAt.getTime())) {
		return false;
	}

	const daysSinceUpdate = differenceInCalendarDays(new Date(), updatedAt);

	return daysSinceUpdate >= 0 && daysSinceUpdate <= RECENTLY_UPDATED_WINDOW_DAYS;
}

export function getTalkerDetailsPermalink(talker: Talker): string {
	return new URL(`/details/${getTalkerSlug(talker)}`, page.url.origin).href; 
}

export function getTalkerApiUrl(talker: Talker): string {
	return new URL(`/api/${getTalkerSlug(talker)}`, page.url.origin).href; 
}

/*
 * Get the grammatically-correct article for a noun.
 * This is probably no longer used (was for codebase names) and should
 * either be removed or actually used!
 */
export function getArticleForNoun(noun: string): string {
	const vowelish = 'aeiouy';
	const initial = noun.toLowerCase()[0];

	return vowelish.includes(initial) ? 'an' : 'a';
}

/*
 * Check whether a talker was connectable at the last poll.
 */
export async function isTalkerActive(talker: Talker): Promise<boolean> {
	const activeTalkers = getActiveTalkersSnapshot();

	return (activeTalkers?.talkers ?? []).some((activeTalker) => activeTalker.name === talker.name);
}

/*
 * Returns one of 'active', 'defunct' or 'unknown' for the current status of a talker.
 *
 * "unknown" in this instance means it has either no known hosts or has
 * one or more potential hosts but isn't currently active.
 */
export async function getTalkerStatus(talker: Talker): Promise<string> {
	if ((talker.hosts ?? []).length > 0 && (talker.hosts ?? []).every((host) => host?.blocked)) {
		return 'defunct';
	}

	return (await isTalkerActive(talker)) ? 'active' : 'unknown';
}

/*
 * Get a hard-coded talker slug or fallback to generate one based on the talker's name.
 * I've changed the logic here a few times so some old paths might no longer work.
 * This is a consolidated version of different slug functions so talkers can have
 * permalinks and matching is more consistent.
 */
export function getTalkerSlug(talker: Pick<Talker, 'name' | 'slug'>): string {
	/*
	 * To prevent duplicates, a talker can have a hard-coded slug, like "atlantis", and "_atlantis".
	 * I'm using underscore prefixes as a convention for now.
	 */
	if (talker?.slug) {
		return talker.slug;
	}

	/*
	 * I'm replacing /^A / before the slugify because one of the talkers is called A-Team
   * and it would break compared to "A team..."
	 */
	return slugify(talker.name.replace(/^A /, ''), { lower: true })
		.replace(/^the-/, '')
		.replaceAll(/[^a-z0-9-]/g, '');
}

export function sortTalkersByName(items: Talker[]): Talker[] {
	/*
	 * Need to exclude _ here because duplicate talkers use, e.g. "_atlantis" as a name.
	 * @see getTalkerSlug(..) for more on that.
	 *
	 * I'm sorting by slug because that takes care of the normalisation for me, even though
	 * this function is called "...byName".
	 */
	return items.sort((a, b) =>
		getTalkerSlug(a).replace('_', '').localeCompare(getTalkerSlug(b).replace('_', ''))
	);
}

export function findTalkerBySlug(slug: string): Talker | undefined {
	const needle = slug.trim().toLowerCase();

	if (!needle) {
		return undefined;
	}

	const allTalkers = talkers as any[];

	// Prefer an explicit slug field or canonical derived slug.
	const bySlug = allTalkers.find((talker) => getTalkerSlug(talker) === needle);

	if (bySlug) {
		return bySlug as Talker;
	}

	// Fallback to searching by exact name.
	const byName = allTalkers.find((talker) => (talker?.name ?? '').trim().toLowerCase() === needle);

	if (byName) {
		return byName as Talker;
	}

	return undefined;
}

export function getTalker(params: { slug?: string; name?: string }): any {
	if (params.slug) {
		return findTalkerBySlug(params.slug);
	}

	if (params.name) {
		return findTalkerBySlug(params.name);
	}

	return undefined;
}

/*
 * Get a filtered list of talkers.
 */
export function getTalkers(params: any = {}): any[] {
	const order: string = (params.order ?? 'asc').toLowerCase();
	let results: any[] = [...(talkers as any[])];

	results = results.map((talker, index) => {
		return { ...talker, id: index };
	});

	if (params.codebase) {
		results = results.filter((talker: any) => talker.codebase === params.codebase);
	}

	if (params.dataOrigin) {
		results = results
			.filter((talker: any) => talker.dataOrigins)
			.filter((talker: any) => talker.dataOrigins.some((x: any) => x.dataOrigin === params.dataOrigin));
	}

	if (params.group) {
		results = results.filter(
			(talker: any) => (talker?.group ?? '').toLowerCase() === String(params.group).toLowerCase()
		);
	}

	if (params.multiWorld) {
		results = results.filter(
			(talker: any) =>
				(talker?.multiWorld ?? '').toLowerCase() === String(params.multiWorld).toLowerCase()
		);
	}

	if (params.host) {
		results = results
			.filter((talker: any) => talker.hosts)
			.filter((talker: any) =>
				talker.hosts.some((x: any) => x.hostname === params.host.hostname && x.port === params.host.port)
			);
	}

	if (params.spod) {
		const spodName = String(params.spod).toLowerCase();

		results = results.filter((talker: any) => {
			const admins = (talker?.admins ?? []).map((x: string) => x.toLowerCase());
			const coders = (talker?.coders ?? []).map((x: string) => x.toLowerCase());

			return [...coders, ...admins].includes(spodName);
		});
	}

	if (params.updated) {
		results = results.filter((talker: any) => {
			return isRecentlyUpdated(talker);
		})

		results.sort((a: any, b: any): number => {
			const aDate: Date = new Date(a?.updatedAt ?? "1970-01-01");
			const bDate: Date = new Date(b?.updatedAt ?? "1970-01-01");

			if (aDate == bDate) {
				return 0;
			}

			return aDate > bDate ? 0 : 1;
		});
	}
	else {
		results.sort((a: any, b: any): number => {
			const aSlug: string = getTalkerSlug(a).replace('_', '');
			const bSlug: string = getTalkerSlug(b).replace('_', '');

			return aSlug.localeCompare(bSlug);
		});
	}

	if (order === 'desc') {
		results.reverse();
	}

	return results;
}

export function getCodebase(shortName: string): any {
	return (codebases as any[]).find((x) => x.shortName === shortName);
}

export function getCodebases(): any[] {
	return [...(codebases as any[])].sort((a: any, b: any) => a.shortName.localeCompare(b.shortName));
}

export function getDataOrigin(shortName: string): any {
	return (dataOrigins as any[]).find((x) => x.shortName === shortName);
}

export function getDataOrigins(): any[] {
	return [...(dataOrigins as any[])];
}

export function getGroup(shortName: string): any {
	return (groups as any[]).find((x) => x.shortName === shortName);
}

export function getGroups(): any[] {
	return [...(groups as any[])].sort((a: any, b: any) => a.shortName.localeCompare(b.shortName));
}

export function getMultiWorld(shortName: string): any {
	return (multiWorlds as any[]).find((x) => x.shortName === shortName);
}

export function getMultiWorlds(): any[] {
	return [...(multiWorlds as any[])].sort((a: any, b: any) => a.shortName.localeCompare(b.shortName));
}

export function getResources(): any[] {
	return resources as any;
}
