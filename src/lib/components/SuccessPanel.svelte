<script lang="ts">
  let {
    title,
    text,
    actionLabel,
    onaction
  }: {
    title: string;
    text: string;
    actionLabel: string;
    onaction: () => void;
  } = $props();
</script>

<section class="success-panel" role="status" aria-live="polite">
  <div class="success-panel__icon" aria-hidden="true">
    <svg viewBox="0 0 24 24" focusable="false">
      <path d="m5 12 4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </div>
  <h2 class="success-panel__title">{title}</h2>
  <p class="success-panel__text">{text}</p>
  <button type="button" class="btn btn--secondary" onclick={onaction}>
    {actionLabel}
  </button>
</section>
