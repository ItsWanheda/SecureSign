<script lang="ts">
  type Props = {
    id: string;
    label: string;
    autocomplete: 'current-password' | 'new-password';
    value?: string;
    name?: string;
    help?: string;
    error?: string;
    placeholder?: string;
    required?: boolean;
    minlength?: number;
    maxlength?: number;
    disabled?: boolean;
    oninput?: () => void;
  };

  let {
    id,
    label,
    autocomplete,
    value = $bindable(''),
    name,
    help = '',
    error = '',
    placeholder = '',
    required = true,
    minlength,
    maxlength = 128,
    disabled = false,
    oninput
  }: Props = $props();

  let visible = $state(false);
</script>

<div class="field">
  <label for={id} class="field__label">{label}</label>
  <div class="field__password">
    <input
      {id}
      name={name ?? id}
      class="field__input"
      class:is-invalid={Boolean(error)}
      type={visible ? 'text' : 'password'}
      {autocomplete}
      {placeholder}
      {required}
      {minlength}
      {maxlength}
      {disabled}
      bind:value
      oninput={oninput}
      aria-invalid={Boolean(error)}
      aria-describedby={(help ? id + '-help ' : '') + id + '-error'}
    />
    <button
      type="button"
      class="field__toggle"
      aria-label={visible ? 'Hide password' : 'Show password'}
      aria-pressed={visible}
      aria-controls={id}
      {disabled}
      onclick={() => (visible = !visible)}
    >
      <svg class="icon icon--eye" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
        <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8" />
      </svg>
      <svg class="icon icon--eye-off" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M3 3l18 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        <path d="M10.6 6.2A10.7 10.7 0 0 1 12 6c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4M6.6 6.6C3.7 8.5 2 12 2 12s3.5 7 10 7c1.8 0 3.4-.5 4.8-1.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.8" />
      </svg>
    </button>
  </div>
  {#if help}
    <p id={id + '-help'} class="field__help">{help}</p>
  {/if}
  <p id={id + '-error'} class="field__error" role="alert" aria-live="polite">{error}</p>
</div>
