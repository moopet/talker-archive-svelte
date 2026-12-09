import { error, json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { getTalkerSlug } from '$lib/database';
import type { ActiveTalkerList } from '$lib/types';

export async function GET({ fetch }) {
	const statusUrl = env.STATUS_JSON_URL;

	if (statusUrl) {
		const res = await fetch(statusUrl);

		if (!res.ok) {
			throw error(502, `Status source unavailable (${res.status})`);
		}

		const activeTalkerList = await res.json() as ActiveTalkerList;

		activeTalkerList.talkers = activeTalkerList.talkers.map((talker) => {
			const slug = getTalkerSlug(talker);

			return {
		  	...talker,
		  	apiPath: `/api/${slug}`,
		  	detailsPath: `/details/${slug}`
		  }
		});

		return json(activeTalkerList);
	}

	try {
		const filePath = join(process.cwd(), 'static', 'status.json');
		const raw = await readFile(filePath, 'utf8');
		return json(JSON.parse(raw) as ActiveTalkerList);
	} catch {
		throw error(500, 'Active talkers status unavailable');
	}
}
