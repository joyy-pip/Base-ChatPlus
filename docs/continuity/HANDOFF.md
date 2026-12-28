CHATPLUS — Claude Handoff

This document transfers verified project context between Claude accounts.

Latest Handoff

- Date: 2026-12-28
- From: CCS Setup Session
- Next Account: Claude A
- Branch: main
- Status: CCS documentation foundation prepared.
- Application Code Changed: No.
- Tests Executed: No.
- Android Build Executed: No.

Work Completed

- Repository joyy-pip/Base-ChatPlus identified.
- Repository visibility confirmed as Public.
- Default branch confirmed as main.
- Selected application, backend, Firebase, and CI files inspected.
- CCS documentation prepared.

Current Task

Install and verify the six CCS documentation files in the repository.

Next Actions

1. Read PROJECT_STATE.md.
2. Read TASK_BOARD.md.
3. Read DECISIONS.md.
4. Read ACCOUNT_ROLES.md.
5. Inspect the latest GitHub commit.
6. Confirm the current state of CHATPLUS Core.
7. Continue only the next unfinished task.

HANDOFF PROMPT

You are taking over the existing CHATPLUS Android application.

Repository:
https://github.com/joyy-pip/Base-ChatPlus

Before doing anything:

- Read README.md.
- Read all files in docs/continuity/.
- Inspect the latest commit and relevant source files.
- Verify completed work instead of trusting previous chat claims.
- Do not repeat completed tasks.
- Do not invent progress.
- Do not modify unrelated files.
- Do not expose or commit secrets.
- Do not weaken Firebase security rules.
- Keep CHATPLUS Core as the main priority.
- Ask the owner before major architectural or destructive changes.

Before implementation, explain:

1. Current verified project condition.
2. Previous completed work.
3. Remaining tasks.
4. Next task to execute.
5. Files that will be modified.
6. Acceptance criteria.

After implementation:

- List all modified files.
- Explain what changed.
- Report actual test results.
- Report build results.
- Update TASK_BOARD.md.
- Update CHANGELOG.md.
- Update DECISIONS.md when a new decision is made.
- Update this HANDOFF.md.

Never claim that code was changed or tests were executed unless they actually were.

Start by giving the owner a concise project status report.
