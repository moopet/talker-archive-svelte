<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Talker } from "$lib/types";
  import { getTalkerSlug } from "$lib/database";
  import TalkerCard from "$lib/components/TalkerCard.svelte";

  type Props = {
    title?: string;
    talkers?: Talker[];
    children?: Snippet;
  };

  const { title, children, talkers = [] }: Props = $props();

  let track = $state<HTMLUListElement>();
  let canScrollLeft = $state(false);
  let canScrollRight = $state(false);
  let dragging = $state(false);
  let startX = 0;
  let startScrollLeft = 0;
  let pointerId: number | null = null;
  let dragStarted = false;

  const DRAG_THRESHOLD = 5;

  function updateButtons() {
    if (!track) {
      return;
    }

    canScrollLeft = track.scrollLeft > 0;
    canScrollRight =
      track.scrollLeft + track.clientWidth < track.scrollWidth - 1;
  }

  function scroll(direction: -1 | 1) {
    track?.scrollBy({
      left: direction * track.clientWidth * 0.8,
      behavior: "smooth",
    });
  }

  function startDrag(event: PointerEvent) {
    if (!track || event.button !== 0) {
      return;
    }

    // Don't intercept clicking the card because it breaks the world.
    pointerId = event.pointerId;
    startX = event.clientX;
    startScrollLeft = track.scrollLeft;
  }

  function drag(event: PointerEvent) {
    if (!track || pointerId !== event.pointerId) {
      return;
    }

    const delta = event.clientX - startX;

    if (!dragStarted) {
      if (Math.abs(delta) < DRAG_THRESHOLD) {
        return;
      }

      dragStarted = true;
      dragging = true;
      track.setPointerCapture(event.pointerId);
    }

    track.scrollLeft = startScrollLeft - delta;
  }

  function stopDrag(event?: PointerEvent) {
    if (event && pointerId !== null && event.pointerId !== pointerId) {
      return;
    }

    if (
      dragStarted &&
      track &&
      pointerId !== null &&
      track.hasPointerCapture(pointerId)
    ) {
      track.releasePointerCapture(pointerId);
    }

    dragging = false;
    dragStarted = false;
    pointerId = null;
  }

  // Buttons start disabled, so without an initial check (and a check whenever
  // the items or container size change) they can never be used.
  $effect(() => {
    const element = track;
    const hasItems = talkers.length > 0;

    if (!element) {
      return;
    }

    if (!hasItems) {
      canScrollLeft = false;
      canScrollRight = false;
      return;
    }

    updateButtons();

    const onResize = () => updateButtons();
    window.addEventListener("resize", onResize);

    return () => window.removeEventListener("resize", onResize);
  });
</script>

<section aria-label={title} class="carousel">
  <div class="header">
    <h2>{title}</h2>

    <div class="controls">
      <button
        type="button"
        aria-label="Scroll back"
        disabled={!canScrollLeft}
        onclick={() => scroll(-1)}
      >
        &lt;
      </button>
      <button
        type="button"
        aria-label="Scroll forward"
        disabled={!canScrollRight}
        onclick={() => scroll(1)}
      >
        &gt;
      </button>
    </div>
  </div>

  {#if children}
    <div class="description">{@render children()}</div>
  {/if}

  <ul
    bind:this={track}
    class:dragging
    class="talkers"
    onscroll={updateButtons}
    onpointerdown={startDrag}
    onpointermove={drag}
    ondragstart={(event) => event.preventDefault()}
    onpointerup={stopDrag}
    onpointercancel={stopDrag}
    onlostpointercapture={stopDrag}
    aria-label={`${title} talkers`}
  >
    {#each talkers as talker (getTalkerSlug(talker))}
      <li class="talker">
        <TalkerCard {talker} />
      </li>
    {/each}
  </ul>
</section>

<style>
  section {
    max-width: 100%;
    margin-inline: 0;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .description {
    text-align: start;
  }

  h2 {
    color: white;
    display: block;
    text-align: start;
    text-transform: capitalize;
    text-decoration: none;
    font-size: 1.4rem;
    position: relative;
    border: none;
  }

  .controls {
    display: flex;
    gap: 1.5rem;
  }

  ul {
    display: flex;
    gap: 1rem;
    overflow-x: auto;
    padding: 1rem 0;
    margin: 0;
    list-style: none;
    scroll-snap-type: x mandatory;
    scroll-behavior: auto;
    scrollbar-width: thin;
    touch-action: pan-y;
    cursor: grab;
    user-select: none;
  }

  ul.dragging {
    cursor: grabbing;
    scroll-snap-type: none;
  }

  .talker {
    flex: 0 0 auto;
    scroll-snap-align: start;
  }

  button {
    background-color: transparent;
    font-size: 1.5rem;
    color: white;
    border: none;
  }

  button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    .talkers {
      scroll-behavior: auto;
    }
  }
</style>
