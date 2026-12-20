<script lang="ts">
  import Carousel from "$lib/components/Carousel.svelte";
  import { getTalkers } from "$lib/database";

  let { talker } = $props();

  const getDuplicateTalkers = (hosts: Array<any>): Array<any> => {
    const duplicateTalkers: Array<any> = [];

    hosts.forEach((item) => {
      getTalkers({ host: { hostname: item.hostname, port: item.port } })
        .filter((t: any) => t.name !== talker.name)
        .filter((t: any) => !t.group || t.group !== talker.group)
        .map((t: any) => ({
          ...t,
          matchingHostname: item.hostname,
          matchingPort: item.port,
        }))
        .forEach((t: any) => duplicateTalkers.push(t));
    });

    return duplicateTalkers.sort((a: any, b: any) =>
      a.name.replace(/^the /i, "").localeCompare(b.name.replace(/^the /i, "")),
    );
  };

  const talkers = getDuplicateTalkers(talker?.hosts ?? []);
</script>

{#if talkers.length}
  <Carousel
    title={"Other talkers that share the same address (host and port)"}
    {talkers}
  >
    <p>
      These could simply be different talkers reusing the same ports over time,
      but they are also potentially duplicates, replacements or mistakes in the
      data library.
    </p>
  </Carousel>
{/if}
