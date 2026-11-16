# Agents Commander

Multi-panel terminal UI for managing AI agent CLIs and routing text-based messages between them.

## Project Structure

- `bin/` — CLI entrypoint and launch flags
- `src/` — TypeScript application source
- `src/screen/` — blessed UI, layout, bars, toasts, and dialogs
- `src/panels/` — File, preview, terminal, and virtual-terminal panels
- `src/orchestration/` — SEND, REPLY, BROADCAST, STATUS, and QUERY routing
- `src/agents/` — Supported adapters, agent registry, lifecycle management, and PTY helper
- `src/templates/` — Loader plus 121 built-in prompt templates
- `src/demo/` — Deterministic offline conference-demo runtime
- `src/doctor/` — Startup diagnostics
- `src/hardware/` — Experimental Codex Micro input bridge and guarded controls
- `src/capture/` — Opt-in private semantic recorder, redaction, manifests and strict reader
- `src/dataset/` — Offline candidate review, split-safe conversational JSONL export and validation
- `docs/` — Protocol references, setup guides, and explicitly labelled proposals
- `tests/` — Unit, integration, and built-package checks
- `talks/` — Conference decks and speaker runbooks, reviewed separately from the product
- `landing-page/` — GitHub Pages landing page
- `assets/` — Shared visual assets
- `Example/` — Sample files for exercising the file panel

## Development

```bash
npm install
npm run build
npm start
```

Run the complete validation sequence before handoff:

```bash
npm run verify
```

The current UI uses TypeScript, blessed, and tsup, with native shallow filesystem watches. Runtime support is Node.js 22+, Python 3, and macOS/Linux/WSL2.

Package version is 0.1.15, under the MIT License. Version 0.1.4 is the legacy
baseline; its runtime requirements, features, and bundled license differ.
Use `node dist/bin/agents-commander.js` or `npm start --` to exercise this checkout,
not an older global installation. For the versioned package, the install command
is `npm install -g agents-commander@0.1.15`. Recheck the registry before changing
release claims. A source push is not an npm release.
F2/N bulk launch, F2/P bulk protocol setup and sequenced replay protection are
included in 0.1.6, not 0.1.5. Package metadata describes that version's contents;
do not claim registry publication until it has been verified.
Version 0.1.7 fixes bounded file-panel watching and installed template lookup.
Version 0.1.8 preserves navigation during refresh and modal focus during slow
editor loads or background Vim exit; the packed gate stress-tests 100 panels
and twenty local synthetic agent sessions without providers or hardware.
It also clears obsolete wrap links on whole-row terminal erases so complete
protocol frames do not require another repaint before detection.
Version 0.1.9 provides current template rosters and peer-role placeholders,
exact adapter/stable-panel addresses, authenticated unknown-type rejection,
and complete Claude feedback instead of panel-width truncation. Never alias
model names to adapters, silently redirect messages, or replace a mismatched
session. Rejected frames share replay/echo guards; corrected actions need a
new counter. Template role guidance does not override explicit custom targets.
Restart Commander after upgrading; Node.js 20 is unsupported, not the proven
cause of the reproduced watcher freeze.

Version 0.1.10 additionally recovers cursor-addressed, authenticated
sequenced headers across stale wrap links without resize. Generic terminal
wraps remain unchanged; inline prompt identities are reserved conservatively.
Grid, tail and snapshots share physical-row protocol parsing. OpenCode's
recognized sidebar is projected by display columns; unknown/partial layouts
defer with a panel-header indicator, never raw-row fallback. These fixes are
not in 0.1.9. Verify publication separately; see docs/qa.md for acceptance cases.

Version 0.1.11 replaces OpenCode viewport routing with a bundled per-launch
completion-hook plugin and private inherited fd4 IPC. This is not in 0.1.10;
that release's live evidence was short-message-only. The implementation passed
strict sixteen-agent APEX acceptance (21 commands / 71 deliveries). Full live
acceptance and the complete gate remain required for each final release artifact;
see docs/qa.md. Preserve existing inline
JSON configuration/plugin entries without writing user config files. Completed
assistant text parts from the explicitly bound conversation are the only source;
never stitch across parts or fall back to rendered output when IPC is unavailable.
Transport readiness must be checked before protocol capability creation/rotation.
Keep session/epoch checks, bounded framing and replay/echo reservations on every
path. Normal content limits and capture consent still apply. Orphan REPLYs and
empty broadcasts NACK; broadcast admission ACKs are not final completion, and
later failed recipients get explicitly scoped delivery notices. Shutdown and
gone/replaced senders must not receive new failure feedback.

Version 0.1.13 separates controller feedback from Enter in the same guarded
input lane, accepts authenticated addressed startup SENDs, preserves history
above fixed composers, and aligns virtual-terminal/Blessed emoji widths.
Keep narrow text symbols narrow, honor split variation selectors and REP
spaces, and retain strict authentication, echo and replay guards. Other
unreleased hardware changes are not part of this communication release.

## Key Conventions

- Version 0.1.15 joins authenticated sequenced marker fragments only with
  physical right-margin evidence, including narrow panes at startup. Preserve
  keys, matching counters/footers, echo reservations and bounded replay history.
  Scan the intact grid before shrinking; never finalize partial output on resize,
  guess omitted characters, or submit a rescue Enter. See docs/releases/0.1.15.md.
- Version 0.1.14: Ctrl+T from files and F2/S start plain unmanaged shells, never
  protocol recipients. Select SHELL/account shell or /bin/sh as an executable,
  not a command string; preserve replacement confirmation and session identity.
- Version 0.1.14: Antigravity uses adapter/profile `antigravity` and executable `agy`.
  Do not alias or migrate Gemini profiles/addresses, and do not bypass CLI approvals.
- Gemini CLI is deprecated compatibility support, not a recommended new setup.
  Bundled templates use Antigravity; never rewrite users' explicit Gemini targets.

- All imports use `.js` extension (ESM)
- F-keys: F1=Help, F2=Agent, F3=+Panel, F4=Full/Back, F5=Edit, F6=Clone, F7=Order, F8=Mkdir, F9=Close panel, F10=Quit
- F2 then N launches one selected profile into a requested number of NEW panels at the selected source directory after confirmation; existing sessions remain untouched. Esc stops remaining launches. No automatic protocol/task/capture; shared CWD and configured resume/startup effects are preserved.
- F4 toggles active-panel fullscreen; F4 again restores the grid without restarting sessions
- F6 opens a new panel at the same directory and starts a fresh instance of the same agent profile, not its conversation, process state, or protocol capability; it does not copy files
- F7 changes workspace position only; stable P IDs and routing/session identity must not change
- Enter previews files; Shift+F6/Shift+F7/Shift+F9 copy/move/delete files from file panels; Ctrl+W remains the close-panel alias
- Ctrl+B opens the prompt template browser dialog
- File auto-refresh uses at most 100 shallow native watches, one per distinct file-panel directory. Navigation reconciles roots; failures stop without retry/log storms, with Ctrl+R available from a file panel. Never log successful watch notifications or fall back to workspace-controlled built-in templates.
- Background refresh must not supersede explicit directory navigation. Slow editor loads own input immediately and remain cancellable; background panel replacement must preserve modal focus and update the return-focus target.
- Ctrl+P sends Commander Protocol instructions to the active running agent
- F2 then P explicitly injects protocol into selected/all running agent profiles after confirmation. Each exact session gets its own key; already-armed sessions are skipped, replacements are never followed. Esc stops remaining work after an in-flight paste/submit settles. Built-in Shell/internal demos are excluded. Verify empty ready CLI prompts first; no automatic task/capture.
- F11 opens the panel navigator
- F12 opens routed-message Activity; Shift+F12 opens the protocol guide
- Up to 100 active panels use stable numbers in a paged workspace; hidden sessions keep running
- Shift+F4 cycles auto/2/3/4 visible density independently of active panel count; Ctrl+0/2/3/4 are terminal-dependent aliases
- REPLY claims the latest open reply window, not a permanent last-sender address
- New protocol injections teach a per-capability positive sequence on every header and matching END footer. Fresh actions use a fresh counter; redraws/retries keep their identity. Replay suppression survives scrolling and resize. Legacy frames remain accepted with conservative session-lifetime exact-content suppression; hard reflow requires sequenced identity. Replay storage is bounded and fails closed, never evicting history into execution eligibility. See the protocol reference for limits and explicit capability rotation.
- Version 0.1.12 correction feedback is fixed, authenticated and per-frame; the model corrects with a fresh counter, never Commander. Three notices per explicit capability arm, then a visible feedback pause; success/resize never resets it. Preserve rejected/echo identities and exact session/key/manual-input guards through queued submission. OpenCode completed parts permit missing-footer diagnosis; other CLIs need finalized scrollback or exact closed-footer evidence, never idle/resize guesses for mutable partial output. This extension is not in 0.1.11; final versioned-package acceptance and npm publication must be verified separately in `docs/qa.md` before release claims.
- Activity is bounded and in-memory; diagnostic logs are not session recordings. Capture/export require explicit launch consent and human review; see `docs/datasets.md` and the broader proposed roadmap in `docs/session-capture-plan.md`
- Dataset commands must remain UI-independent; never enable recording from saved config, export unapproved data, retain live capability keys, or include private research artifacts in git/npm
- marked-terminal renderer methods must be extracted and bound to avoid marked v15 compat issues
