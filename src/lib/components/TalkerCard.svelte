<script lang="ts">
  import { onMount } from "svelte";
  import type { TalkerCardProps } from "$lib/types";
  import { getTalkerSlug, isTalkerActive, isUpdated } from "$lib/utils.ts";
  import { activeTalkersStore } from "$lib/stores/activeTalkers";

  let { talker }: TalkerCardProps = $props();

  const href = `/details/${getTalkerSlug(talker)}`;
  const defaultImage = "/placeholder.png";
  const src =
    (talker?.screencaps?.length ?? 0 > 0)
      ? `/screencaps/${talker.screencaps[0]}`
      : defaultImage;

  let isActive = $state(false);

  async function checkActive() {
    isActive = await isTalkerActive(talker);
  }

  onMount(() => {
    checkActive();

    activeTalkersStore.subscribe((activeTalkerList) => {
      checkActive();
    });
  });
</script>

<a {href} class:active={isActive} class:updated={isUpdated(talker)}>
  <img {src} alt="" />
  <span>{talker.name}</span>
</a>

<style>
  a {
    display: flex;
    border: 1px solid var(--border-color, #333333);
    border-radius: 4px;
    background-color: var(--card-background-color, black);
    color: var(--card-text-color, white);
    flex-direction: column;
    text-decoration: none;
    justify-content: space-between;
    overflow: hidden;
    position: relative;

    &.active {
      border-color: green;

      span {
        background-color: green;
        color: white;
      }
    }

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
    }
  }

  span {
    padding-inline-start: 1rem;
    padding-inline-end: 1rem;
    padding-block-start: 1rem;
    padding-block-end: 1rem;
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  }

  img {
    width: 260px;
    height: 185px;
  }
</style>
