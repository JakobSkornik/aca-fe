# Automatic Chess Annotator: web interface

The browser interface of the Automatic Chess Annotator. It sends a game (PGN) to the backend,
follows the analysis job, and shows the annotated game: board, move list, the written
commentary, and the evidence behind each comment (rule statements, feature charts, rule checks).

The interface holds no analysis logic. Engine analysis, rules and commentary are produced by
the backend (`automatic-chess-annotator`), which must be running for anything but the static
pages to work.

## Prerequisites

- Node.js 20 or newer (developed on Node 24) and Yarn 1 (`yarn.lock` is the lockfile)
- A running backend, by default at `http://localhost:8000` (see the backend's README)
- Python 3.10 or newer, only for refreshing the two generated files (standard library only)

## Setup

```bash
yarn install
cp .env.example .env      # then adjust the addresses if the backend is not on localhost:8000
yarn dev                  # http://localhost:3000
```

## Environment

`.env.example` lists every variable the app reads. `.env` itself is not committed.

| Variable | Read by | Meaning |
| --- | --- | --- |
| `API_URL` | Next.js server (`/api/status`) | Backend address for the server-side health route. Without it the health indicator reports the backend as unreachable. |
| `NEXT_PUBLIC_API_URL` | browser | Backend address the browser calls directly. Default `http://localhost:8000`. |
| `NEXT_PUBLIC_WS_URL` | browser | Optional WebSocket base for the live commentary stream. Default: `NEXT_PUBLIC_API_URL` with `http` replaced by `ws`. |

`NEXT_PUBLIC_*` values are compiled into the client bundle, so a change needs a restart of
`yarn dev` (or a new build).

## Scripts

| Command | What it does |
| --- | --- |
| `yarn dev` | Development server |
| `yarn build`, `yarn start` | Production build and server |
| `yarn lint` | ESLint |
| `yarn typecheck` | `tsc --noEmit` |
| `yarn test` | Regression checks of the evidence panel logic (`tests/rule-evidence.cjs`) |
| `yarn check` | Type check, lint and tests together; run it before opening a pull request |
| `yarn knip` | Reports unused files, exports and dependencies |

## Source layout

```
src/pages/          routes (pages router)
  index.tsx           new analysis form and recent jobs
  job/[id].tsx        progress of one analysis job
  game/[id].tsx       the annotated game
  api/status.ts       backend health, proxied through the Next.js server
src/components/     React components; ui/ holds the shared primitives
src/contexts/       game state of the game page (GameStateManager, GameStateContext)
src/services/       calls to the backend (JobService)
src/hooks/          shared hooks (backend health, job options, board sizing)
src/helpers/        pure logic: notation, move lists, evidence checks, feature labels
src/constants/      menu contents that live in the interface (writers, provider fallback)
src/types/          shapes of the backend's JSON
src/styles/         global CSS
scripts/            exporters for the two generated files
tests/              regression checks run by `yarn test`
public/data/        example games offered on the start page
```

## Provider menu

The list of language-model providers is not kept in this repository. The new-analysis form
asks the backend (`GET /jobs/options`, `jobService.getJobOptions()`), and the hook
`src/hooks/useJobOptions.ts` turns the answer into the menu:

- only providers the backend reports as `configured` (API key and model present) are offered;
- each entry is labelled with the provider and its model, as set in the backend's configuration;
- the effort menu is shown for providers with `supports_effort`;
- the answer is requested once per page load and shared by the form, the job page and the
  provider alert banner.

If the backend cannot be reached or does not have the route, the built-in list in
`src/constants/llmProviders.ts` is used. To add or change a provider or model, change the
backend's configuration; nothing needs to change here. The effort and writer menus are fixed
in the interface.

## Writer menu

`src/constants/commentaryWriters.ts` lists the writers the form offers, with their labels and
explanations. The default is `b` (the language model with the feature tables), the same as
the backend's default; `p` (checked statements) and `t` (template, no language model) can be
chosen instead. The value is sent as `commentary_writer` with the job. When the backend gains
or renames a writer, change this file.

## Live commentary

While a job is still writing comments, the game page listens to the job's WebSocket
(`/jobs/{id}/ws`, opened by `GameStateManager.connectToJobCommentaryWs`). The messages are
`AI_GENERATION_STATUS`, `AI_COMMENT_UPDATE` and `COMMENTARY_COMPLETE`
(`src/types/WebSocketMessages.ts`); after the last one the stored game is read again.

## Generated files

Two files in `src/helpers/` are copies of backend definitions. Do not edit them by hand. Both
exporters read the backend's source files as text; they do not import the backend, start the
engine or call a provider. They expect the backend checkout next to this one, or at the path
given with `--backend`.

| File | Source in the backend | Refresh |
| --- | --- | --- |
| `ruleReference.generated.ts` | `app/config/rules.py` (thresholds, count weights) and a fingerprint of `app/analysis/rules/*.py` | `python scripts/export-rule-reference.py --backend ../automatic-chess-annotator` |
| `featureMeta.generated.ts` | `FEATURES` in `app/config/features.py` (labels, units, explanations) | `python scripts/export-feature-meta.py --backend ../automatic-chess-annotator` |

After a refresh, review the diff and run `yarn check`.

## Commentary evidence panel

`RuleEvidenceRows` combines retained rule statements, supporting-position navigation,
native-unit feature charts and rule checks. Main and alternative branches retain separate
baselines and support plies. Missing series or inconsistent anchors produce unknown checks;
the claim's ranking score is never substituted for a feature delta. Captures, pins and other
board predicates are described as board evidence, without invented numeric thresholds.

Existing exports do not record the full trigger configuration. Checks are therefore explicitly
labelled as reference checks against the bundled rule definitions, not historical trigger traces
or proof that a fact appeared in the LLM's final prose. Additional geometric/phase conditions
are called out where they cannot be verified from the saved feature series.

The generated rule reference includes a rule-source fingerprint, shown in the panel. If
predicate logic changes in the backend, update `src/helpers/ruleEvidence.ts` and its regression
checks in `tests/rule-evidence.cjs` as well; regenerating thresholds alone does not update the
predicate logic. Unrecognized rules remain visible with unavailable trigger details.

## Conventions

- TypeScript strict mode; ESLint fails on unused variables and on `console.log`
  (`console.warn` and `console.error` are allowed).
- No analysis logic or model names in the interface; they come from the backend.
- Files keep their existing line endings; do not reformat files you are not changing.

## License

Copyright (C) 2024-2026 Jakob Škornik

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version. It is distributed without any warranty. The full text is in [LICENSE](LICENSE).

Third-party components, installed from npm and listed in `package.json`: Next.js, React and react-chessboard (MIT), chess.js (BSD-2-Clause), and the Hanken Grotesk and JetBrains Mono fonts from Fontsource (OFL-1.1).
