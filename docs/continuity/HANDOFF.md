CHATPLUS — Claude Handoff

This document transfers verified project context between Claude accounts.

Latest Handoff

- Date: 2026-12-28
- From: CCS Documentation Verification
- Next Account: Claude A
- Branch: main
- Status: All six CCS documentation files are present and their contents have been reviewed.
- Application Code Changed: No.
- Tests Executed: No.
- Android Build Executed: No.

Work Completed

- Repository joyy-pip/Base-ChatPlus identified.
- Repository visibility confirmed as Public.
- Default branch confirmed as main.
- Selected application, backend, Firebase, and CI files inspected during the initial structural audit.
- All six continuity documents verified on the main branch.
- Documentation consistency issues identified.

Current Task

Begin the manual handoff workflow with Claude Account A, then establish a verified CHATPLUS Core feature checklist.

Do not assume any application feature is complete without inspecting its implementation and evidence.

Next Actions

1. Read README.md.
2. Read all files in docs/continuity/.
3. Inspect the latest GitHub commit and relevant source files.
4. Confirm the current state of CHATPLUS Core.
5. Establish the verified Core feature checklist in CORE-001.
6. Continue only the next unfinished task on TASK_BOARD.md.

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
