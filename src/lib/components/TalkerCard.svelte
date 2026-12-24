<script lang="ts">
  import { onMount } from "svelte";
  import {
    getTalkerDetailsPermalink,
    isTalkerActive,
    isRecentlyUpdated,
  } from "$lib/database";
  import { activeTalkersStore } from "$lib/stores/activeTalkers";
  import type { Talker } from "$lib/types";

  let { talker }: { talker: Talker } = $props();

  const defaultImage = "/placeholder.png";
  let src = $derived(
    talker?.screencaps && talker?.screencaps.length > 0
      ? `/screencaps/${talker.screencaps[0]}`
      : defaultImage,
  );

  let isActive = $state(false);

  async function checkActive() {
    isActive = await isTalkerActive(talker);
  }

  onMount(() => {
    checkActive();

    activeTalkersStore.subscribe(() => {
      checkActive();
    });
  });
</script>

<a
  href={getTalkerDetailsPermalink(talker)}
  class:active={isActive}
  class:updated={isRecentlyUpdated(talker)}
  data-sveltekit-reload
>
  <img {src} class={src == defaultImage ? "placeholder" : ""} alt="" />
  <span title={talker.name}>{talker.name}</span>
</a>

<style>
  a {
    display: flex;
    width: 210px;
    color: #aaa;
    flex-direction: column;
    text-decoration: none;
    justify-content: space-between;
    overflow: hidden;
    position: relative;

    &.updated::after {
      content: "Updated";
      position: absolute;
      inset-block-start: 0.5rem;
      inset-inline-end: 0.5rem;
      padding: 0.15rem 0.5rem;
      border-radius: 999px;
      background-color: var(--color-accent);
      color: var(--color-dark);
      font-size: 0.75rem;
      font-weight: bold;
      text-transform: uppercase;
      z-index: 1;
    }

    &.active::before {
      content: "Online";
      position: absolute;
      inset-block-start: 0.5rem;
      inset-inline-start: 0.5rem;
      padding: 0.15rem 0.5rem;
      border-radius: 999px;
      background-color: var(--status-active-pill-background-color);
      color: var(--status-active-pill-color);
      font-size: 0.75rem;
      font-weight: bold;
      text-transform: uppercase;
      z-index: 1;
    }

    &:hover,
    &:focus {
      img {
        opacity: 0.6;
      }
    }
  }

  span {
    padding-block: 0.5rem;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  }

  img {
    width: 210px;
    height: 250px;
    border-inline: 5px solid black;
    border-block-start: 70px solid black;
    border-block-end: 90px solid black;
    transition: opacity 0.3s;
    border-radius: 0.3rem;
  }

  .placeholder {
    border: none;
  }
</style>
