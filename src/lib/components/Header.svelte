<header>
  <a href="/">
    <svg
      focusable="false"
      fill="currentColor"
      aria-hidden="true"
      viewBox="0 0 24 24"
      ><path
        d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"
      ></path></svg
    >Talker archive</a
  >

  <nav>
    <a href="/resources">Resources</a>
    <a href="/about">About</a>
  </nav>
</header>

<style>
  header {
    display: flex;
    justify-content: flex-end;
    padding: 2px 1.5rem 1rem;
  }

  a {
    color: white;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    text-decoration: none;
    text-transform: lowercase;
    border-radius: 0.25rem;
    font-weight: bold;
    padding: 0.3rem 0.5rem;
    transition: background-color 0.2s;

    &:hover {
      background-color: var(--card-background-color);
    }

    svg {
      width: 1.5rem;
      height: 1.5rem;
      color: inherit;
      margin-inline-end: 0.5rem;
    }
  }

  nav {
    flex-grow: 1;
    display: flex;
    justify-content: flex-end;
    gap: 1rem;
  }
</style>
