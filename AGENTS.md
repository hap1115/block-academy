# Block Academy development rules

- This is a static React/TypeScript/Vite app for GitHub Pages. Keep questions in JSON, distinct from the UI and engines.
- Minecraft Education is the target. Never infer behavior from Java Edition alone.
- Never expose a question in production unless its `verification.status` is `verified`, with game version, verification date and evidence. Source reading alone does not count as in-game verification.
- Preserve question IDs and revision semantics across content edits. Every option needs an explanation. Do not fake counts to reach a target.
- Treat the circuit simulator as a teaching model; label simplifications, never claim full parity with the game.
- Keep browser-local learning data compatible; migrate records rather than deleting old data. Changes require content validation, typecheck, tests, build and interactive QA where possible.
- Keep CHANGELOG.md and docs current. Do not ship inert controls or copyrighted game textures.
- When incorporating game observations, read `docs/DEVICE_VERIFICATION_REQUEST.md` and `docs/DEVICE_RESULT_GUIDE.md`. Distinguish the tester's PASS from the decision to publish. Never fabricate game versions, sources or evidence.
