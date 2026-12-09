<script lang="ts">
  import { getTalkerDetailsPermalink } from "$lib/database";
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

{#if talkers.length > 0}
  <section>
    <h2>Other talkers that share the same address (host and port)</h2>

    <p>
      These could simply be different talkers reusing the same ports over time,
      but they are also potentially duplicates, replacements or mistakes in the
      data library.
    </p>

    <table>
      <thead>
        <tr>
          <th>Talker name</th>
          <th>Address</th>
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
            <td
              ><a href={`telnet:${t.matchingHostname}:${t.matchingPort}`}
                >{t.matchingHostname}:{t.matchingPort}</a
              ></td
            >
          </tr>
        {/each}
      </tbody>
    </table>
  </section>
{/if}

<style>
  section {
    text-align: left;
    width: 100%;
    max-width: 100%;
  }
</style>
