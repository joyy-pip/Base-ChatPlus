CHATPLUS — Project State

«Canonical continuity record for all Claude accounts working on this repository.»

Project Identity

- Project: CHATPLUS
- Repository: https://github.com/joyy-pip/Base-ChatPlus
- Default Branch: main
- Visibility: Public
- Platform: Android
- Product Direction: WhatsApp-inspired messaging application
- Current Priority: Finish CHATPLUS Core.

Architecture

Based on the initial repository audit:

- Monorepo using npm workspaces:
  - app
  - firebase
  - server
- Frontend: Vite
- Android packaging: Capacitor
- Backend: Node.js and Express
- Database and services: Firebase
- CI: GitHub Actions

Runtime Requirements

- Node.js 22 or newer.
- CI currently uses Node.js 24.
- Java 21.
- Android Studio and Android SDK.

Audit Limitations

- No complete application test suite has been executed.
- No complete Android build verification has been performed.
- No complete security audit has been completed.
- Existing files do not automatically prove that a feature is complete.
- Always verify the current source code before making implementation decisions.

Current Progress

- Initial repository structure inspected.
- Selected application, backend, Firebase, and CI files inspected.
- CCS documentation foundation prepared.
- No application source code changes are included in this documentation phase.

Current Phase

CCS Documentation Foundation.

Project Rules

1. GitHub is the shared source of truth.
2. Read all continuity documents before starting work.
3. Inspect the latest branch and commit before editing.
4. Do not repeat completed work.
5. Make the smallest coherent changes.
6. Run relevant tests and builds.
7. Report exact test commands and actual results.
8. Never commit API secrets, private keys, service-account files, passwords, or personal data.
9. Never weaken Firebase security rules just to make tests pass.
10. Ask the owner before changing architecture or making destructive changes.
11. Keep CHATPLUS Core as the priority.
12. Do not start another project until the owner explicitly confirms CHATPLUS is complete.
