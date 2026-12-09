import { json, error } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { findTalkerBySlug, getTalkerSlug } from '$lib/database';
import type { Talker } from '$lib/types';

type ActiveHostResult = {
	name: string;
	hostname: string;
	port: number;
	isConnectable: boolean;
	error?: string;
	codebase?: string;
	detailsUpdated?: string;
	description?: string;
};

type StatusPayload = {
	dateChecked?: string;
	talkers: ActiveHostResult[];
};

async function loadStatus(fetchFn: typeof fetch): Promise<StatusPayload | null> {
	const statusUrl = env.STATUS_JSON_URL;

	if (statusUrl) {
		const res = await fetchFn(statusUrl);
		if (!res.ok) {
			throw error(502, `Status source unavailable (${res.status})`);
		}
		return (await res.json()) as StatusPayload;
	}

	// Local fallback for development / environments without the remote status service.
	try {
		const filePath = join(process.cwd(), 'static', 'status.json');
		const raw = await readFile(filePath, 'utf8');
		return JSON.parse(raw) as StatusPayload;
	} catch {
		return null;
	}
}

function normalize(value: string): string {
	return value.trim().toLowerCase();
}

export async function GET({ params, fetch }) {
	const slug = params.slug?.trim().toLowerCase();
	if (!slug) {
		throw error(400, 'Missing talker slug');
	}

	const talker = findTalkerBySlug(slug) as Talker | undefined;
	if (!talker) {
		throw error(404, 'Talker not found');
	}

	const status = await loadStatus(fetch).catch((err) => {
		// Re-throw SvelteKit errors; swallow other status-source failures so metadata is still useful.
		if (err && typeof err === 'object' && 'status' in err) throw err;
		return null;
	});

	const activeMatches = (status?.talkers ?? []).filter(
		(result) => normalize(result.name) === normalize(talker.name)
	);

	const activeHosts = activeMatches.map((result) => ({
		hostname: result.hostname,
		port: result.port,
		isConnectable: result.isConnectable,
		...(result.error ? { error: result.error } : {}),
		...(result.detailsUpdated ? { detailsUpdated: result.detailsUpdated } : {})
	}));

	const isConnectable = activeMatches.some((result) => result.isConnectable);
	const isDefunct =
		(talker.hosts ?? []).length > 0 && (talker.hosts ?? []).every((host) => host?.blocked);

	return json(
		{
			...talker,
			slug: getTalkerSlug(talker),
			status: isDefunct ? 'defunct' : isConnectable ? 'active' : 'unknown',
			isConnectable,
			activeHosts,
			live: {
				dateChecked: status?.dateChecked ?? null,
				matchCount: activeMatches.length
			}
		},
		{
			headers: {
				'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=600'
			}
		}
	);
}
