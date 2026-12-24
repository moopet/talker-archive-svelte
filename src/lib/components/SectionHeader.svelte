<script lang="ts">
  import type { Snippet } from "svelte";

  let { href, children }: { href: string; children: Snippet } = $props();
</script>

<a {href}>{@render children()}</a>

<style>
  a {
    color: white;
    display: block;
    text-align: start;
    text-transform: capitalize;
    text-decoration: none;
    font-size: 1.4rem;
    position: relative;

    &:after {
      content: ">";
      margin-inline-start: 0.3rem;
      font-size: 1.3rem;
      position: absolute;
      top: 0;
    }
  }
</style>
