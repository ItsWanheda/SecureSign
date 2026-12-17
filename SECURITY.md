# Security Policy

## Scope and security model

SecureSign is a SvelteKit authentication UI template. The repository includes client-side form validation, UI state handling, and an optional HTTP adapter. It does **not** provide an authentication server, user database, credential verification, password hashing, session issuance, email delivery, or reset-token storage.

The default demo adapter does not send credentials anywhere. When an application switches to the HTTP adapter, form data is sent to the endpoints configured by that application. The receiving backend becomes responsible for all authentication security controls.

Do not deploy the demo adapter as a real account system or describe client-side validation as authentication.

## Supported versions

Security fixes are applied to the latest version on the main branch. Older snapshots and forks are not guaranteed to receive patches. There is no separate long-term-support release line at this time.

| Version | Security support |
| --- | --- |
| Current main branch | Supported |
| Previous commits and snapshots | Best effort; upgrade to current main |
| Unmaintained forks or copied components | Not supported by this repository |

## Reporting a vulnerability

Please do not publish exploitable vulnerabilities, credentials, reset links, or private user data in a public issue.

Use GitHub's private vulnerability reporting flow:

https://github.com/ItsWanheda/SecureSign/security/advisories/new

Include the affected commit or file, impact, prerequisites, and safe reproduction steps. Remove real credentials, tokens, personal data, and production identifiers from reports.

If private reporting is unavailable, open a minimal issue asking for a private reporting channel without including exploit details.

## Security responsibilities for integrators

### Authentication and account management

The backend must:
- Validate every field independently of browser-side validation.
- Verify credentials on the server and return generic sign-in failures.
- Hash passwords using a dedicated password-hashing algorithm such as Argon2id with an appropriately reviewed configuration.
- Never log passwords, reset tokens, session identifiers, or authorization headers.
- Apply rate limits and abuse detection to sign-in, registration, and password recovery.
- Enforce account verification and authorization rules.
- Rotate session identifiers after authentication and privilege changes.

### Sessions and cookies

Prefer server-managed sessions with cookies configured for the deployment context. Use Secure, HttpOnly, and an appropriate SameSite policy. Do not put session identifiers, access tokens, or refresh tokens in local storage or session storage.

The rememberMe flag is only a client preference. The backend decides whether and how to extend a session.

### Password recovery

The backend must create cryptographically random, short-lived, single-use reset tokens. Store only a secure representation of the token, bind it to the intended account and operation, invalidate it after use, and avoid revealing whether an email address is registered.

The included reset route accepts a token from the URL and passes it to the configured adapter. It does not validate or persist the token itself. Configure referrer policy and avoid leaking reset URLs into analytics or third-party resources.

### HTTP adapter

The adapter uses JSON POST requests and credentials: include. Integrators must:
- Restrict allowed origins and configure credentialed CORS precisely.
- Use CSRF protection when required by the session architecture.
- Configure appropriate cookie attributes and HTTPS.
- Return generic recovery responses and non-enumerating authentication errors.
- Avoid returning stack traces, database errors, or sensitive account state to the browser.

The optional CSRF callback is a transport hook, not a CSRF implementation.

### Frontend and browser security

- Treat all browser input as untrusted.
- Do not use client-side checks as authorization.
- Do not insert user-controlled values through unsafe HTML rendering.
- Keep secrets out of public environment variables and client bundles.
- Configure security headers at the server or hosting platform.
- Review dependencies and keep the runtime supported.
- Replace the Terms and Privacy placeholders with documents that accurately reflect the deployed application.

## Local verification

Run the following before publishing changes:

~~~bash
npm install
npm run check
npm test
npm run build
~~~

These checks validate the frontend project. They do not constitute a penetration test or verify the security of an integrator's backend.
