# Daydreamer

- Use Vite, React 19, TypeScript, Tailwind CSS v4, TanStack Router, Vitest, and Bun.
- No backend, database, AI, or sign-in. Keep plan state in memory in one React context.
- Keep the tone warm, hopeful, calm, and plain-spoken. Say “you could,” never “you should.” Offer scenarios, not predictions or advice.
- Never invent a figure. This demo uses only the figures the person types in. Ignore references in `docs/handoff.md` to files and data that do not exist here.
- Mock assumptions are an exception: keep them in `src/data/sample.ts` and always identify them as samples in the UI.
- Put all money formulas in `src/lib/arithmetic.ts` as pure functions.
- Never change a test’s expected value to make it pass.
- Ask the user when something is unclear.
