<script lang="ts">
  import AuthFrame from '#lib/components/AuthFrame.svelte';
  import PasswordField from '#lib/components/PasswordField.svelte';
  import StatusMessage from '#lib/components/StatusMessage.svelte';
  import SuccessPanel from '#lib/components/SuccessPanel.svelte';
  import { authAdapter, isDemoMode } from '#lib/auth/client.js';
  import { validateLogin } from '#lib/auth/validators.js';
  import type { LoginErrors } from '#lib/auth/validators.js';

  let identifier = $state('');
  let password = $state('');
  let rememberMe = $state(false);
  let busy = $state(false);
  let completed = $state(false);
  let previewed = $state(false);
  let status = $state('');
  let statusState = $state<'error' | 'info' | 'success' | 'loading' | ''>('');
  let errors = $state<LoginErrors>({ identifier: '', password: '' });

  function setStatus(message: string, state: typeof statusState = '') {
    status = message;
    statusState = state;
  }

  function resetForm() {
    identifier = '';
    password = '';
    rememberMe = false;
    errors = { identifier: '', password: '' };
    completed = false;
    previewed = false;
    setStatus('');
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;

    errors = validateLogin(identifier, password);
    const firstInvalid = errors.identifier ? 'identifier' : errors.password ? 'password' : '';

    if (firstInvalid) {
      setStatus('Please correct the highlighted fields.', 'error');
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    busy = true;
    setStatus('Signing in…', 'loading');

    try {
      const result = await authAdapter.signIn({
        identifier: identifier.trim(),
        password,
        rememberMe
      });

      if (result.success) {
        password = '';
        completed = true;
        setStatus('');
      } else {
        setStatus(
          result.message ?? 'Invalid email or password. Please try again.',
          'error'
        );
        document.getElementById('password')?.focus();
      }
    } catch {
      setStatus('Unable to sign in right now. Please try again.', 'error');
    } finally {
      busy = false;
    }
  }

  function previewSuccess() {
    password = '';
    previewed = true;
    completed = true;
    setStatus('');
  }
</script>

<svelte:head>
  <title>Sign in — SecureSign</title>
  <meta name="description" content="Sign in with the SecureSign accessible authentication UI template." />
</svelte:head>

<AuthFrame title="SecureSign" subtitle="Sign in to your account">
  {#if completed}
    <SuccessPanel
      title={previewed ? 'Signed in (demo preview)' : isDemoMode ? 'Signed in (demo state)' : 'Signed in'}
      text={previewed
        ? 'This is only a visual preview. No credentials were verified and no session was created.'
        : isDemoMode
          ? 'No real session was created. Connect an authentication backend before using real accounts.'
          : 'Your authentication service accepted the sign-in request.'}
      actionLabel="Reset demo"
      onaction={resetForm}
    />
  {:else}
    <form id="auth-form" class="form" novalidate onsubmit={submit} aria-describedby="form-status">
      <div class="field">
        <label for="identifier" class="field__label">Email or username</label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          class="field__input"
          class:is-invalid={Boolean(errors.identifier)}
          autocomplete="username"
          spellcheck="false"
          autocapitalize="none"
          autocorrect="off"
          inputmode="email"
          required
          maxlength="254"
          bind:value={identifier}
          oninput={() => {
            if (errors.identifier) errors = { ...errors, identifier: '' };
          }}
          aria-invalid={Boolean(errors.identifier)}
          aria-describedby="identifier-error"
        />
        <p id="identifier-error" class="field__error" role="alert" aria-live="polite">
          {errors.identifier}
        </p>
      </div>

      <PasswordField
        id="password"
        label="Password"
        autocomplete="current-password"
        help="Password characters are submitted exactly as entered."
        bind:value={password}
        error={errors.password}
        oninput={() => {
          if (errors.password) errors = { ...errors, password: '' };
        }}
      />

      <div class="form__row">
        <label class="checkbox">
          <input id="remember" type="checkbox" name="remember" bind:checked={rememberMe} />
          <span class="checkbox__box" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="m5 12 4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="checkbox__label">Remember me</span>
        </label>
        <a href="/forgot-password" class="link">Forgot password?</a>
      </div>

      <button type="submit" class="btn btn--primary" class:is-loading={busy} disabled={busy} aria-busy={busy}>
        <span class="btn__label">{busy ? 'Signing in…' : 'Sign in'}</span>
        <span class="btn__spinner" aria-hidden="true"></span>
      </button>

      <div class="divider" role="separator" aria-label="Or use another method">
        <span>or</span>
      </div>

      <button
        type="button"
        class="btn btn--secondary"
        aria-describedby="sso-note"
        onclick={() =>
          setStatus(
            'Single sign-on is not configured. Connect an OAuth or OpenID Connect provider to enable it.',
            'info'
          )}
      >
        <span class="btn__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8" />
            <circle cx="12" cy="9.5" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8" />
            <path d="M5.5 19c1.4-3 4-4.5 6.5-4.5s5.1 1.5 6.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </span>
        <span>Continue with single sign-on</span>
      </button>

      <p id="sso-note" class="field__help sso-note">
        Optional integration point — no OAuth provider is configured by default.
      </p>

      <StatusMessage id="form-status" message={status} state={statusState} />
    </form>
  {/if}

  <p class="footnote">
    Don’t have an account?
    <a href="/sign-up" class="link">Create one</a>
  </p>

  {#if isDemoMode && !completed}
    <button
      type="button"
      class="demo-preview"
      aria-label="Preview demo success state. This is not authentication."
      onclick={previewSuccess}
    >
      Preview demo success state
    </button>
  {/if}
</AuthFrame>
