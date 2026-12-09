<script lang="ts">
  import { getTalkerDetailsPermalink } from "$lib/database";
  import { getMultiWorld, getTalkers } from "$lib/database";

  let { shortName }: { shortName: string } = $props();
  const multiWorld = getMultiWorld(shortName);

  const talkers = getTalkers({ multiWorld: shortName }).sort((a: any, b: any) =>
    a.name.replace(/^the /i, "").localeCompare(b.name.replace(/^the /i, "")),
  );
</script>

<section>
  {#if multiWorld?.name}
    <h2>{multiWorld.name}</h2>
  {/if}

  {#if multiWorld?.description}
    <p>
      {@html multiWorld.description}

      {#if multiWorld.url}
        (<a href={multiWorld.url}>read more&hellip;</a>)
      {/if}
    </p>
  {:else if multiWorld?.url}
    <p>
      This talker is part of a "multiple-worlds" group. (<a
        href={multiWorld.url}>read more&hellip;</a
      >)
    </p>
  {/if}

  <h3>Talkers in the "{multiWorld?.name}" multi-world group</h3>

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
