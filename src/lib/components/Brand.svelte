<script lang="ts">
  let { title, subtitle }: { title: string; subtitle: string } = $props();
</script>

<header class="brand">
  <span class="brand__mark" aria-hidden="true">
    <svg viewBox="0 0 24 24" focusable="false">
      <path d="M12 2 4 6v6c0 5 3.5 9.4 8 10 4.5-.6 8-5 8-10V6L12 2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
      <path d="m8.5 12.2 2.6 2.6L15.8 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </span>
  <h1 id="auth-title" class="brand__title">{title}</h1>
  <p class="brand__subtitle">{subtitle}</p>
</header>
