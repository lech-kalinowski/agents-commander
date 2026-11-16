# Changelog

## 0.1.15

### Fixed

- Recognize authenticated sequenced markers split at physical terminal margins,
  including when font zoom is applied before Commander launches. Preserve body
  whitespace, exact capability checks, matching footers and replay protection.
- Scan complete frames before a smaller viewport crops them. Do not finalize
  partial output, reconstruct missing characters or retry Enter after a resize.

### Validation scope

- Add narrow-start and resize PTY regressions, all five protocol commands across
  10-90 columns, and opt-in real Claude/Codex presentation ping-pong acceptance.
- Shell panels and Antigravity support from 0.1.14 remain intact. OpenCode keeps
  its private completion-hook transport, independent of the rendered viewport.
- Exact-artifact acceptance and publication are recorded separately in
  `docs/releases/0.1.15.md`. Restart Commander and its agents after upgrading.

## 0.1.14

### Changed

- Deprecate the Gemini CLI preset in favor of Antigravity (`agy`). Label and
  de-prioritize legacy profiles in selectors; Doctor recommends Antigravity.
  Update bundled collaboration templates to Antigravity roles. Keep existing
  Gemini commands, saved profiles and custom template targets unchanged.

### Added

- Plain shell panels via Ctrl+T from a file panel or F2 then S. The selected
  directory is preserved; the executable comes from SHELL, the account shell,
  or /bin/sh. Shells are unmanaged commands, not protocol/capture targets.
  Replacing a running process requires confirmation; exit does not auto-restart.
- Antigravity CLI (`agy`) as a distinct `antigravity` adapter/profile, including
  discovery, configuration, routing, protocol instructions and consented capture
  and dataset validation. Existing Gemini profiles and addresses are unchanged.

These features are new in 0.1.14, not 0.1.13. Publication and exact-artifact
acceptance are tracked separately in `docs/releases/0.1.14.md`.

## 0.1.13

### Fixed

- Separate controller feedback text/paste from Enter inside the same guarded
  session input lane. Claude/Codex feedback no longer remains as an unsubmitted
  draft in the reproduced exchanges. No permission approval or blind retry is
  added, and delayed submission still checks session identity and user input.
- Accept explicitly addressed, authenticated SENDs immediately after protocol
  setup, while continuing to suppress unsolicited startup broadcasts/status.
- Retain primary-buffer history when top-anchored scroll regions reserve a
  bottom composer, so long frames do not lose their headers. Internal regions
  and alternate buffers remain excluded; IND/NEL use region-aware scrolling.
- Correct REP blank clearing, narrow spinner/bullet widths and emoji display
  widths in both the virtual terminal and Blessed's incremental painter.
  Preserve split variation selectors, CJK widths and one-column panel safety.

### Validation scope

- Add deterministic regressions for stale footer text, scrolling long frames,
  replay suppression, emoji redraw artifacts and guarded feedback submission.
- Add opt-in real Claude/Codex installed-package acceptance for short/multiline
  SEND/REPLY, continuing reply chains, QUERY, STATUS and BROADCAST in stacked
  and side-by-side layouts. The existing sixteen-agent APEX gate remains required.
- The unrelated, unreleased Codex Micro framing/diagnostic work is not included.
  See `docs/releases/0.1.13.md` for the exact artifact, gate results and separate
  registry publication verification. Restart Commander after upgrading.

## 0.1.12

### Added

- Shared authenticated per-frame diagnostics for malformed protocol headers,
  closing delimiters, counters, panel numbers and content limits. Fixed feedback
  identifies the error without exposing the body or capability key. A model
  may correct the rejected frame with a fresh counter; Commander does not
  rewrite, automatically retry, redirect, or resend messages already delivered.
- A maximum of three correction notices per explicitly armed capability, then
  a visible feedback pause. Only explicit fresh Ctrl+P protocol setup restores
  the allowance; resize, successful messages and model output do not. Normal
  valid routing remains available after the feedback allowance is exhausted.
- Shared rejected-frame and prompt-echo replay reservations, plus session/key
  and user-input-draft guards on correction feedback. Queued notices cannot
  follow a replacement session, a rotated key or intervening manual input.

### Validation boundaries

- OpenCode diagnoses immutable completed text parts, including missing footers.
  Other CLI harnesses report only with finalized scrollback or exact closed
  footer evidence. A mutable partial footer or missing END stays pending;
  elapsed time and window resize never establish completion.
- These changes are new in **0.1.12**, not part of 0.1.11. Pre-release source
  verification passed 1,837 tests plus Python and packaged-terminal checks.
  Sixteen real OpenCode 1.18.30/APEX sessions passed all commands, stress and
  model-correction acceptance: exactly 22 accepted commands and 72 deliveries,
  with owned-process cleanup and unchanged configuration. Other harnesses have
  deterministic coverage, not live-provider acceptance in this run.
  See `docs/qa.md` for the evidence and remaining coverage boundaries.

Version contents do not establish registry publication. The final versioned
package requires its own complete verification and live acceptance gates;
verify npm publication separately.

## 0.1.11

### Fixed

- Preserve supplementary Unicode characters when Blessed emits split UTF-16
  keyboard events, including pasted emoji in prompts. Decode fragmented native
  IPC records with linear scan work so large simultaneous messages do not
  repeatedly rescan their entire accumulated payload.
- Read OpenCode protocol candidates from completed assistant text using a
  bundled launch-local plugin and authenticated private IPC, not virtualized
  viewport text. Long frames no longer depend on simultaneous visibility of
  header/body/footer, sidebar cropping, or a later resize. Other adapters also
  reconcile all five commands across normal-buffer tail/scrollback boundaries.
- Preserve per-session capabilities, sequenced replay/echo guards and exact
  target identity. Reject incomplete/mismatched completed parts with bounded
  feedback; rejected counters stay spent. Never assemble across text parts or
  fall back to rendered OpenCode output after transport failure.
- Return explicit failure feedback for missing REPLY routes, empty broadcasts,
  queued recipient cancellation and later per-recipient broadcast failures.
  Initial broadcast ACKs still report admission, not model completion.
- Block protocol injection before key rotation when native transport is not
  ready. Show transport health and retain explicit recovery; user configuration
  files and capture consent are unchanged. Bundle the plugin as a runtime asset.

These fixes are new in **0.1.11**, not part of 0.1.10. Pre-release implementation
acceptance included sixteen real OpenCode/APEX sessions, long SEND/REPLY/BROADCAST,
all QUERY variants and STATUS: exactly 21 commands and 71 delivered messages,
with settled-window and whole-run duplicate checks. See `docs/qa.md` for scope,
receipt normalization and separate automated/live gates. Version contents do not
establish registry publication; verify npm separately.

## 0.1.10

### Fixed

- Detect authenticated sequenced protocol headers on cursor-addressed terminal
  redraws without requiring a resize or another repaint, including narrow
  panels where the header wraps. Preserve genuine wrapped message content.
- Isolate the OpenCode 1.x transcript from its verified right sidebar so sidebar
  labels cannot block headers or enter message bodies. Unknown/partial layouts
  defer routing and show a waiting indicator instead of guessing a text region.
  Require positive layout evidence at every width; partial sidebar overlays
  cannot use a stale footer to route clipped message bodies.
- Share physical-row parsing across live scans, history and echo snapshots;
  preserve capability, nested-frame, sequence and replay checks. Reserve inline
  prompt examples conservatively and bound malformed-marker scanning.

This section describes version contents; verify npm publication separately.
These fixes are not included in 0.1.9.
The recorded live acceptance covered short two-agent exchanges; it did not
validate long messages exceeding OpenCode's viewport or all-five-command
multi-agent collaboration. See the separate 0.1.11 fixes above.

## 0.1.9

### Fixed

- Resolve built-in collaboration template roles against a fresh running-agent
  roster instead of hardcoded panel positions (including Philosophical Debate
  incorrectly addressing Codex in P2 when it is running in P4). Preserve custom
  template bodies and require clarification for missing or ambiguous peers.
- Teach exact stable SEND addresses and distinguish CLI adapters from model
  names: APEX through OpenCode is `opencode`, not `apex`.
- Return authenticated, bounded, replay-deduplicated feedback for unknown SEND
  types instead of silently dropping them. Never alias, redirect, or replace a
  session to make an invalid address succeed.
- Preserve full Claude error/roster feedback using the existing session-bound
  paste/submit lane instead of truncating it to the panel width.

This section describes version contents; verify npm publication separately.

## 0.1.8

### Fixed

- Break obsolete soft-wrap links when a TUI erases an entire terminal row.
  A freshly painted Commander header is no longer joined to unrelated old
  text, which could delay routing until another redraw or panel resize.
  Preserve genuine wraps, partial edits, capability checks and replay guards.
- Keep automatic file refresh from superseding an in-flight explicit directory
  navigation. Later navigation still wins; hidden-file toggles follow the
  intended destination, and closed panels cannot commit late reads.
- Own keyboard focus immediately while the Markdown editor loads a file.
  Esc/Ctrl+Q can cancel a slow load, and its late result cannot reopen the
  editor or steal focus from a newer dialog.
- Preserve dialog focus when a background Vim process exits and its terminal
  becomes a file panel. Dismissing the dialog returns to the new file list,
  not the destroyed terminal.

### Release QA

- Add real Blessed regressions for all F1–F12 controls, delayed file reads,
  modal lifecycle, refresh bursts and background panel replacement.
- Extend the mandatory packed-install gate with 100-panel navigation/resize
  checks in both themes, stable P IDs after close/add, and twenty local PTYs
  receiving explicit bulk protocol setup, default-No quit and child cleanup.
  These are synthetic local fixtures, not live-provider or hardware acceptance.
- Runtime support remains Node.js 22+, Python 3 and macOS/Linux/WSL2. Restart
  existing Commander processes after upgrading.

This section describes version contents; verify npm publication separately.

## 0.1.7

### Fixed

- Prevent recursive watching of a home/project tree from exhausting file
  descriptors and making startup input unresponsive. Watch only distinct
  file-panel directories with shallow native handles, capped at 100; reconcile
  subscriptions when panels navigate, close, or become terminals.
- Stop failed watches without automatic retry storms and show one warning per
  launch with Ctrl+R manual-refresh guidance. Do not log successful file events,
  avoiding feedback through runtime logs or symlink aliases.
- Resolve built-in templates from the executing package layout, including flat
  `dist` chunks. Installed launches no longer report zero templates or substitute
  workspace-controlled files when the package library is missing.

### Tests and upgrade

- Add actual packed-CLI keyboard and template checks in a synthetic home-like
  directory containing 180 nested project directories, under a 128-descriptor
  limit. Verify normal Welcome, panel/dialog keys, Ctrl+B, live file refresh and
  clean keyboard-driven exit; no providers or physical hardware are launched.
- Node.js 22+ and Python 3 remain required. Node.js 20 is unsupported but was not
  established as the cause of the reproduced watcher freeze. Restart Commander
  after upgrading. The 0.1.6 collaboration and dataset behavior is unchanged.

This section describes version contents; verify npm publication separately.

## 0.1.6

### Added

- Protocol sequence suffixes on all five command headers and their
  END footer. Newly injected instructions use one increasing per-capability
  counter, allowing intentional identical actions without treating old terminal
  history as new output. Capability-only markers remain compatible.
- Explicit F2/P bulk protocol setup for selected or all running agent profiles,
  including hidden panels. One confirmation precedes sequential submissions;
  each session gets a private key. Already-enabled sessions are skipped and
  exact-session checks prevent injection into replacements. Esc stops remaining
  work after any started paste/submit settles. No automatic task or recording.
- F2 batch launch: select one CLI/profile, press N, and choose
  how many new terminal panels to create at the selected panel's directory.
  One confirmation precedes sequential launches; Esc stops the remaining work
  while preserving already-started sessions and existing panels.
- Batch launches use distinct Commander session IDs and the selected profile's
  unchanged arguments/environment. They do not create worktrees, assign
  different roles, bootstrap the protocol, submit tasks, or enable capture.
- Capture and reviewed dataset export preserve the optional wire message counter
  separately from capture-event numbering. Previously prepared legacy reviews
  remain supported without fabricating counters or upgrading old completions.

### Fixed

- Keep bounded, process-session replay protection across terminal redraws,
  scrollback scans and fullscreen/resize changes instead of allowing old frames
  to route again after the short deduplication interval. Sequenced frames retain
  their identity even when a CLI changes hard line wrapping. Repeated recognized
  input echoes remain suppressed. Legacy identical frames are conservative
  once-per-armed-session; ambiguous hard-reflow cases require sequenced output.
  Exhausting replay storage fails closed with a panel-header warning and
  requires an agent restart or explicit fresh-capability injection; this is not
  an exactly-once delivery guarantee.
- Preserve confirmation ownership across cancellation and immediate reopening;
  an owner-cancelled dialog cannot commit a queued approval or release a newer
  dialog's input shield.
- Keep repeated F11 navigator opens usable and prevent the selection's
  Enter/Return pair from reaching the previously focused terminal.
- Keep Help/Logs close shortcuts from reopening their dialogs, and shield the
  closing Enter/Return pair in Help and the protocol guide.
- Redact complete recognized credential assignments, including quoted JSON keys,
  spaces/escapes and long values, before capture persistence. Existing captures
  and exports are not retroactively sanitized; human review is still required.
- Preserve long protocol body lines across fragmented PTY output with bounded,
  incremental buffering; enforce configured byte/line limits in visible-grid
  and scrollback-tail scans too. Scan complete final output on natural process close
  without reviving exited-source ACK/reply windows or weakening target guards.
- Reject named pipes and other nonregular preview/editor inputs without a
  blocking open, retaining symlink and filesystem identity checks.
- Prevent asynchronous startup from installing resources after disposal, and
  safely fall back for unknown/inherited theme-property names.
- Keep panels created during a modal operation behind the dialog and its
  registered mouse shield, preventing background file selection or focus
  changes while a batch launch is awaiting directory loading.

### Maintenance

- Restrict application test discovery to `tests/`, excluding private rehearsal
  helpers and other non-product scripts from the public verification gate.
- Update development test/build dependencies to patched versions while retaining
  runtime dependency ranges.
- Add build/watch startup and owned-process cleanup to the verification gate,
  plus a QA coverage and manual acceptance guide.

These changes are new in 0.1.6 and are not included in npm 0.1.5. Node.js 22+
and Python 3 remain required. Restart existing sessions and inject fresh protocol
instructions to use sequenced replay protection. Provider usage and configured
startup/resume behavior still apply. Presentations, private recordings and
training datasets are excluded from the package.

## 0.1.5

### Added

- Adaptive workspace for up to 100 stable panel IDs, with paging and readable
  visible density. Hidden agent sessions keep running.
- Panel-first function keys: fullscreen/restore, fresh-session cloning,
  reordering, closing, and a searchable panel navigator.
- OpenCode support and named model/agent profiles.
- Routed-message Activity and a protocol guide with session-bound capabilities.
- Startup diagnostics and a deterministic offline collaboration demo.
- Experimental, opt-in Codex Micro input with guarded decision controls.
- Private, opt-in semantic capture and human-reviewed LoRA/SFT dataset export.
- Contributor guidance, issue templates, and macOS/Linux verification on
  Node.js 22 and 24.

### Changed

- The project now uses the MIT License. Earlier packages retain their bundled
  license; third-party notices remain intact.
- Node.js 22+ and Python 3 are required. Supported platforms are macOS, Linux,
  and WSL2.
- Conference material is maintained separately under `talks/` and excluded from
  npm. Pi/APEX collaboration examples remain source-checkout examples.

### Fixed

- Terminal rendering, resize handling, PTY lifecycle, packaging, and shutdown.
- File/editor safety and confirmation-dialog focus and key handling.
- Routing/session isolation and guarded hardware-input conflicts.
- A logger rotation-lock race that could disable logging after another process
  released its lock; retry paths keep the existing bounded wait.

### Scope

Dataset export does not download models or train an adapter. Full terminal
transcripts and replay are not included. Offline fixtures do not establish
live-model reasoning quality or a successful sixteen-agent APEX run.

## 0.1.4 and earlier

These releases predate the workspace, diagnostics, hardware, and dataset
features above. Check the license and requirements included with each version.
