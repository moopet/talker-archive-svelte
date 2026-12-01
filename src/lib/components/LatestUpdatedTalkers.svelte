<script lang="ts">
  import { format } from "date-fns";
  import { talkers } from "$lib/data/talkers.json";
  import type { LatestUpdatedTalkersProps } from "$lib/types";
  import { getTalkerSlug } from "$lib/utils";

  type LatestTalker = {
    name: string;
    slug?: string;
    updatedAt?: string;
  };

  let { limit = 10 }: LatestUpdatedTalkersProps = $props();

  const allTalkers: LatestTalker[] = talkers;
  const latestTalkers = allTalkers
    .filter(
      (talker): talker is LatestTalker & { updatedAt: string } =>
        Boolean(talker.updatedAt),
    )
    .sort((a, b) => {
      const byDate = b.updatedAt.localeCompare(a.updatedAt);

      return byDate || a.name.localeCompare(b.name);
    })
    .slice(0, limit);

  const formatDate = (date: string): string =>
    format(new Date(`${date}T00:00:00`), "d MMM yyyy");
</script>

<section>
  <h2>Recently updated talkers</h2>

  {#if latestTalkers.length > 0}
    <table>
      <thead>
        <tr>
          <th>Talker</th>
          <th>Updated</th>
        </tr>
      </thead>

      <tbody>
        {#each latestTalkers as talker}
          <tr>
            <td>
              <a href={`/details/${getTalkerSlug(talker)}`}>{talker.name}</a>
            </td>
            <td>
              <time datetime={talker.updatedAt}>{formatDate(talker.updatedAt)}</time>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  {:else}
    <p>No recently updated talkers.</p>
  {/if}
</section>

<style>
  section {
    text-align: left;
    width: 100%;
    max-width: 100%;
  }

  td:last-child {
    white-space: nowrap;
  }
</style>
