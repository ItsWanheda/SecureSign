# Contributing to SecureSign

Thank you for helping improve SecureSign. Contributions should preserve the existing visual language while keeping the authentication flows accessible, reusable, and explicit about the boundary between frontend UX and backend security.

## Development setup

Requirements:
- Node.js 22.17.0 or newer
- npm 10 or newer

~~~bash
git clone https://github.com/ItsWanheda/SecureSign.git
cd SecureSign
npm install
npm run dev
~~~

## Before submitting

Run the complete local validation suite:

~~~bash
npm run check
npm test
npm run build
~~~

## Contribution guidelines

- Keep the existing dark palette, cyan accent, card geometry, spacing, and original CSS class conventions unless a design change is explicitly intended.
- Prefer shared Svelte components over duplicated form markup.
- Keep reusable authentication contracts in src/lib/auth/.
- Keep pages and route-specific composition in src/routes/.
- Use TypeScript types for adapter payloads and component props.
- Preserve semantic labels, visible focus states, error associations, and live status announcements.
- Do not store passwords or session credentials in browser storage.
- Do not add fake authentication behavior that could be mistaken for a real backend operation.
- Keep reset flows generic so the UI does not disclose account existence.
- Add or update unit tests for validation and utility changes.
- Update README and SECURITY documentation when behavior or integration requirements change.

## Pull requests

Include:
- A concise explanation of the change and its user-facing impact.
- Reproduction steps for bug fixes.
- Test commands and results.
- Screenshots for visible design changes.
- A note describing any API adapter or security contract changes.

Do not include credentials, access tokens, reset URLs, real personal information, or private production logs.

## Security reports

Do not report vulnerabilities in public pull requests or issues. Follow SECURITY.md.
