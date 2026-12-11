# M4 — Week 3 Integration & Demo Notes

## Scope (Branch: `sreechaitanya`)
- Shared branding validation, normalization, and reset helpers (`frontend/src/utils/brandingHelpers.js`).
- End-to-end check of tenant branding persistence across reload and theme updates.
- Coordination notes for subdomain/tenant context and team integration.

## Week 3 Verification Checklist
1. Verify `GET /api/tenant/branding` and `PUT /api/tenant/branding` with valid and invalid inputs.
2. Confirm `LoginForm` and `BrandingSettings` render properly under `BrandingThemeProvider`.
3. Verify reset-to-defaults and reload persistence in the browser.
4. Check backend and frontend health before merging or presenting Week 3 progress.
