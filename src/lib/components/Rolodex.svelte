<script lang="ts">
  const links = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((c) => {
    return {
      path: `#initial-${c === "#" ? "number" : c}`,
      text: c,
    };
  });
</script>

<nav>
  <ol>
    {#each links as link}
      <li>
        <a href={link.path}>{link.text}</a>
      </li>
    {/each}
  </ol>
</nav>

<style>
  nav {
    position: sticky;
    display: flex;
    align-items: center;
    right: 1em;
    top: 5rem;
    height: 1dvh;
    background-color: rgba(255, 255, 255, 0.1);
  }
  ol {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  li {
    padding: 0;
    margin: 0;
  }
  a {
    display: inline-block;
    text-align: center;
    text-decoration: none;
    padding: 0.1rem 0.25rem;
    font-size: 0.9rem;
    color: rgba(255, 255, 255, 0.9);
  }
</style>
