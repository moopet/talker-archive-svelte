<script lang="ts">
  import { onMount } from "svelte";
  import { formatDistanceToNow } from "date-fns";
  import {
    getCodebase,
    getCodebases,
    getTalkerDetailsPermalink,
    getTalkerSlug,
    getTalkers,
  } from "$lib/database";
  import { activeTalkersStore } from "$lib/stores/activeTalkers";
  import TalkerCard from "$lib/components/TalkerCard.svelte";
  import Carousel from "$lib/components/Carousel.svelte";
  import Rolodex from "$lib/components/Rolodex.svelte";
  import SectionHeader from "$lib/components/SectionHeader.svelte";

  const DEFAULT_VIEW_MODE = "grid";
  const DEFAULT_SORT_KEY = "name";
  const DEFAULT_SORT_DIRECTION = "asc";
  const DEFAULT_STATUS_FILTER = "open";
  const DEFAULT_SCREENCAP_FILTER = "hide";

  let loading: boolean = $state(true);
  let error: string = $state("");
  let lastCheckedDate: Date | null = $state(null);
  let codebaseFilter: string = $state("");
  let searchFilter: string = $state("");
  let ageFilter: string = $state("");
  let statusFilter: string = $state("open");
  let screencapFilter: string = $state("hide");
  let sortKey: string = $state(DEFAULT_SORT_KEY);
  let sortDirection: string = $state(DEFAULT_SORT_DIRECTION);
  let viewMode: string = $state(DEFAULT_VIEW_MODE);

  let allTalkers: any[] = $state(getTalkers());
  let activeTalkers: any[] = $state([]);

  const loadSettings = (): void => {
    const settings =
      JSON.parse(window.localStorage.getItem("filters") ?? "{}") ?? {};

    codebaseFilter = settings?.codebaseFilter ?? "";
    searchFilter = settings?.searchFilter ?? "";
    ageFilter = settings?.ageFilter ?? "";
    statusFilter = settings?.statusFilter ?? DEFAULT_STATUS_FILTER;
    screencapFilter = settings?.screencapFilter ?? DEFAULT_SCREENCAP_FILTER;
    sortDirection = settings?.sortDirection ?? DEFAULT_SORT_DIRECTION;
    sortKey = settings?.sortKey ?? DEFAULT_SORT_KEY;
    viewMode = settings?.viewMode ?? DEFAULT_VIEW_MODE;
  };

  const saveSettings = (): void => {
    window.localStorage.setItem(
      "filters",
      JSON.stringify({
        codebaseFilter,
        searchFilter,
        ageFilter,
        statusFilter,
        screencapFilter,
        viewMode,
        sortDirection,
        sortKey,
      }),
    );
  };

  let filteredTalkers = $derived(
    allTalkers
      .filter(
        (x) =>
          !searchFilter ||
          x.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          (x.slug ?? "").replace("-", " ").includes(searchFilter.toLowerCase()),
      )
      .filter((x) => !codebaseFilter || x.codebase === codebaseFilter)
      .filter((x) => !ageFilter || x.ageRestriction === ageFilter)
      .filter(
        (x) =>
          !statusFilter ||
          (statusFilter === "closed" && x.isClosed) ||
          (statusFilter === "open" && !x.isClosed) ||
          (statusFilter === "connectable" && x.isConnectable),
      )
      .filter(
        (x) =>
          screencapFilter === "show" || x.screencaps || viewMode === "list",
      ),
  );

  const getSortIndicator = (key: string): string => {
    if (key === sortKey) {
      if (sortDirection == "asc") {
        return "↑";
      }

      if (sortDirection == "desc") {
        return "↓";
      }
    }

    return "⇵";
  };

  const handleSort = (key: string, toggleDirection: boolean = true): void => {
    if (sortKey === key && toggleDirection) {
      sortDirection = sortDirection === "asc" ? "desc" : "asc";
    }

    sortKey = key;

    switch (key) {
      case "name":
        allTalkers.sort((a: any, b: any): number => {
          const aSlug: string = getTalkerSlug(a).replace("_", "");
          const bSlug: string = getTalkerSlug(b).replace("_", "");

          if (sortDirection === "desc") {
            return bSlug.localeCompare(aSlug);
          }

          return aSlug.localeCompare(bSlug);
        });
        break;

      case "updated":
        allTalkers.sort((a: any, b: any): number => {
          const aUpdatedAt: string = a.updatedAt ?? "";
          const bUpdatedAt: string = b.updatedAt ?? "";

          if (sortDirection === "desc") {
            return bUpdatedAt.localeCompare(aUpdatedAt);
          }

          return aUpdatedAt.localeCompare(bUpdatedAt);
        });
        break;

      case "address":
        allTalkers.sort((a: any, b: any): number => {
          const aAddress: string = a.hostname ? `${a.hostname}{a.port}` : "";
          const bAddress: string = b.hostname ? `${b.hostname}{b.port}` : "";

          if (sortDirection === "desc") {
            return bAddress.localeCompare(aAddress);
          }

          return aAddress.localeCompare(bAddress);
        });
        break;

      case "codebase":
        allTalkers.sort((a: any, b: any): number => {
          const aCodebase: string = a.codebase ?? "";
          const bCodebase: string = b.codebase ?? "";

          if (sortDirection === "desc") {
            return bCodebase.localeCompare(aCodebase);
          }

          return aCodebase.localeCompare(bCodebase);
        });
        break;

      case "age-restriction":
        allTalkers.sort((a: any, b: any): number => {
          if (a.ageRestriction === b.ageRestriction) {
            return 0;
          }

          const aAge = parseInt(a.ageRestriction ?? "0", 10) || 0;
          const bAge = parseInt(b.ageRestriction ?? "0", 10) || 0;

          if (sortDirection === "asc" && aAge > bAge) {
            return 1;
          }

          if (sortDirection === "desc" && aAge < bAge) {
            return 1;
          }

          return -1;
        });
        break;

      case "multi-world":
        allTalkers.sort((a: any, b: any): number => {
          if (typeof a.multiWorld === typeof b.multiWorld) {
            return 0;
          }

          if (sortDirection === "asc" && typeof a.multiWorld === "string") {
            return 1;
          }

          if (sortDirection === "desc" && typeof b.multiWorld === "string") {
            return 1;
          }

          return -1;
        });
        break;

      case "status":
        allTalkers.sort((a: any, b: any): number => {
          if (a.isConnectable === b.isConnectable) {
            return 0;
          }

          if (sortDirection === "asc" && a.isConnectable) {
            return 1;
          }

          if (sortDirection === "desc" && b.isConnectable) {
            return 1;
          }

          return -1;
        });
        break;

      default:
        break;
    }

    saveSettings();
  };

  const highlightActiveTalkers = (activeTalkerList: any) => {
    try {
      activeTalkers = activeTalkerList.talkers;
      lastCheckedDate = new Date(activeTalkerList.dateChecked);

      allTalkers
        .filter((t) => (t.hosts ?? []).length === 0)
        .forEach((talker) => {
          talker.isClosed = true;
        });

      allTalkers
        .filter((t) => t.hosts)
        .forEach((talker) => {
          const match = activeTalkers.find(
            (activeTalker) => activeTalker.name === talker.name,
          );

          talker.isClosed = talker.hosts.every((h: any) => h?.blocked);

          if (match) {
            talker.isConnectable = true;
            talker.hostname = match.hostname;
            talker.port = match.port;
          } else if (!talker.isClosed) {
            const firstAvailableHost = talker.hosts.find(
              (h: any) => !h?.blocked,
            );

            talker.isConnectable = false;
            talker.hostname = firstAvailableHost.hostname;
            talker.port = firstAvailableHost.port;
          }
        });

      error = "";
    } catch (err) {
      error = err instanceof Error ? err.message : String(err);
    }

    loading = false;
  };

  onMount(async () => {
    loadSettings();

    activeTalkersStore.subscribe((activeTalkerList) => {
      if (activeTalkerList) {
        highlightActiveTalkers(activeTalkerList);
      }
    });
  });
</script>

<svelte:head>
  <title>Talker Archive</title>
</svelte:head>

<section>
  <h1>Talker database</h1>

  <Carousel title="Recently updated" talkers={getTalkers({ updated: true })} />

  {#if error}
    <p class="error">There was an error fetching the data.</p>

    <p>{error}</p>
    <p>
      Sorry, it looks like the connectivity checker service is offline at the
      moment.<br />
      Come back and try again later or pester the maintainer, if you can find them.
    </p>
  {/if}

  <SectionHeader href="#">Recently added</SectionHeader>
  <SectionHeader href="#">Recently updated</SectionHeader>
  {#if lastCheckedDate}
    <h2>
      <span class="active-count"
        >{allTalkers.filter((x) => !x.isClosed).length}</span
      >
      of <span class="total-count">{allTalkers.length}</span> talkers are
      <em>potentially</em> active
    </h2>
  {/if}

  <fieldset class="filters">
    <div class="search">
      <label for="search-filter">Name</label>
      <input
        type="text"
        bind:value={searchFilter}
        id="search-filter"
        onchange={saveSettings}
      />
    </div>

    <div class="age">
      <label for="age-filter">Age restriction</label>
      <select bind:value={ageFilter} id="age-filter" onchange={saveSettings}>
        <option value="">- Any -</option>
        <option value="all-age">Child-friendly</option>
        <option value="13+">13+</option>
        <option value="18+">Adult (18+)</option>
      </select>
    </div>

    <div class="codebase">
      <label for="codebase-filter">Codebase</label>
      <select
        bind:value={codebaseFilter}
        id="codebase-filter"
        onchange={saveSettings}
      >
        <option value="">- Any -</option>
        {#each getCodebases() as codebase}
          <option value={codebase.shortName}>{codebase.name}</option>
        {/each}
      </select>
    </div>

    <div class="status">
      <label for="status-filter">Status</label>
      <select
        bind:value={statusFilter}
        id="status-filter"
        onchange={saveSettings}
      >
        <option value="">- Any -</option>
        <option value="closed">Closed</option>
        <option value="open">Potentially open</option>
        <option value="connectable">Connectable</option>
      </select>
    </div>
  </fieldset>

  <fieldset>
    <div class="screencaps">
      <label for="screencap-filter">Pictures</label>
      <select
        bind:value={screencapFilter}
        id="screencap-filter"
        onchange={(e) => handleSort(sortKey, false)}
        disabled={viewMode === "list"}
      >
        <option value="hide">Hide talkers without pictures</option>
        <option value="show">Show talkers without pictures</option>
      </select>
    </div>

    <div class="sort-key">
      <label for="sort-key">Sort by</label>
      <select
        bind:value={sortKey}
        id="sort-key"
        onchange={(e) =>
          handleSort((e.target as HTMLSelectElement).value, false)}
      >
        <option value="name">Name</option>
        <option value="updated">Last updated</option>
        <option value="address" disabled={viewMode === "grid"}>Address</option>
        <option value="age-restriction" disabled={viewMode === "grid"}
          >Age restriction</option
        >
        <option value="codebase" disabled={viewMode === "grid"}>Codebase</option
        >
        <option value="multi-world" disabled={viewMode === "grid"}
          >Multi-world</option
        >
        <option value="status">Status</option>
      </select>
    </div>

    <div class="sort-direction">
      <label for="sort-direction">Order</label>
      <select
        bind:value={sortDirection}
        id="sort-direction"
        onchange={() => handleSort(sortKey, false)}
      >
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select>
    </div>

    <div class="view-mode">
      <label for="view-mode">View as</label>
      <select
        bind:value={viewMode}
        id="view-mode"
        onchange={() => handleSort(sortKey, false)}
      >
        <option value="grid">Grid</option>
        <option value="list">List</option>
      </select>
    </div>
  </fieldset>

  <p>
    {#if filteredTalkers.length > 0}
      Showing <strong>{filteredTalkers.length}</strong>
      {filteredTalkers.length === 1 ? "result" : "results"}.
    {:else}
      No results match your filters.
    {/if}

    {#if lastCheckedDate}
      <span class="breakpoint">
        Last connectivity check: {formatDistanceToNow(lastCheckedDate, {
          addSuffix: true,
        })}.
      </span>
    {/if}
  </p>

  {#if filteredTalkers.length > 0}
    {#if viewMode === "grid"}
      <ol>
        {#each filteredTalkers as talker (getTalkerSlug(talker))}
          <li><TalkerCard {talker} /></li>
        {/each}
      </ol>
    {:else}
      <table>
        <thead>
          <tr>
            <th class="name" onclick={() => handleSort("name")}>
              Name
              <span class="sort-direction">{getSortIndicator("name")}</span>
            </th>

            <th class="address" onclick={() => handleSort("address")}>
              Address
              <span class="sort-direction">{getSortIndicator("address")}</span>
            </th>

            <th class="codebase" onclick={() => handleSort("codebase")}>
              Codebase
              <span class="sort-direction">{getSortIndicator("codebase")}</span>
            </th>

            <th
              class="age-restriction"
              onclick={() => handleSort("age-restriction")}
            >
              Ages
              <span class="sort-direction"
                >{getSortIndicator("age-restriction")}</span
              >
            </th>

            <th class="multi-world" onclick={() => handleSort("multi-world")}>
              Multi-world?
              <span class="sort-direction"
                >{getSortIndicator("multi-world")}</span
              >
            </th>

            <th class="updated" onclick={() => handleSort("updated")}>
              Updated
              <span class="sort-direction">{getSortIndicator("updated")}</span>
            </th>

            <th class="status" onclick={() => handleSort("status")}>
              Status
              <span class="sort-direction">{getSortIndicator("status")}</span>
            </th>
          </tr>
        </thead>

        <tbody>
          {#each filteredTalkers as talker (getTalkerSlug(talker))}
            <tr>
              <td class="name"
                ><a href={getTalkerDetailsPermalink(talker)}>{talker.name}</a
                ></td
              >

              <td class="address">
                {#if talker.hostname}
                  <a href="telnet://{talker.hostname}:{talker.port}"
                    >{talker.hostname}:{talker.port}</a
                  >
                {:else}
                  <span>n/a</span>
                {/if}
              </td>

              <td class={talker.codebase ? "codebase" : "codebase unknown"}>
                {talker.codebase
                  ? (getCodebase(talker.codebase)?.name ?? talker.codebase)
                  : "Unknown"}
              </td>

              <td
                class={talker.ageRestriction
                  ? "age-restriction"
                  : "age-restriction unknown"}
              >
                {talker.ageRestriction ?? "Any"}
              </td>

              <td
                class={talker.multiWorld
                  ? "multi-world"
                  : "multi-world unknown"}
              >
                {talker.multiWorld ? "Yes" : "No"}
              </td>

              <td class="updated">{talker.updatedAt}</td>

              {#if loading}
                <td class="status status-loading">...</td>
              {:else if talker.isConnectable}
                <td class="status status-up">UP</td>
              {:else if talker.isClosed}
                <td class="status status-closed">CLOSED</td>
              {:else}
                <td class="status status-down">DOWN</td>
              {/if}
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  {/if}
</section>

<style>
  section {
    max-width: 70rem;
    padding-block-start: 0;
  }

  h2 {
    margin-block-end: 2rem;
    border-width: 0;
  }

  p {
    padding-inline-start: 1rem;
    padding-inline-end: 1rem;
  }

  .error {
    color: red;
  }

  .active-count {
    background-color: var(--status-active-background-color);
    padding: 0.5rem;
    border-radius: 50%;
    color: white;
  }

  .total-count {
    font-weight: bold;
  }

  .unknown,
  .status-closed {
    color: #444;
  }

  .status-up {
    background-color: var(--status-active-background-color);
    color: white;
  }

  .status-down {
    background-color: var(--status-defunct-background-color);
  }

  td span {
    opacity: 0.3;
  }

  th {
    min-width: 8rem;

    span {
      float: right;
    }
  }

  fieldset {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;

    padding-inline-start: 1rem;
    padding-inline-end: 1rem;
    padding-block-start: 1rem;
    padding-block-end: 1rem;
    border-width: 0;
    background-color: var(--card-background-color);
    gap: 0.75rem;

    div {
      text-align: right;
      flex-grow: 0;
    }

    + fieldset {
      justify-content: flex-end;
      padding-block-start: 0;
      border-block-start: 1px solid var(--border-color);
      padding-block-end: 1.5rem;

      div {
        flex-grow: 0;
      }
    }
  }

  label {
    display: inline-block;
    margin-block-end: 0.25rem;

    &:after {
      content: ":";
    }
  }

  select,
  option,
  input[type="text"] {
    width: 14rem;
  }

  strong {
    font-size: 1.25em;
  }

  .breakpoint {
    display: block;
  }

  th,
  td {
    vertical-align: top;

    &.address {
      display: none;
    }

    &.codebase {
      display: none;
    }

    &.age-restriction {
      display: none;
    }

    &.multi-world {
      display: none;
    }
  }

  @media (min-width: 660px) {
    section {
      padding-block-start: 1rem;
    }

    .breakpoint {
      display: inline;
    }

    td.codebase {
      white-space: nowrap;
    }

    fieldset {
      flex-direction: row;
      justify-content: space-between;

      div {
        text-align: left;
        text-indent: 2px;
      }

      + fieldset {
        padding-block-start: 0.5rem;
        gap: 2rem;
      }
    }

    select,
    option,
    input[type="text"] {
      width: 100%;
    }
  }

  @media (min-width: 600px) {
    th,
    td {
      &.address {
        display: table-cell;
      }
    }
  }

  @media (min-width: 770px) {
    th,
    td {
      &.codebase {
        display: table-cell;
      }
    }
  }

  @media (min-width: 880px) {
    th,
    td {
      &.age-restriction {
        display: table-cell;
      }
    }
  }

  @media (min-width: 950px) {
    th,
    td {
      &.multi-world {
        display: table-cell;
      }
    }
  }

  ol {
    padding-inline-start: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 1rem;
  }

  @media (min-width: 1100px) {
    ol {
      justify-content: space-between;
    }
  }

  li {
    list-style-type: none;
    margin-block-end: 1rem;
  }

  .screencaps {
    transition: opacity 0.3s;

    &:has([disabled]) {
      opacity: 0;
    }
  }
</style>
