<script lang="ts">
  import { calculatePasswordStrength } from '#lib/auth/password-strength.js';

  let { password }: { password: string } = $props();
  let result = $derived(calculatePasswordStrength(password));
</script>

<div class="password-strength">
  <div
    class="password-strength__bar"
    role="progressbar"
    aria-label="Password strength"
    aria-valuemin="0"
    aria-valuemax="4"
    aria-valuenow={result.level}
  >
    <span class="password-strength__fill" data-level={result.level}></span>
  </div>
  <span class="password-strength__label" aria-live="polite">{result.label}</span>
</div>
