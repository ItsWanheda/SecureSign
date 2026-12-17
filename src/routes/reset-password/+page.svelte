<script lang="ts">
  import AuthFrame from '#lib/components/AuthFrame.svelte';
  import PasswordField from '#lib/components/PasswordField.svelte';
  import PasswordStrength from '#lib/components/PasswordStrength.svelte';
  import StatusMessage from '#lib/components/StatusMessage.svelte';
  import SuccessPanel from '#lib/components/SuccessPanel.svelte';
  import { authAdapter, isDemoMode } from '#lib/auth/client.js';
  import { validatePassword } from '#lib/auth/validators.js';

  let { data }: { data: { token: string } } = $props();
  let password = $state('');
  let confirmPassword = $state('');
  let busy = $state(false);
  let completed = $state(false);
  let status = $state('');
  let statusState = $state<'error' | 'info' | 'success' | 'loading' | ''>('');
  let passwordError = $state('');
  let confirmError = $state('');

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (busy || !data.token) return;

    passwordError = validatePassword(password);
    confirmError = !confirmPassword
      ? 'Please confirm your password.'
      : confirmPassword !== password
        ? 'Passwords do not match.'
        : '';

    if (passwordError || confirmError) {
      status = 'Please correct the highlighted fields.';
      statusState = 'error';
      document.getElementById(passwordError ? 'password' : 'confirm-password')?.focus();
      return;
    }

    busy = true;
    status = 'Updating your password…';
    statusState = 'loading';

    try {
      const result = await authAdapter.resetPassword({
        token: data.token,
        password
      });

      if (result.success) {
        password = '';
        confirmPassword = '';
        completed = true;
        status = '';
        statusState = '';
      } else {
        status = result.message ?? 'This reset link is invalid or has expired. Request a new one.';
        statusState = 'error';
      }
    } catch {
      status = 'Unable to reset the password right now. Please try again.';
      statusState = 'error';
    } finally {
      busy = false;
    }
  }
</script>

<svelte:head>
  <title>Choose a new password — SecureSign</title>
  <meta name="description" content="Choose a new password using a secure reset link." />
</svelte:head>

<AuthFrame title="Choose a new password" subtitle="Use a new password for your account">
  {#if !data.token}
    <div class="field">
      <p class="field__help">
        This page needs the reset token from your email link. Request a new reset link to continue.
      </p>
      <a href="/forgot-password" class="btn btn--primary">Request a reset link</a>
    </div>
  {:else if completed}
    <SuccessPanel
      title={isDemoMode ? 'Password reset (demo state)' : 'Password updated'}
      text={isDemoMode
        ? 'This was only a demonstration. No password was changed.'
        : 'Your authentication service accepted the password reset.'}
      actionLabel="Return to sign in"
      onaction={() => (window.location.href = '/')}
    />
  {:else}
    <form id="auth-form" class="form" novalidate onsubmit={submit}>
      <PasswordField
        id="password"
        label="New password"
        autocomplete="new-password"
        help="Use at least 12 characters."
        minlength={12}
        bind:value={password}
        error={passwordError}
        oninput={() => (passwordError = '')}
      />
      <PasswordStrength {password} />
      <PasswordField
        id="confirm-password"
        name="confirmPassword"
        label="Confirm new password"
        autocomplete="new-password"
        bind:value={confirmPassword}
        error={confirmError}
        oninput={() => (confirmError = '')}
      />

      <button type="submit" class="btn btn--primary" class:is-loading={busy} disabled={busy} aria-busy={busy}>
        <span class="btn__label">{busy ? 'Updating…' : 'Update password'}</span>
        <span class="btn__spinner" aria-hidden="true"></span>
      </button>
      <StatusMessage message={status} state={statusState} />
    </form>
  {/if}

  <p class="footnote"><a href="/" class="link">Back to sign in</a></p>
</AuthFrame>
