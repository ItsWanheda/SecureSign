<script lang="ts">
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import PasswordField from '#lib/components/PasswordField.svelte';
  import PasswordStrength from '#lib/components/PasswordStrength.svelte';
  import StatusMessage from '#lib/components/StatusMessage.svelte';
  import SuccessPanel from '#lib/components/SuccessPanel.svelte';
  import { authAdapter } from '#lib/auth/client.js';
  import { validateLogin, validateSignUp } from '#lib/auth/validators.js';
  import type { LoginErrors, SignUpErrors } from '#lib/auth/validators.js';

  type AuthMode = 'signin' | 'signup';
  type GSAPEngine = typeof import('gsap').gsap;

  let { data }: { data: { initialMode: AuthMode } } = $props();
  let requestedMode = $state<AuthMode | null>(null);
  let mode = $derived(requestedMode ?? data.initialMode);

  $effect(() => {
    requestedMode = data.initialMode;
  });

  let identifier = $state('');
  let signInPassword = $state('');
  let rememberMe = $state(false);

  let username = $state('');
  let email = $state('');
  let signUpPassword = $state('');
  let confirmPassword = $state('');
  let acceptedTerms = $state(false);

  let busy = $state(false);
  let signInCompleted = $state(false);
  let signUpCompleted = $state(false);

  let signInStatus = $state('');
  let signUpStatus = $state('');
  let statusState = $state<'error' | 'info' | 'success' | 'loading' | ''>('');

  let loginErrors = $state<LoginErrors>({ identifier: '', password: '' });
  let signUpErrors = $state<SignUpErrors>({});

  let authCardElement: HTMLElement | undefined = $state();
  let gsapEngine = $state<GSAPEngine | null>(null);
  let previousAnimatedMode: AuthMode | null = null;

  onMount(() => {
    let disposed = false;
    let motionMedia: ReturnType<GSAPEngine['matchMedia']> | undefined;

    void import('gsap')
      .then(({ gsap }) => {
        if (disposed || !authCardElement) return;

        gsapEngine = gsap;
        authCardElement.classList.add('motion-ready');

        motionMedia = gsap.matchMedia();
        motionMedia.add(
          {
            desktop: '(min-width: 721px)',
            reduceMotion: '(prefers-reduced-motion: reduce)'
          },
          (context) => {
            const conditions = context.conditions as {
              desktop?: boolean;
              reduceMotion?: boolean;
            };
            const card = authCardElement;
            if (!card) return;

            const cover = card.querySelector<HTMLElement>('.auth-cover');

            if (conditions.desktop && cover) {
              gsap.set(cover, { xPercent: mode === 'signup' ? -100 : 0 });
            }

            if (conditions.reduceMotion) return;

            const activePanel = card.querySelector<HTMLElement>(
              mode === 'signup' ? '.signup-panel' : '.signin-panel'
            );
            const entranceItems = activePanel?.querySelectorAll<HTMLElement>(
              '.form-heading, .field, .password-strength, .auth-form__options, .btn--primary'
            );

            const timeline = gsap.timeline({ defaults: { ease: 'power2.out' } });

            if (entranceItems?.length) {
              timeline.fromTo(
                entranceItems,
                { autoAlpha: 0, y: 9 },
                {
                  autoAlpha: 1,
                  y: 0,
                  duration: 0.4,
                  stagger: 0.04,
                  ease: 'power2.out',
                  clearProps: 'opacity,visibility,transform'
                }
              );
            }

            if (conditions.desktop && cover) {
              const coverContent = cover.querySelector<HTMLElement>('.auth-cover__content');
              const decoration = cover.querySelector<HTMLElement>('.auth-cover__decoration');

              if (coverContent) {
                timeline.fromTo(
                  coverContent,
                  { autoAlpha: 0, y: 12 },
                  {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.52,
                    ease: 'power2.out',
                    clearProps: 'opacity,visibility,transform'
                  },
                  0.12
                );
              }

              if (decoration) {
                timeline.fromTo(
                  decoration,
                  { autoAlpha: 0.58, scale: 0.96, rotation: -5 },
                  { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.1, ease: 'power2.out' },
                  0.08
                );
              }
            }

            return () => timeline.kill();
          }
        );
      })
      .catch(() => {
        if (!disposed) authCardElement?.classList.remove('motion-ready');
      });

    return () => {
      disposed = true;
      motionMedia?.revert();
      authCardElement?.classList.remove('motion-ready');
      gsapEngine = null;
      previousAnimatedMode = null;
    };
  });

  $effect(() => {
    const currentMode = mode;
    const engine = gsapEngine;
    const card = authCardElement;

    if (!engine || !card) return;

    if (previousAnimatedMode === null) {
      previousAnimatedMode = currentMode;
      return;
    }

    if (previousAnimatedMode === currentMode) return;
    previousAnimatedMode = currentMode;

    const cover = card.querySelector<HTMLElement>('.auth-cover');
    if (!cover || !window.matchMedia('(min-width: 721px)').matches) return;

    const targetX = currentMode === 'signup' ? -100 : 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      engine.set(cover, { xPercent: targetX });
      return;
    }

    const activePanel = card.querySelector<HTMLElement>(
      currentMode === 'signup' ? '.signup-panel' : '.signin-panel'
    );
    const revealItems = activePanel?.querySelectorAll<HTMLElement>(
      '.form-heading, .field, .password-strength, .auth-form__options, .btn--primary'
    );
    const coverContent = cover.querySelector<HTMLElement>('.auth-cover__content');

    const timeline = engine.timeline({ defaults: { ease: 'power2.out' } });
    timeline.to(
      cover,
      {
        xPercent: targetX,
        duration: 0.92,
        ease: 'power3.inOut',
        overwrite: 'auto'
      },
      0
    );

    if (revealItems?.length) {
      timeline.fromTo(
        revealItems,
        { autoAlpha: 0, y: 10 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.04,
          ease: 'power2.out',
          clearProps: 'opacity,visibility,transform'
        },
        0.22
      );
    }

    if (coverContent) {
      timeline.fromTo(
        coverContent,
        { autoAlpha: 0, y: 12 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.42,
          ease: 'power2.out',
          clearProps: 'opacity,visibility,transform'
        },
        0.34
      );
    }

    return () => timeline.kill();
  });

  function switchMode(nextMode: AuthMode) {
    if (busy || mode === nextMode) return;

    requestedMode = nextMode;
    signInStatus = '';
    signUpStatus = '';
    statusState = '';
    loginErrors = { identifier: '', password: '' };
    signUpErrors = {};

    void goto(nextMode === 'signup' ? '/?mode=signup' : '/', {
      replaceState: true
    });
  }

  function clearLoginError(name: keyof LoginErrors) {
    if (loginErrors[name]) loginErrors = { ...loginErrors, [name]: '' };
  }

  function clearSignUpError(name: keyof SignUpErrors) {
    if (signUpErrors[name]) signUpErrors = { ...signUpErrors, [name]: '' };
  }

  function resetSignIn() {
    identifier = '';
    signInPassword = '';
    rememberMe = false;
    loginErrors = { identifier: '', password: '' };
    signInCompleted = false;
    signInStatus = '';
    statusState = '';
  }

  function resetSignUp() {
    username = '';
    email = '';
    signUpPassword = '';
    confirmPassword = '';
    acceptedTerms = false;
    signUpErrors = {};
    signUpCompleted = false;
    signUpStatus = '';
    statusState = '';
  }

  async function submitSignIn(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;

    loginErrors = validateLogin(identifier, signInPassword);
    const firstInvalid = loginErrors.identifier ? 'identifier' : loginErrors.password ? 'password' : '';

    if (firstInvalid) {
      signInStatus = 'Please correct the highlighted fields.';
      statusState = 'error';
      const fieldToFocus = firstInvalid === 'password' ? 'signin-password' : firstInvalid;
      document.getElementById(fieldToFocus)?.focus();
      return;
    }

    busy = true;
    signInStatus = 'Signing in…';
    statusState = 'loading';

    try {
      const result = await authAdapter.signIn({
        identifier: identifier.trim(),
        password: signInPassword,
        rememberMe
      });

      if (result.success) {
        signInPassword = '';
        signInCompleted = true;
        signInStatus = '';
        statusState = '';
      } else {
        signInStatus = result.message ?? 'Invalid email or password. Please try again.';
        statusState = 'error';
      }
    } catch {
      signInStatus = 'Unable to sign in right now. Please try again.';
      statusState = 'error';
    } finally {
      busy = false;
    }
  }

  async function submitSignUp(event: SubmitEvent) {
    event.preventDefault();
    if (busy) return;

    signUpErrors = validateSignUp({
      username,
      email,
      password: signUpPassword,
      confirmPassword,
      acceptedTerms
    });

    const firstInvalid = Object.keys(signUpErrors)[0] as keyof SignUpErrors | undefined;
    if (firstInvalid) {
      signUpStatus = 'Please correct the highlighted fields.';
      statusState = 'error';

      const fieldIds: Record<keyof SignUpErrors, string> = {
        username: 'signup-username',
        email: 'signup-email',
        password: 'signup-password',
        confirmPassword: 'confirm-password',
        acceptedTerms: 'signup-terms'
      };
      document.getElementById(fieldIds[firstInvalid])?.focus();
      return;
    }

    busy = true;
    signUpStatus = 'Creating your account…';
    statusState = 'loading';

    try {
      const result = await authAdapter.signUp({
        username: username.trim(),
        email: email.trim(),
        password: signUpPassword,
        acceptedTerms
      });

      if (result.success) {
        signUpPassword = '';
        confirmPassword = '';
        signUpCompleted = true;
        signUpStatus = '';
        statusState = '';
      } else {
        signUpStatus = result.message ?? 'Unable to create the account. Please try again.';
        statusState = 'error';
      }
    } catch {
      signUpStatus = 'Unable to create the account right now. Please try again.';
      statusState = 'error';
    } finally {
      busy = false;
    }
  }
</script>

<svelte:head>
  <title>{mode === 'signin' ? 'Sign in' : 'Create account'} — SecureSign</title>
  <meta
    name="description"
    content="Sign in or create an account with SecureSign."
  />
</svelte:head>

<a class="skip-link" href="#auth-card">Skip to authentication</a>

<main class="auth-layout">
  <div class="auth-layout__top">
    <a class="site-brand" href="/" aria-label="SecureSign home">
      <span class="site-brand__mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M12 2 4 6v6c0 5 3.5 9.4 8 10 4.5-.6 8-5 8-10V6L12 2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
          <path d="m8.5 12.2 2.6 2.6L15.8 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </span>
      <span>SecureSign</span>
    </a>
  </div>

  <nav class="mobile-auth-switch" aria-label="Choose an authentication form">
    <button
      type="button"
      class:active={mode === 'signin'}
      aria-pressed={mode === 'signin'}
      disabled={busy}
      onclick={() => switchMode('signin')}
    >
      Sign in
    </button>
    <button
      type="button"
      class:active={mode === 'signup'}
      aria-pressed={mode === 'signup'}
      disabled={busy}
      onclick={() => switchMode('signup')}
    >
      Create account
    </button>
  </nav>

  <section
    id="auth-card"
    tabindex="-1"
    bind:this={authCardElement}
    class="auth-card"
    class:signup-active={mode === 'signup'}
    aria-label="Sign in or create an account"
  >
    <section
      class="auth-form-panel signin-panel"
      aria-labelledby="signin-title"
      aria-hidden={mode !== 'signin'}
      inert={mode !== 'signin'}
    >
      <div class="auth-form-content">
        <div class="form-heading">
          <p class="form-heading__eyebrow">YOUR ACCOUNT</p>
          <h1 id="signin-title">Welcome back</h1>
          <p>Enter your details to continue.</p>
        </div>

        {#if signInCompleted}
          <SuccessPanel
            title="You’re signed in"
            text="Your authentication service accepted the sign-in request."
            actionLabel="Back to sign in"
            onaction={resetSignIn}
          />
        {:else}
          <form
            id="signin-form"
            class="form auth-form"
            novalidate
            onsubmit={submitSignIn}
            aria-describedby="signin-status"
          >
            <div class="field">
              <label for="identifier" class="field__label">Email or username</label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                class="field__input"
                class:is-invalid={Boolean(loginErrors.identifier)}
                autocomplete="username"
                spellcheck="false"
                autocapitalize="none"
                autocorrect="off"
                inputmode="email"
                placeholder="you@example.com"
                required
                maxlength="254"
                bind:value={identifier}
                oninput={() => clearLoginError('identifier')}
                aria-invalid={Boolean(loginErrors.identifier)}
                aria-describedby="identifier-error"
              />
              <p id="identifier-error" class="field__error" role="alert" aria-live="polite">
                {loginErrors.identifier}
              </p>
            </div>

            <PasswordField
              id="signin-password"
              label="Password"
              autocomplete="current-password"
              placeholder="Enter your password"
              bind:value={signInPassword}
              error={loginErrors.password}
              oninput={() => clearLoginError('password')}
            />

            <div class="auth-form__options">
              <label class="checkbox">
                <input id="remember" type="checkbox" name="remember" bind:checked={rememberMe} />
                <span class="checkbox__box" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path d="m5 12 4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
                <span class="checkbox__label">Remember me</span>
              </label>
              <a href="/forgot-password" class="text-link">Forgot password?</a>
            </div>

            <button
              type="submit"
              class="btn btn--primary"
              class:is-loading={busy}
              disabled={busy}
              aria-busy={busy}
            >
              <span class="btn__label">{busy ? 'Signing in…' : 'Sign in'}</span>
              <span class="btn__spinner" aria-hidden="true"></span>
              <span class="btn__arrow" aria-hidden="true">→</span>
            </button>

            <StatusMessage id="signin-status" message={signInStatus} state={statusState} />
          </form>
        {/if}
      </div>
    </section>

    <section
      class="auth-form-panel signup-panel"
      aria-labelledby="signup-title"
      aria-hidden={mode !== 'signup'}
      inert={mode !== 'signup'}
    >
      <div class="auth-form-content">
        <div class="form-heading">
          <p class="form-heading__eyebrow">GET STARTED</p>
          <h2 id="signup-title">Create your account</h2>
          <p>Set up your account in a few simple steps.</p>
        </div>

        {#if signUpCompleted}
          <SuccessPanel
            title="Your account is ready"
            text="Your authentication service accepted the registration request."
            actionLabel="Create another account"
            onaction={resetSignUp}
          />
        {:else}
          <form
            id="signup-form"
            class="form auth-form"
            novalidate
            onsubmit={submitSignUp}
            aria-describedby="signup-status"
          >
            <div class="signup-fields">
              <div class="field">
                <label for="signup-username" class="field__label">Username</label>
                <input
                  id="signup-username"
                  name="username"
                  type="text"
                  class="field__input"
                  class:is-invalid={Boolean(signUpErrors.username)}
                  autocomplete="username"
                  spellcheck="false"
                  autocapitalize="none"
                  autocorrect="off"
                  placeholder="Choose a username"
                  required
                  minlength="3"
                  maxlength="32"
                  pattern="[A-Za-z0-9._-]+"
                  bind:value={username}
                  oninput={() => clearSignUpError('username')}
                  aria-invalid={Boolean(signUpErrors.username)}
                  aria-describedby="username-help username-error"
                />
                <p id="username-help" class="field__help">
                  3–32 letters, numbers, dots, underscores, or hyphens.
                </p>
                <p id="username-error" class="field__error" role="alert" aria-live="polite">
                  {signUpErrors.username ?? ''}
                </p>
              </div>

              <div class="field">
                <label for="signup-email" class="field__label">Email address</label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  class="field__input"
                  class:is-invalid={Boolean(signUpErrors.email)}
                  autocomplete="email"
                  spellcheck="false"
                  autocapitalize="none"
                  autocorrect="off"
                  inputmode="email"
                  placeholder="you@example.com"
                  required
                  maxlength="254"
                  bind:value={email}
                  oninput={() => clearSignUpError('email')}
                  aria-invalid={Boolean(signUpErrors.email)}
                  aria-describedby="email-error"
                />
                <p id="email-error" class="field__error" role="alert" aria-live="polite">
                  {signUpErrors.email ?? ''}
                </p>
              </div>

              <PasswordField
                id="signup-password"
                label="Password"
                autocomplete="new-password"
                placeholder="Create a password"
                help="At least 12 characters."
                minlength={12}
                bind:value={signUpPassword}
                error={signUpErrors.password ?? ''}
                oninput={() => clearSignUpError('password')}
              />

              <PasswordField
                id="confirm-password"
                name="confirmPassword"
                label="Confirm password"
                autocomplete="new-password"
                placeholder="Enter it again"
                bind:value={confirmPassword}
                error={signUpErrors.confirmPassword ?? ''}
                oninput={() => clearSignUpError('confirmPassword')}
              />
            </div>

            <PasswordStrength password={signUpPassword} />

            <div class="field signup-terms">
              <label class="checkbox checkbox--terms">
                <input
                  id="signup-terms"
                  type="checkbox"
                  name="terms"
                  required
                  bind:checked={acceptedTerms}
                  oninput={() => clearSignUpError('acceptedTerms')}
                  aria-invalid={Boolean(signUpErrors.acceptedTerms)}
                  aria-describedby="terms-error"
                />
                <span class="checkbox__box" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    <path d="m5 12 4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </span>
                <span class="checkbox__label">
                  I agree to the <a href="/terms" class="text-link">Terms of Service</a>
                  and <a href="/privacy" class="text-link">Privacy Policy</a>.
                </span>
              </label>
              <p id="terms-error" class="field__error checkbox-error" role="alert" aria-live="polite">
                {signUpErrors.acceptedTerms ?? ''}
              </p>
            </div>

            <button
              type="submit"
              class="btn btn--primary"
              class:is-loading={busy}
              disabled={busy}
              aria-busy={busy}
            >
              <span class="btn__label">{busy ? 'Creating account…' : 'Create account'}</span>
              <span class="btn__spinner" aria-hidden="true"></span>
              <span class="btn__arrow" aria-hidden="true">→</span>
            </button>

            <StatusMessage id="signup-status" message={signUpStatus} state={statusState} />
          </form>
        {/if}
      </div>
    </section>

    <aside class="auth-cover" aria-label="Switch between sign-in and sign-up">
      <div class="auth-cover__texture" aria-hidden="true"></div>
      <div class="auth-cover__brand" aria-hidden="true">
        <span class="auth-cover__brand-mark">
          <svg viewBox="0 0 24 24" focusable="false">
            <path d="M12 2 4 6v6c0 5 3.5 9.4 8 10 4.5-.6 8-5 8-10V6L12 2Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" />
            <path d="m8.5 12.2 2.6 2.6L15.8 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
        <span>SecureSign</span>
      </div>

      {#if mode === 'signin'}
        <div class="auth-cover__content">
          <p class="auth-cover__eyebrow">NEW AROUND HERE?</p>
          <h2>Make yourself at home.</h2>
          <p>Create an account to get started. It only takes a moment.</p>
          <button type="button" class="btn btn--cover" disabled={busy} onclick={() => switchMode('signup')}>
            Create account <span aria-hidden="true">→</span>
          </button>
        </div>
      {:else}
        <div class="auth-cover__content">
          <p class="auth-cover__eyebrow">WELCOME BACK</p>
          <h2>Good to see you again.</h2>
          <p>Already have an account? Sign in and pick up where you left off.</p>
          <button type="button" class="btn btn--cover" disabled={busy} onclick={() => switchMode('signin')}>
            Sign in <span aria-hidden="true">→</span>
          </button>
        </div>
      {/if}

      <div class="auth-cover__decoration" aria-hidden="true">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </aside>
  </section>

  <footer class="page-footer">
    <span>SecureSign</span>
    <span class="page-footer__dot" aria-hidden="true">·</span>
    <a href="/terms">Terms</a>
    <span class="page-footer__dot" aria-hidden="true">·</span>
    <a href="/privacy">Privacy</a>
  </footer>
</main>
