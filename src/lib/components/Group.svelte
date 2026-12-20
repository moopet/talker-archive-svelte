<script lang="ts">
  import { getGroup, getTalkers } from "$lib/database";
  import Carousel from "$lib/components/Carousel.svelte";

  let { talker, shortName }: { talker: any; shortName: string } = $props();
  const nullGroup: any = { shortName };

  const group = getGroup(shortName) ?? nullGroup;

  const talkers = getTalkers({ group: shortName })
    .filter((t: any) => t.name !== talker.name)
    .sort((a: any, b: any) =>
      a.name.replace(/^the /i, "").localeCompare(b.name.replace(/^the /i, "")),
    );
</script>

<Carousel title="Related talkers" {talkers}>
  <p>
    This could be because they're the same talker re-written or renamed, because
    they're run by the same staff, or for literally any other reason. {group.url
      ? `(<a href={group.url}>read more&hellip;</a>)`
      : ""}
  </p>
</Carousel>
