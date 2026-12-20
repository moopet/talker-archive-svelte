<script lang="ts">
  import { getMultiWorld, getTalkers } from "$lib/database";
  import Carousel from "$lib/components/Carousel.svelte";

  let { shortName }: { shortName: string } = $props();
  const multiWorld = getMultiWorld(shortName);

  const talkers = getTalkers({ multiWorld: shortName }).sort((a: any, b: any) =>
    a.name.replace(/^the /i, "").localeCompare(b.name.replace(/^the /i, "")),
  );
</script>

{#if talkers.length}
  <Carousel title={multiWorld.name} {talkers}>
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
  </Carousel>
{/if}
