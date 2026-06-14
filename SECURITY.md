# Security Policy

## Privacy Model

OpenSign is **100% client-side**. Video frames, hand landmarks, and trained models never leave the user's device. There are no ML inference endpoints and no video upload APIs.

The only server route is `GET /api/health`, which returns `{ status: "ok", timestamp }` for uptime checks.

## Reporting a Vulnerability

If you discover a security issue, please report it responsibly:

1. Do **not** open a public GitHub issue for security vulnerabilities.
2. Email the maintainers with a description, reproduction steps, and impact assessment.
3. Allow reasonable time for a fix before public disclosure.

## Scope

In scope:

- Client-side data handling and storage (localStorage, IndexedDB)
- Service worker caching behavior
- Dependency vulnerabilities in production bundles

Out of scope:

- Accuracy of gesture recognition (functional limitation, not a security issue)
- Third-party browser camera permission UX

## Supported Versions

Security fixes are applied to the latest release on the default branch.
