<script lang="ts">
  import AuthFrame from '#lib/components/AuthFrame.svelte';
  import PasswordField from '#lib/components/PasswordField.svelte';
  import PasswordStrength from '#lib/components/PasswordStrength.svelte';
  import StatusMessage from '#lib/components/StatusMessage.svelte';
  import SuccessPanel from '#lib/components/SuccessPanel.svelte';
  import { authAdapter, isDemoMode } from '#lib/auth/client.js';
  import { validateSignUp } from '#lib/auth/validators.js';
  import type { SignUpErrors } from '#lib/auth/validators.js';

  let username = $state('');
  let email = $state('');
  let password = $state('');
  let confirmPassword = $state('');
  let acceptedTerms = $state(false);
  let busy = $state(false);
  let completed = $state(false);
  let status = $state('');
  let statusState = $state<'error' | 'info' | 'success' | 'loading' | ''>('');
  let errors = $state<SignUpErrors>({});

  function setStatus(message: string, state: typeof statusState = '') {
    status = message;
    statusState = state;
  }

  function clearError(name: keyof SignUpErrors) {
    if (errors[name]) errors = { ...errors, [name]: '' };
  }

  function resetForm() {
    username = '';
    email = '';
    password = '';
    confirmPassword = '';
    acceptedTerms = false;
    errors = {};
    completed = false;
    setStatus('');
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;

    errors = validateSignUp({
      username,
      email,
      password,
      confirmPassword,
      acceptedTerms
    });

    const firstInvalid = Object.keys(errors)[0];
    if (firstInvalid) {
      setStatus('Please correct the highlighted fields.', 'error');
      const fieldIds: Record<string, string> = {
        username: 'username',
        email: 'email',
        password: 'password',
        confirmPassword: 'confirm-password',
        acceptedTerms: 'terms'
      };
      document.getElementById(fieldIds[firstInvalid])?.focus();
      return;
    }

    busy = true;
    setStatus('Creating your account…', 'loading');

    try {
      const result = await authAdapter.signUp({
        username: username.trim(),
        email: email.trim(),
        password,
        acceptedTerms
      });

      if (result.success) {
        password = '';
        confirmPassword = '';
        completed = true;
        setStatus('');
      } else {
        setStatus(result.message ?? 'Unable to create the account. Please try again.', 'error');
      }
    } catch {
      setStatus('Unable to create the account right now. Please try again.', 'error');
    } finally {
      busy = false;
    }
  }
</script>

<svelte:head>
  <title>Create account — SecureSign</title>
  <meta name="description" content="Create an account with the SecureSign accessible authentication UI template." />
</svelte:head>

<AuthFrame title="Create your account" subtitle="Join SecureSign today">
  {#if completed}
    <SuccessPanel
      title={isDemoMode ? 'Account created (demo state)' : 'Account created'}
      text={isDemoMode
        ? 'This is a demonstration state only. No account was stored and no verification email was sent.'
        : 'Your authentication service accepted the registration request.'}
      actionLabel="Create another account"
      onaction={resetForm}
    />
  {:else}
    <form id="auth-form" class="form" novalidate onsubmit={submit} aria-describedby="form-status">
      <div class="field">
        <label for="username" class="field__label">Username</label>
        <input
          id="username"
          name="username"
          type="text"
          class="field__input"
          class:is-invalid={Boolean(errors.username)}
          autocomplete="username"
          spellcheck="false"
          autocapitalize="none"
          autocorrect="off"
          required
          minlength="3"
          maxlength="32"
          pattern="[A-Za-z0-9._-]+"
          bind:value={username}
          oninput={() => clearError('username')}
          aria-invalid={Boolean(errors.username)}
          aria-describedby="username-help username-error"
        />
        <p id="username-help" class="field__help">
          3–32 characters. Letters, numbers, dots, underscores, and hyphens only.
        </p>
        <p id="username-error" class="field__error" role="alert" aria-live="polite">{errors.username ?? ''}</p>
      </div>

      <div class="field">
        <label for="email" class="field__label">Email address</label>
        <input
          id="email"
          name="email"
          type="email"
          class="field__input"
          class:is-invalid={Boolean(errors.email)}
          autocomplete="email"
          spellcheck="false"
          autocapitalize="none"
          autocorrect="off"
          inputmode="email"
          required
          maxlength="254"
          bind:value={email}
          oninput={() => clearError('email')}
          aria-invalid={Boolean(errors.email)}
          aria-describedby="email-error"
        />
        <p id="email-error" class="field__error" role="alert" aria-live="polite">{errors.email ?? ''}</p>
      </div>

      <PasswordField
        id="password"
        label="Password"
        autocomplete="new-password"
        help="Use at least 12 characters. A longer passphrase is usually easier to remember."
        minlength={12}
        bind:value={password}
        error={errors.password ?? ''}
        oninput={() => clearError('password')}
      />

      <PasswordStrength {password} />

      <PasswordField
        id="confirm-password"
        name="confirmPassword"
        label="Confirm password"
        autocomplete="new-password"
        bind:value={confirmPassword}
        error={errors.confirmPassword ?? ''}
        oninput={() => clearError('confirmPassword')}
      />

      <div class="field">
        <label class="checkbox checkbox--terms">
          <input
            id="terms"
            type="checkbox"
            name="terms"
            required
            bind:checked={acceptedTerms}
            oninput={() => clearError('acceptedTerms')}
            aria-invalid={Boolean(errors.acceptedTerms)}
            aria-describedby="terms-error"
          />
          <span class="checkbox__box" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <path d="m5 12 4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          <span class="checkbox__label">
            I agree to the
            <a href="/terms" class="link">Terms of Service</a>
            and
            <a href="/privacy" class="link">Privacy Policy</a>.
          </span>
        </label>
        <p id="terms-error" class="field__error checkbox-error" role="alert" aria-live="polite">{errors.acceptedTerms ?? ''}</p>
      </div>

      <button type="submit" class="btn btn--primary" class:is-loading={busy} disabled={busy} aria-busy={busy}>
        <span class="btn__label">{busy ? 'Creating account…' : 'Create account'}</span>
        <span class="btn__spinner" aria-hidden="true"></span>
      </button>

      <StatusMessage id="form-status" message={status} state={statusState} />
    </form>
  {/if}

  <p class="footnote">
    Already have an account?
    <a href="/" class="link">Sign in</a>
  </p>
</AuthFrame>
