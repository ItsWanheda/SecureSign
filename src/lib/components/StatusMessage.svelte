<script lang="ts">
  type StatusState = 'error' | 'info' | 'success' | 'loading' | '';

  let {
    id,
    message = '',
    state = ''
  }: {
    id?: string;
    message?: string;
    state?: StatusState;
  } = $props();
</script>

<p {id} class="status" role="status" aria-live="polite" data-state={state || undefined}>
  {message}
</p>
