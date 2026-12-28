CHATPLUS — Decision Log

This document records important project decisions.

Approved Decisions

DEC-001 — GitHub as Shared Source of Truth

Date: 2026-12-28

Decision:
Use joyy-pip/Base-ChatPlus as the canonical shared project record.

Reason:
Three Claude accounts cannot be assumed to share their private conversation histories.

DEC-002 — Public Repository

Date: 2026-12-28

Decision:
Keep the repository Public, as explicitly selected by the owner.

Security implications:

- Never commit API secrets.
- Never commit passwords.
- Never commit Firebase service-account JSON.
- Never commit signing keys.
- Never commit private user information.

DEC-003 — Documentation-Only CCS Phase

Date: 2026-12-28

Decision:
Implement documentation first.

Out of scope:

- Claude project configuration.
- Superpowers configuration.
- GitHub Actions automation.
- Application source-code changes.

Proposed Decisions

- Add Claude-specific project instructions.
- Add automated continuity validation.
- Add branch protection.
- Add pull request review requirements.

These proposals require owner approval before implementation.
