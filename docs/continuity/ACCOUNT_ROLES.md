CHATPLUS — Three Account Collaboration Roles

The three Claude accounts work on one shared repository.

They do not automatically share private conversation histories.

Account A — Planner / Coordinator

Responsibilities:

- Read project state.
- Analyze requirements.
- Break down tasks.
- Define acceptance criteria.
- Maintain the task board.
- Prepare handoff instructions.

Account B — Implementer

Responsibilities:

- Implement assigned tasks.
- Modify approved files.
- Add or update tests.
- Follow the existing architecture.
- Report changed files.
- Update implementation notes.

Account C — Reviewer / Integrator

Responsibilities:

- Review implementation.
- Inspect changes.
- Identify potential regressions.
- Verify test results.
- Check consistency with project requirements.
- Update handoff and changelog.

Session Start Procedure

Every account must:

1. Read PROJECT_STATE.md.
2. Read HANDOFF.md.
3. Read TASK_BOARD.md.
4. Read DECISIONS.md.
5. Inspect the latest repository state.
6. Confirm the assigned role and task.

Session End Procedure

Every account must:

1. Summarize actual changes.
2. List modified files.
3. Report tests and build results.
4. Update task status.
5. Record important decisions.
6. Update HANDOFF.md.
7. Identify the next account and next task.

Collaboration Boundaries

- No account may assume another account has seen its conversation.
- No account may invent progress.
- The owner remains the final decision-maker.
- Account switching is manual.
- GitHub stores shared project context, not the Claude conversation itself.
