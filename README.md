# Bau-Battle
A solo, mobile-first recruitment game for bauberufe.ch, built on the Higgsfield game template.

Three 30-second rounds: masonry timing, paving pattern and concrete tracing.
Battle and individual training, personal browser records, medals, optional audio, pause,
keyboard/touch/mouse input, reduced motion and high contrast. No public leaderboard.

## Verification
node app/scripts/check-logic.mjs
node app/scripts/verify-game.mjs
With provisioned dependencies: cd app && bun run test && bun run build

The first two commands passed (136 rule assertions).
The platform build and deployment succeeded.
The local sandbox has Node 22, but no Bun or project node_modules; local Vitest
and TypeScript commands could not run. The production platform performs build/typecheck.
The browser smoke test reaches a Higgsfield sign-in page before the game,
so visual, touch and WebSocket end-to-end verification remains pending authentication.

## Sources and assets
Profession facts and links: https://bauberufe.ch/ausbildung/
Original logo and Univers webfonts: bauberufe.ch theme assets.
Generated illustrations and audio are inventoried in design/assets.csv.
All game rules are deterministic. Server time is supplied by the room;
client time and client scores are never authoritative.
Progress survives a socket reconnect. On disconnection the solo round pauses.
