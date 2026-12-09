<script lang="ts">
  import { getTalkerDetailsPermalink } from "$lib/database";
  import { getGroup, getTalkers } from "$lib/database";

  let { talker, shortName }: { talker: any; shortName: string } = $props();
  const nullGroup: any = { shortName };

  const group = getGroup(shortName) ?? nullGroup;

  const talkers = getTalkers({ group: shortName })
    .filter((t: any) => t.name !== talker.name)
    .sort((a: any, b: any) =>
      a.name.replace(/^the /i, "").localeCompare(b.name.replace(/^the /i, "")),
    );
</script>

<section>
  <h2>Related talkers</h2>

  {#if group.description}
    <p>
      {@html group.description}

      {#if group.url}
        (<a href={group.url}>read more&hellip;</a>)
      {/if}
    </p>
  {:else}
    <p>
      This could be because they're the same talker re-written or renamed,
      because they're run by the same staff, or for literally any other reason.

      {#if group.url}
        (<a href={group.url}>read more&hellip;</a>)
      {/if}
    </p>
  {/if}

  <table>
    <thead>
      <tr>
        <th>Talker name</th>
      </tr>
    </thead>

    <tbody>
      {#each talkers as t}
        <tr>
          <td
            ><a data-sveltekit-reload href={getTalkerDetailsPermalink(t)}
              >{t.name}</a
            ></td
          >
        </tr>
      {/each}
    </tbody>
  </table>
</section>

<style>
  section {
    text-align: left;
    width: 100%;
    max-width: 100%;
  }
</style>
