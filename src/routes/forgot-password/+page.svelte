<script lang="ts">
  import AuthFrame from '#lib/components/AuthFrame.svelte';
  import StatusMessage from '#lib/components/StatusMessage.svelte';
  import { authAdapter, isDemoMode } from '#lib/auth/client.js';
  import { validateEmail } from '#lib/auth/validators.js';

  let email = $state('');
  let busy = $state(false);
  let sent = $state(false);
  let emailError = $state('');
  let status = $state('');
  let statusState = $state<'error' | 'info' | 'success' | 'loading' | ''>('');

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;

    emailError = validateEmail(email);
    if (emailError) {
      status = 'Please correct the highlighted field.';
      statusState = 'error';
      document.getElementById('email')?.focus();
      return;
    }

    busy = true;
    status = 'Sending reset instructions…';
    statusState = 'loading';

    try {
      const result = await authAdapter.requestPasswordReset({ email: email.trim() });
      if (result.success) {
        sent = true;
        status = '';
        statusState = '';
      } else {
        status = 'Unable to process the request right now. Please try again.';
        statusState = 'error';
      }
    } catch {
      status = 'Unable to process the request right now. Please try again.';
      statusState = 'error';
    } finally {
      busy = false;
    }
  }
</script>

<svelte:head>
  <title>Reset password — SecureSign</title>
  <meta name="description" content="Request a secure password reset with SecureSign." />
</svelte:head>

<AuthFrame title="Forgot your password?" subtitle="We’ll help you get back into your account">
  {#if sent}
    <section class="success-panel" role="status" aria-live="polite">
      <div class="success-panel__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="m5 12 4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <h2 class="success-panel__title">Check your inbox</h2>
      <p class="success-panel__text">
        If an account exists for that email address, reset instructions will be sent.
        {#if isDemoMode}
          Demo mode is enabled, so no email was sent.
        {/if}
      </p>
      <a href="/" class="btn btn--secondary">Back to sign in</a>
    </section>
  {:else}
    <form id="auth-form" class="form" novalidate onsubmit={submit} aria-describedby="form-status">
      <div class="field">
        <label for="email" class="field__label">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          class="field__input"
          class:is-invalid={Boolean(emailError)}
          autocomplete="email"
          inputmode="email"
          spellcheck="false"
          autocapitalize="none"
          required
          maxlength="254"
          bind:value={email}
          oninput={() => (emailError = '')}
          aria-invalid={Boolean(emailError)}
          aria-describedby="email-error"
        />
        <p id="email-error" class="field__error" role="alert" aria-live="polite">{emailError}</p>
      </div>

      <button type="submit" class="btn btn--primary" class:is-loading={busy} disabled={busy} aria-busy={busy}>
        <span class="btn__label">{busy ? 'Sending…' : 'Send reset instructions'}</span>
        <span class="btn__spinner" aria-hidden="true"></span>
      </button>

      <StatusMessage id="form-status" message={status} state={statusState} />
    </form>
  {/if}

  <p class="footnote">
    Remembered your password?
    <a href="/" class="link">Sign in</a>
  </p>
</AuthFrame>
