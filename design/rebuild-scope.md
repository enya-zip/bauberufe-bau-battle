# Bau Battle / 2026-11-13
Original revision: 6143c9f349dd619139a8496a398016b6191f05a6
Requested scope: replace three minigames with one precision tower-building game; portrait cover/menu/HUD, persistent shared leaderboard, separate audio settings, reduced motion, original URL.
Brand source: https://bauberufe.ch/ — construction trades, young entrants; original Univers fonts and logo retained.
Reference: Stack / Ketchapp https://apps.apple.com/ch/app/stack/id1080487957 — one-tap placement and readable precision feedback. No copied assets or code.
Higgsfield marketplace checked: Harvest Merge exposes Remix at https://higgsfield.ai/de/supercomputer/apps/af89d0e9-5713-4115-93ed-97e885eab5cc/view ; merge loop unsuitable for this chosen precision loop. Own implementation on existing game scaffold.
Core: place blocks, overlap becomes next width, perfect series restores width, three misses end run, 90-second round, score server calculated. Touch and Space; desktop arrows not needed. DE-CH only as existing.
Art: layered isometric concrete, brick red and ivory, warm directional light. No character anatomy needed.
Performance target: 60fps at 390x844, DPR capped at 2, max 60 visible structural elements; reduced motion removes particles and camera easing. Actual measurements pending.
Status: planning / in progress, not deployed.
