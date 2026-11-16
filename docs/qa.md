# QA coverage and validation checklist

## Terminal font zoom - 0.1.15 candidate

Terminal font zoom (for example Command + on macOS) reduces the PTY's available
columns and rows, including when the font was enlarged before Commander starts.
Two regression cases failed before this change: shrinking
the grid before its debounced protocol scan lost complete frames, and CLI
renderers that used explicit line breaks at the right margin split authenticated
markers into unrecognized fragments.

Before a shrink, Commander now scans the intact grid through its existing
authentication, echo and replay guards. This is not an end-of-message signal;
incomplete output is not finalized. Physical rows retain right-margin evidence
through scrollback. The terminal parser can join bounded marker fragments only
at those observed margins, and still requires the exact capability, a valid
sequence and a matching footer. Raw assistant-text parts remain strict, and
ordinary body lines are not joined. OpenCode keeps its independent IPC transport.

Regression tests cover all five verbs at 10 through 90 columns, the pre-scan
resize race, scrollback boundaries, body whitespace, wrong keys, incomplete
frames, unknown adapters, nested/inline examples and replay suppression. A real
PTY synthetic-agent test shrinks and grows repeatedly, checks new messages,
and verifies that resize redraws do not deliver old messages again. Additional
cold-start cases launch at narrow widths and deliver six fresh frames without
ever resizing. These tests
do not use paid providers or prove every third-party CLI's rendering behavior.
Actually omitted characters cannot be reconstructed safely; do not infer them,
relax authentication, or send an extra Enter as a recovery mechanism.

```bash
npm test -- tests/unit/protocol-zoom.test.ts tests/unit/terminal-protocol-replay.test.ts tests/integration/protocol-zoom-pty.test.ts
npm run verify
```

On November 16, 2026 the patched checkout also passed the real Claude/Codex
presentation ping-pong from a 120-by-45 terminal, with two 57-column panes from
startup. Claude Code 2.1.319 and Codex CLI 0.167.0 delivered exactly six messages
(three each, one thread), reached `PING-PONG COMPLETE`, and left Claude's
composer empty. No resize or rescue Enter occurred during the exchange. Both
owned sessions stopped after the test. This checks the PTY geometry produced by
pre-launch font zoom, not an automated macOS Command-plus keystroke or every
historical CLI version used during the presentation.

The installed npm 0.1.14 package was then checked with the same narrow-start
harness and current CLIs. It timed out after 180 seconds waiting for
`PING-PONG COMPLETE`. Structural diagnostics showed Claude's SEND and END
headers ending at 57-column physical rows without soft-wrap links; both agents
were still running with prompts visible. No rescue input was sent, and both
owned sessions stopped during cleanup. This is a real-provider before/after
comparison for this geometry, not a guarantee for every terminal size.

To repeat the bounded cold-start case against the built checkout:

```bash
npm run build
COMMANDER_LIVE_CLAUDE_CODEX=1 COMMANDER_QA_NARROW_PING=1 \
  node tests/live/claude-codex-communication.mjs
```

This opt-in test uses the existing CLI accounts and may incur provider usage.
It uses an empty temporary workspace, tools disabled/read-only, and no Commander
transcript capture; providers may retain their normal histories. This is a
source fix, not an npm release or an update to an already running Commander
process. Final versioned-package acceptance remains required before release.

## Plain terminals and Antigravity - 0.1.14

F2/S and Ctrl+T from files start plain unmanaged shells. Antigravity (`agy`) is
the current Google CLI adapter; Gemini is deprecated compatibility support.
See the [feature guide and acceptance cases](qa-shell-antigravity.md).

Each final archive requires the full offline gate, packed shell checks,
Antigravity/Codex automatic SEND/REPLY/QUERY/STATUS, Claude/Codex in both layouts,
and the existing sixteen-session OpenCode/APEX stress and correction gate.
Record digests, results and publication separately in
[the 0.1.14 release record](https://github.com/lech-kalinowski/agents-commander/blob/main/docs/releases/0.1.14.md).
Provider tests are opt-in and do not prove every model/plugin or physical device.

## Claude/Codex stale redraws - 0.1.13

A second November 9 reproduction showed old response text appended to a
completed authenticated footer, plus scattered characters in status rows.
The virtual terminal ignored CSI REP after a SPACE, so repeated blanks neither
cleared old cells nor advanced the cursor. REP now tracks the last printed
graphic, including SPACE, independently of cursor movement. Terminal reset
clears that state. Narrow text-presentation spinner/bullet symbols no longer
consume two columns; emoji and CJK retain their wide cells, including split
emoji variation selectors.

The outer Blessed renderer also uses the updated emoji width for both cell
allocation and incremental painting. An end-to-end paint regression replaces
an emoji-containing row with shorter text and checks the emitted terminal
output for leftover characters; narrow text symbols, BMP/astral CJK and
explicit emoji presentation are included. No dependency files are edited.

Top-anchored scroll regions now retain primary-buffer history even when their
bottom margin excludes a fixed composer. Previously long frames could lose
their headers as they scrolled out of the smaller transcript region. Internal
regions and alternate buffers still do not enter scrollback. IND/NEL also use
the normal region-aware scroll path. Tests cover all five command kinds above
a reserved footer, exact full payloads and replay suppression after scrolling.

Regression coverage includes shortened redraws, fragmented REP, cursor moves,
reset, narrow symbols, wide glyphs and an authenticated reply parsed after a
footer repaint. The parser is not made permissive about trailing stale text.
The live check below additionally exercises three short emoji exchanges and a
six-delivery continuing REPLY chain before the multiline case. Set
`COMMANDER_QA_STACKED=1` to reproduce the reported
212-by-66 stacked layout; omit it for side-by-side panels. Its metadata counts
space-repeat escape sequences without recording terminal transcripts.

## Claude/Codex feedback submission - 0.1.13

The November 9, 2026 reproduction used the installed npm 0.1.12 package with
Claude in P1 and Codex in P2. Short and multiline SEND/REPLY exchanges routed,
but Claude's ACK remained in the composer: text and Enter had been written in
one input event. The patched checkout separates feedback text/paste from Enter
and keeps both inside the same session input lane. It rechecks the exact session
and correction guards before submission. No extra Enter retries or permission
approvals are introduced. The patched live reproduction consumed both ACKs and
returned to an empty Claude composer without manual input or resize.

Authenticated addressed SENDs are also accepted immediately after protocol
setup. The former startup heuristic silently discarded the first SEND even
though the setup instructions only prohibited unsolicited broadcasts, status
updates and self-check queries. Capability, replay and exact-address checks
still apply; unsolicited startup broadcasts/status remain suppressed.

The opt-in Claude/Codex check uses isolated real terminal sessions, tools
disabled in Claude and read-only/no-approval Codex. It checks short and multiline
P2-to-P1 SEND, P1-to-P2 REPLY, QUERY, STATUS and BROADCAST, model-produced receipt
markers, exact delivery counts and an empty Claude composer after ACK. It never
presses a rescue Enter during the exchanges or persists raw terminal output.
The CLIs may retain their normal provider histories. This is a targeted
communication check, not the sixteen-panel OpenCode release acceptance gate.

```bash
COMMANDER_LIVE_CLAUDE_CODEX=1 \
  COMMANDER_QA_PACKAGE_ROOT=/absolute/path/to/installed/agents-commander \
  node tests/live/claude-codex-communication.mjs
```

Use Node 22+ and installed authenticated `claude` and `codex` commands. Optional
`COMMANDER_QA_CLAUDE` and `COMMANDER_QA_CODEX` select exact executable paths.
Version contents alone do not establish publication. See the separate
[0.1.13 release record](releases/0.1.13.md) for exact-artifact validation and
registry verification. This release excludes unrelated hardware changes.

## Model-correction feedback — 0.1.12

This section describes the **0.1.12 model-correction extension**, not the npm
0.1.11 package. Keep the historical 0.1.11 transport results below separate.
The pre-release implementation evidence below does not establish acceptance or
publication of the final 0.1.12 archive. Any subsequent runtime changes require `npm run verify` and the
applicable opt-in live gate against the new exact installed candidate before
release.

Commander now diagnoses individual authenticated malformed frames and offers
fixed, specific feedback to their originating model. It does not repair or
resend the frame. Missing closing delimiters, mismatched/noncanonical counters,
invalid header/panel fields, and oversized frames have distinct explanations.
If a completed part contains both valid and invalid frames, feedback must name
only the rejected frame; an accepted neighbor must never be resent because of
that error. Recognized rejected counters share the normal replay/echo guard.

OpenCode's completed-text event permits a missing-footer diagnosis. Other
protocol-enabled CLI harnesses use finalized logical scrollback lines or an
exact closed footer as evidence. A partial footer in a mutable grid, a clipped
frame or a missing END remains pending. No timer, pause in model output,
fullscreen transition or resize is evidence of a completed malformed frame.
This conservative behavior is not equivalent to full turn-completion hooks in
every CLI, and model self-correction is not guaranteed.

The allowance is three correction notices per explicitly armed capability,
not three per command or per successful response. The third notice tells the
model to stop and ask the user if its next correction fails. Later diagnostics
remain visible without further automatic feedback; normal valid routing is not
disabled. Only fresh Ctrl+P setup resets the allowance, after checking previous
deliveries and verifying an empty ready prompt. F2/P skips already-armed agents.
Feedback must remain bound to the exact session and key, recheck those identities
when its input lane runs, and avoid submitting a detected manual input draft or
intervening user typing.

### Pre-release implementation evidence

Automated acceptance recorded on 14 September 2026: the complete verification
gate passed with **1,837 tests in 123 files** after the final live-check
helper changes. Python (28 tests), development watch, build, installed CLI,
packed keyboard/navigation, 100-panel layouts and twenty synthetic PTYs passed.
These automated checks use deterministic fixtures; live-provider evidence is
recorded separately below and is not proof for every model.

The pre-release installed candidate then passed the opt-in real-provider gate with
sixteen OpenCode **1.18.30 / APEX** sessions in the normal Commander application
at 351 × 74 cells. Nineteen baseline/stress trials covered every command and
QUERY variant, 42-line / 3,863-byte messages, Markdown/code/Unicode, concurrent
reply windows, stable panel reordering, fullscreen hidden recipients, and
settled resizes without replay. The additional intentional malformed-frame
trial proved one exact controller error stored in P1's conversation, a completed
model-generated child response using a fresh counter with unchanged body/target,
and exactly one P2 receipt and delivery ACK. There was no input or resize while
that correction was pending. Whole-run totals were exactly **22 accepted
commands and 72 delivered messages**, one correction notice and zero unaccounted
errors. Natural quit and complete owned-process cleanup passed; configuration
was unchanged, capture stayed off and model tools were denied.

Historical pre-release candidate archive SHA-256:
`5ed7d801cc76216d520997718bfcdd64f4c01638b0b5f40ba4e58f9cc54ff47a`.
All 142 installed runtime files matched that checkout build byte for byte.
The local archive retained development version 0.1.11; it is **not** the public
npm 0.1.11 archive and has not been published. These are bounded APEX/OpenCode
results; other harnesses have deterministic fixture coverage, not live-provider
or physical Codex Micro acceptance in this run.

One intermediate parallel test rerun timed out in the unchanged native
file-watcher integration test. Its isolated rerun and the subsequent complete
1,837-test verification gate passed without changing that test or watcher code.

Pre-release implementation acceptance checklist:

- [x] All five verbs: malformed frame, precise feedback, fresh-counter correction
  accepted exactly once, reused rejected counter suppressed without delivery.
- [x] Header/footer missing `===`, unequal counters, noncanonical or unsafe
  counters, invalid panel/header and byte/line limits; no payload or capability
  leakage in feedback, logs or diagnostics.
- [x] Mixed valid/invalid frames in one completed part preserve the valid
  delivery while rejecting only the malformed neighbor; separate OpenCode parts
  never stitch together.
- [x] Character-by-character PTY chunks with long pauses never trigger a false
  error before the closing delimiter arrives. Mutable partial/missing footers,
  clipping, resize and fullscreen remain conservative; finalized scrollback and
  immutable completed parts produce the appropriate bounded error.
- [x] Malformed outgoing prompt examples, echoes, snapshots and repeated
  repaint/scrollback sightings neither route nor generate new correction loops.
- [x] Three notices exhaust only the exact capability's allowance. Success,
  model output, time and resize do not refill it; explicit new Ctrl+P setup does.
- [x] Unarmed, wrong-key, rotated-key, replaced/closed-session and shutdown
  events stay inert, including notices waiting behind another input operation.
  Draft text and intervening user typing are not submitted by feedback.
- [x] Real OpenCode 1.18.30/APEX sessions exercise communication and genuine
  model correction without rescue resize/input, with exact accepted deliveries.
- [ ] Extend live-provider acceptance to Claude, Codex, Gemini and Pi/generic
  harnesses before making corresponding real-model reliability claims.
- [x] Final `npm run verify`, packed candidate checks, APEX live acceptance and
  owned-process teardown succeed for that pre-release candidate. No publication
  or final 0.1.12 artifact acceptance is implied by these historical checks.

### Final 0.1.12 artifact gate

Release requires complete verification and the sixteen-panel stress/correction
live gate against the exact installed 0.1.12 archive, with owned-process teardown.
After sealing the archive, record its digest and final acceptance separately in
the source repository's release evidence. Verify the published registry artifact
separately before claiming npm availability; a package's bundled checklist cannot
establish its own publication.

Targeted coverage includes `tests/unit/protocol-feedback.test.ts`,
`tests/unit/protocol-malformed.test.ts`,
`tests/unit/terminal-protocol-feedback.test.ts`,
`tests/unit/orchestrator-protocol-feedback.test.ts`. These deterministic fixtures are not paid-provider or
physical-hardware acceptance. Existing long-message, replay, stream-boundary
and delivery-feedback fixtures remain part of the complete gate.

With explicit provider-use consent, an installed candidate and the configured
APEX/OpenCode profile, the additional live correction gate is:

```bash
COMMANDER_LIVE_APEX=1 COMMANDER_QA_PANEL_COUNT=16 COMMANDER_QA_STRESS=1 \
  COMMANDER_QA_CORRECTION=1 \
  COMMANDER_QA_PACKAGE_ROOT=/absolute/path/to/installed/agents-commander \
  npm run test:live:apex
```

The correction flag does not replace provider consent or the normal command
matrix. It adds an intentional malformed first attempt, one exact error stored
in the source conversation, and a model-generated correction whose parent is
that feedback message. It requires an unchanged recipient/body, a fresh counter
and exactly one verified receiver receipt. No harness-generated repair, rescue
input or resize is allowed while pending. Sixteen-panel stress plus correction
must total exactly **22 accepted commands and 72 deliveries**; the malformed
attempt is not a delivered command. Incidental model errors during the ordinary
matrix are allowed only when each has independent evidence of exact controller
feedback, a causal child response with a fresh counter and unchanged body/target,
and exactly one accepted command with its full receiver receipts. Any unaccounted
error fails acceptance. Logs contain bounded metadata only.

## OpenCode semantic transport — 0.1.11

This section describes the **0.1.11 transport and its validation**, not proof of
npm publication. The earlier 0.1.10 evidence below covers short
SEND/REPLY exchanges only. A subsequent long-frame regression demonstrated that
OpenCode can virtualize a header out of its viewport before the matching footer
appears; sidebar projection and a successful short exchange cannot prove that
such a message or a multi-recipient broadcast was delivered.

Pre-release implementation acceptance on 14 September 2026 used sixteen real
OpenCode 1.18.30 / APEX sessions in the normal Commander app at 351 × 74 cells.
It passed all five commands, all QUERY variants, 42-line / 3,863-byte messages,
Markdown/code/Unicode, concurrent reply windows, stable panel reordering,
fullscreen hidden recipients, settled resizes without replay and natural CLI
quit. Strict whole-run totals were exactly **21 commands and 71 deliveries**.
All owned processes stopped; Commander configuration was unchanged. This is
bounded OpenCode/APEX evidence, not live Claude/Codex or physical hardware QA.

The corresponding complete automated gate passed **1,659 application tests and
28 Python tests**, plus development-watch, built/packed-install checks, 100 panels
in both themes and twenty synthetic PTYs. Each final versioned release artifact
must pass its own gate and the opt-in live checks below before publication.

The source now reads completed assistant text parts through a bundled OpenCode
1.18.30 plugin using a private inherited descriptor (fd4), separate from PTY
input/output and resize control. Node and Bun descriptor handling have separate
paths. Launch-local inline configuration preserves existing JSON-object fields
and plugin entries, without editing user files. An explicit fresh protocol
capability binds one conversation; stale epochs/sessions remain inert. Only
candidate-containing completed assistant text is examined, not provider history,
reasoning, tools, user input or a saved transcript. Recording remains off unless
explicitly enabled at launch.

All OpenCode rendered-grid/tail/scrollback/snapshot/exit fallbacks are disabled
when this channel is configured, including after a channel error. Transport
health appears in the panel header. A connecting/unavailable bridge blocks
protocol injection before key rotation or any prompt write. Transport failure
requires restarting the agent; a conversation mismatch requires explicit fresh
Ctrl+P setup. The normal CLI may remain usable even when routing is unavailable.

Each protocol frame must fit inside one completed assistant text part; parts
are never concatenated across messages or tool boundaries. Default body limits
remain 500 lines / 256 KiB, with a separate 1 MiB complete-part transport cap and
bounded IPC queues. Protocol whitespace/control normalization still applies.
Malformed completed frames return bounded feedback, spend recognized current-key
counters, and cannot become executable after a correction reuses those counters.
They must not be partially routed or silently redirected.

New deterministic coverage includes:

- All five verbs with bodies taller than a six-panel viewport, exact Unicode
  content, no later input/resize, and normal-buffer header/tail boundary cases.
- Native messages unaffected by sidebar text, clipped overlays, unknown layouts,
  hidden panels, resize or replayed viewport history. Viewport-only markers are
  inert; prompt-echo reservations, strict footer checks and session guards remain.
- Plugin authentication, prompt-before-arm rotation races, failed epochs,
  unrelated child sessions, bounded reads/writes, transport loss and disposal.
  The real local PTY fixture checks Node/Bun descriptor inheritance separately
  from model compliance; Bun is explicitly skipped if unavailable.
- Orphan REPLY and empty BROADCAST NACKs; queued-recipient cancellation; six-panel
  broadcast admission followed by individual delivery failures. A later
  `scope=recipient stage=delivery` notice does not claim broadcast completion.
  Replaced/gone senders and global shutdown remain quiet.
- Source/installed runtime plugin lookup, missing/symlinked asset rejection and
  tarball inclusion. The packed fixture must run on the final built candidate.

Targeted fixtures are `terminal-long-protocol.test.ts`,
`terminal-opencode-region.test.ts`, `opencode-protocol-plugin.test.ts`,
`orchestrator-delivery-feedback.test.ts`, `runtime-assets.test.ts`, and
`tests/integration/opencode-protocol-pty.test.ts`. Run the complete
`npm run verify` gate on the final source; targeted tests and older counts do not replace it.

**Live acceptance is a separate, opt-in gate for this transport.** Start the normal app,
not demo/conference mode, and test all five verbs with authorized APEX sessions.
Use a fixed six-panel geometry and a broadcast longer than the viewport; compare
every recipient's full body and delivery record, exact SEND/REPLY thread identity,
STATUS feedback and QUERY response. Repeat after resizing, but never resize or
send rescue input while waiting for initial delivery. Test busy recipients,
recipient closure, fresh protocol rotation and clean owned-process teardown.
Record failures as failures; a model's “sent” claim, a prompt substring, queued
ACK or successful script exit is not proof of delivery. Do not publish until the
reviewed final build passes the release gate and required live checks.

### Reproducible real APEX gate (source checkout)

After `npm run verify`, with an existing configured OpenCode/APEX profile and
provider authorization, use Node.js 24 on the tested macOS host:

```bash
COMMANDER_LIVE_APEX=1 npm run test:live:apex
COMMANDER_LIVE_APEX=1 COMMANDER_QA_PANEL_COUNT=16 COMMANDER_QA_STRESS=1 npm run test:live:apex
```

These commands consume provider tokens. They are deliberately excluded from
`verify`, CI and npm publication hooks. The harness creates an owned temporary
workspace, launches the normal app through F2 and F2/P, denies model tools and
sharing in the final child configuration, and leaves existing user sessions alone.
It inspects only OpenCode records created for that exact temporary directory;
no transcript, credentials or capability keys are printed or exported. OpenCode
may retain its own ordinary local session history. Commander capture stays off.

The 14-case baseline requires all five verbs, all QUERY variants, long
SEND/REPLY/BROADCAST and Markdown/code/Unicode payloads. Stress adds concurrent
senders, reply-window ordering, stable IDs after reordering, fullscreen hidden
recipients, resize replay checks and natural CLI quit. Each routed receipt is
compared against the complete observed PTY paste, including its source/thread/
message envelope; a queue-admission ACK or body substring cannot pass. Each
command must remain fully accepted with all agents ready throughout a 2.5-second
settling window. Unfiltered event/source counts, exact per-target ledger entries
and whole-run totals include setup and gaps, rejecting late or other-command
duplicates. The strict acceptance predicates have 53 offline regression tests.

OpenCode **1.18.30** inserts one trailing ASCII separator after a summarized
paste (at least three lines or over 150 characters). For that exact version and
path only, the receipt check allows the complete expected input plus exactly
one space and reports it separately from byte-exact storage. It never trims
payloads or tolerates arbitrary additions. Commander output, protocol payloads
and PTY writes must still match exactly. See the upstream
[paste insertion](https://github.com/anomalyco/opencode/blob/v1.18.30/packages/tui/src/component/prompt/index.tsx#L1149-L1212)
and [placeholder expansion](https://github.com/anomalyco/opencode/blob/v1.18.30/packages/tui/src/prompt/part.ts#L24-L28).

To test an installed candidate instead of the checkout build, set
`COMMANDER_QA_PACKAGE_ROOT` to its exact installed package directory. Native
handshake checks remain enabled. Preserve the candidate hash and final metadata
report when deciding whether a release is ready; this guide is not a claim that
every model/provider/version or physical controller has passed.

## Resize-independent routing — 0.1.10

This section is historical 0.1.10 evidence. Its OpenCode layout-scanning path
is superseded in 0.1.11 by the native transport above; its live
numbers do not validate long messages or that new transport.

The 0.1.10 fix recovers a strict, current-capability sequenced header that a
CLI explicitly redraws at column zero without erasing an old incoming wrap
link. Regression cases require the first scheduled scan (50 ms), with no later
output, resize, panel switch or scroll. They cover all five commands, 25–104
column headers, exact Unicode/space-preserving bodies, history boundaries,
hidden panels, echo reservations and no re-execution after repaint/resize.

Natural soft wraps are not treated as new commands. Nested markers remain
content: an incomplete outer frame is deliberately not reset by a later
header. Fresh actions still require a fresh sequence. Terminal cursor
provenance is not a new authorization mechanism.

OpenCode's known 1.x layout is checked against the 1.18.30 source: the right
sidebar is a separate 42-cell region. Its recognized footer, background and
padding determine a consistent display-cell crop for header, body, footer,
tail and snapshots. Unknown/partial layouts defer rather than stripping
arbitrary suffixes. A narrow sidebar overlay is not a complete transcript.
Even a fresh narrow session requires a recognized full-width prompt footer.
A partial 42-cell sidebar background invalidates a stale full-width footer;
six additional regressions check that clipped bodies neither route nor become
echo snapshots, and that a complete repaint can deliver the original body once.
Nonstandard themes, footer plugins or future layout changes may require a
follow-up adaptation; a panel header reports `Protocol waiting for OpenCode
layout`. Wait for the prompt to finish drawing or manually hide the sidebar
(OpenCode's default leader Ctrl+X, release, then B). Never blindly resend an
old action after changing the layout: check Activity first.

Live acceptance must keep geometry fixed between task submission and delivery,
assert that the wide OpenCode sidebar is actually visible, and compare exact
SEND/REPLY bodies and thread identity. A substring in a prompt is insufficient.
These fixes are included in **0.1.10**, not 0.1.9. Verify registry publication
separately; restart Commander after building or upgrading.

The initial validation on macOS / Node.js 24 (2026-09-14) passed 1,471
application tests across 112 files, 28 Python tests, typecheck, development
watch, build, built CLI isolation, packaged keyboard/template checks,
100-panel stress in both themes and twenty synthetic PTYs with cleanup.
The restricted-sandbox run could not perform macOS metadata copying/native
watches; the complete host-permission run, not that failed run, is the gate.
Independent code review checked redraw provenance, authorization, nested
frames, echo reservations, malformed-input complexity and sidebar projection.

The final 0.1.10 host-permission gate repeated the same checks successfully
with **1,477 application tests across 112 files** after partial-overlay
hardening and release-documentation corrections. Runtime dependency audit
reported zero advisories on 2026-09-14. These are automated/source checks;
the exact release archive and registry publication are verified separately.

Real OpenCode/APEX acceptance used the normal welcome/F2/protocol workflow in
isolated owned PTYs with model tools denied and recording off. Fixed 213×57
with both sidebars visible delivered an exact SEND/REPLY pair in 4.006 s.
The final 118×57 run delivered an exact pair in 3.628 s without any intervening
input or resize; after resizing wide and back, both layout blockers cleared
and a **new** exact pair delivered in 2.663 s. Old messages did not replay.
Owned processes were stopped and Commander configuration remained unchanged.

Earlier acceptance attempts are not counted as passes: one narrow attempt
timed out without sufficient diagnostics; a subsequent run exposed the
three-cell idle footer now covered by regressions, and also displayed a
mismatched footer that was correctly rejected (its origin was not established).
These short-message tests demonstrate
the reproduced fixes, not long broadcast delivery, universal model compliance or live Claude/Codex
acceptance. Claude-shaped cursor redraws are covered by deterministic tests.

### Addressing and feedback regression checkpoint — 2026-09-12

The source fix for the mixed P1/P2 OpenCode + P3 Claude + P4 Codex layout passed
`npm run verify` on macOS/Node.js 24: **1,390 application tests across 108 files**,
**28 Python tests**, typecheck, development watch, build, built CLI isolation,
packed keyboard/template checks, both 100-panel themes and twenty local PTYs.
Native metadata/watch checks require normal host permissions; a restricted
sandbox run was not treated as the release result. Independent review covered
rejection authentication/replay, feedback delivery, and template integration.

New regressions distinguish `apex:2` (unknown adapter), `codex:2` (wrong running
adapter), `opencode:2` and `codex:4` (valid addresses). Invalid targets never
replace sessions. Rejections share raw/grid/scrollback replay and prompt-echo
protection. Narrow Claude panels receive complete rosters/errors; queued
templates read a fresh roster and preserve custom content. All 29 collaboration
templates use peer-role placeholders with capability/sequence patterns.

Manual live acceptance remains separate from these synthetic checks:

1. Start the normal application with fresh empty prompts; keep capture off.
2. Launch two OpenCode/APEX profiles, inject protocol explicitly into both, and
   request a short P1 → P2 exchange. Verify a delivered SEND and matching REPLY
   in F12, not merely a token echoed in an input prompt.
3. With Claude in P3 and Codex in P4, select Philosophical Debate through Ctrl+B
   for P3. Verify the opening SEND addresses `codex:4` and Codex replies on the
   same thread; P2 must remain untouched.
4. Verify wrong/unknown address feedback without silent replacement or retry.
   Corrected actions need a fresh sequence; old redraws remain inert.

Do not infer live-provider, hardware, npm publication, or all-model acceptance
from the automated suite. Restart installed Commander after an upgrade.

This records the source hardening pass started on **2026-09-07**, on top of the
F2/N bulk-launch change, followed by F2/P bulk protocol setup on **2026-09-08**.
The **2026-09-11** protocol replay hardening adds sequence-aware regression
fixtures and the manual redraw acceptance procedure below.
It is not a certification that every possible bug has
been found. These fixes are **included in 0.1.6, not 0.1.5**; a source push is
not an npm release, and publication must be checked separately. Use the branch
and commit under review, not an older global command.
The separate **0.1.7 startup hotfix** below addresses recursive-watch exhaustion
and installed template resolution; it does not relabel the 0.1.6 checkpoints.

## Reproduce the automated checks

Use Node.js 22+, Python 3, and macOS/Linux (WSL2 runs the Linux build):

```bash
npm ci
npm run verify
node dist/bin/agents-commander.js --doctor .
```

`verify` runs typechecking, application unit/integration tests, offline Python
hardware fixtures, development-watch startup/cleanup, the production build,
built-CLI isolation, and a packed-install smoke. The watch check stops only the
processes it owns. The suite uses synthetic tasks, temporary files and local
PTY children, not real provider credentials or private captures. A real terminal
is required for an interactive doctor/manual rehearsal; a non-TTY warning in a
pipe is not a failed interactive runtime test.

Run `npm audit` separately when network access is available. Advisory results
describe the registry state when checked, not a permanent security guarantee.

## Recorded local result

The 2026-09-07 pass on macOS/Node.js 24 completed with **1,118 application tests
across 92 files**, **28 Python hardware tests**, typechecking, build/watch,
production build, built CLI isolation and packed installation all passing.
This adds 60 application regressions above the 1,058-test starting checkpoint.
`npm audit` reported **zero advisories**, including development dependencies,
after a clean installation of the reviewed lockfile.

Pre-change reproductions and post-change reviews covered UI/files, application
lifecycle/configuration, protocol/PTY/adapters, and capture/datasets/hardware.
The [CI workflow](https://github.com/lech-kalinowski/agents-commander/actions/workflows/ci.yml)
repeats the gate on macOS and Linux with Node.js 22 and 24; consult the run for
the exact commit being used instead of carrying this checkpoint forward.

### Bulk protocol checkpoint — 2026-09-08

The F2/P addition passed `npm run verify` on macOS/Node.js 24 with **1,193
application tests across 96 files**, **28 Python hardware tests**, typechecking,
build/watch, production build, built CLI isolation and packed installation.
Pre-change and independent post-change reviews covered session consent,
input-lane races, key rotation, modal ownership and capture boundaries. A
progress-label P-number offset found in review was fixed and regression-tested.

The real Blessed/PTY test launches sixteen local synthetic agents alongside an
unchanged original session, selects only the new agents, verifies default-No
cancellation, then confirms one bulk injection. Every child acknowledges a
complete prompt containing its own key; all sixteen keys differ, hidden panels
receive input, and selection/confirmation keys never reach the child processes.
All test-owned processes terminate afterward. This is transport/UI evidence,
not a live APEX/model-compliance test or physical Codex Micro acceptance.

For manual acceptance, finish login/approvals and leave empty ready CLI prompts.
Use F2 → P, select a subset with Space or A for all unarmed agents, confirm once,
and inspect responses before sending a task. Repeat to verify armed sessions
are disabled/skipped. Esc during progress keeps completed submissions and stops
remaining work after the current paste/submit settles. Do not retry until any
partially failed input has been inspected. Capture must remain off unless it
was explicitly enabled at launch.

### Replay hardening checkpoint — 2026-09-11

The replay hardening passed `npm run verify` on macOS/Node.js 24 with **1,283
application tests across 100 files**, **28 Python hardware tests**, typechecking,
build/watch, production build, built CLI isolation and packed installation.
Independent review covered capability rotation, parser state, replay limits and
echo suppression. Capture/dataset regressions verify sequence preservation,
redaction and compatibility with previously prepared reviews.

Vitest discovery is restricted to `tests/` so ignored, private rehearsal helpers
cannot be executed as part of the public product gate. These counts are software
evidence; physical hardware and live-provider acceptance are separate checks.

A bounded live acceptance on source commit `bbdd7c8` used literal `npm start`
from its normal welcome screen, then two Shell-managed terminals executing real
Pi/APEX sessions. One sequenced SEND and one sequenced REPLY shared one thread.
F12 retained those same two delivered records after F4 fullscreen/back and an
18-second settling period. Both processes stopped cleanly and saved settings
stayed unchanged. This read-only, two-agent run validates that observed exchange,
not every model, terminal, sixteen-agent workflow or physical controller. Its
private media is excluded from the repository and npm package.

### 0.1.7 startup hotfix

The reported unresponsive home-directory launch was reproduced with excessive
recursive filesystem watches and `EMFILE` errors. Node.js 20 is unsupported,
but was not established as the cause: Node.js 22+ and Python 3 remain the runtime
requirements. A separate packaged-runtime bug showed zero templates in Welcome
even though Doctor found all 121; flat `dist` chunks used the wrong asset path,
and launching from the checkout masked it with a working-directory fallback.

Version 0.1.7 replaces recursive traversal with one native, non-recursive handle
per distinct file-panel directory, at most 100. Successful navigation commits
update the watched set; closing or converting panels releases obsolete roots.
Failed roots stop once and are not retried by ordinary status updates. A single
warning per launch explains Ctrl+R manual refresh from a file panel. Successful
watch events do not write logs, preventing feedback even with unnamed native
notifications or a symlink alias of runtime state. Template lookup now uses the
same package-root-aware asset resolver as Doctor and never substitutes cwd files.

The actual packed CLI passed the new keyboard smoke in a temporary, home-like
fixture with **180 nested project directories** and a **128-file-descriptor
limit**. It verified normal Welcome and 121 built-ins, Space, Tab, arrows, F2,
Esc, Ctrl+B, F3, F4/fullscreen-back, F11, F10, live shallow file refresh and a
clean confirmed exit without `EMFILE`/`ENOSPC`. This is PTY/software evidence,
not physical keyboard, provider or Codex Micro acceptance. The fixture is
`tests/built/tui-startup-smoke.mjs`, invoked by the packed-install verification.

Unit/integration regressions additionally cover root deduplication/capacity,
navigation callbacks, watch failures and stale callbacks, no self-log feedback,
source/installed template layouts and rejecting workspace template fallbacks.
Restart after upgrading and repeat the key sequence in the intended terminal.
Do not claim 0.1.7 is published until the registry has been checked; previous
automated test counts above remain historical checkpoints.

### 0.1.8 deep release QA

The first local 0.1.8 candidate passed **1,318 application tests across 104 files**,
**28 Python bridge fixtures**, typechecking, development-watch cleanup,
production build and built/packed CLI checks. A current `npm audit` returned
zero advisories. Consult CI and registry evidence for the exact release; these
counts are not proof of hardware or live-provider acceptance.

The subsequent terminal-redraw fix adds 19 regressions, bringing application
coverage to **1,337 tests across 105 files**. It must pass the same complete
release gate; the 50 ms scanner assertion uses a controlled clock, not a live
provider benchmark.

Four reproduced issues have dedicated regressions:

- Erasing a complete terminal row left its incoming soft-wrap link attached to
  unrelated old text. The new visible header was not recognised until a later
  repaint. A Claude-style synthetic repro now reaches the first scheduled grid
  scan at 50 ms with default settings, without later output, scrolling or
  resizing. Whole-row erases break obsolete links; partial edits, real wrapped
  headers and replay suppression stay covered. This is detection evidence, not
  a provider response-time guarantee or an exact raw trace of the user's CLI.
- A watcher/layout refresh during a slow explicit folder change could reload
  the old path and cancel navigation. Refresh now shares the active navigation;
  newer explicit navigation wins, hidden-file toggles keep the intended target,
  and late reads cannot commit into a destroyed panel.
- A slow Markdown-editor load left the file list focused while a modal was
  active. The loading editor now owns input immediately and accepts Esc/Ctrl+Q;
  a late successful or failed read cannot replace a newer dialog.
- Vim exiting in the background could restore a file panel over an open agent
  picker, leaving the picker visible but unable to receive keys. Panel
  replacement preserves modal focus and updates its return-focus destination.

`tests/integration/deep-keyboard-qa.test.ts` exercises all F1–F12 actions,
dialog resize/cancellation, repeated shortcut bursts, delayed editor reads and
the exact Vim-exit restoration callback. `deep-lifecycle-qa.test.ts` covers
navigation/refresh ordering, filters, failure, destruction and refresh bursts.

The packed gate now also runs `tests/built/tui-stress-smoke.mjs`: 100 panels in
both themes; P100 navigation and fullscreen; 80×24 and 200×60 resizing; closing
P50 without renumbering P100; allocating fresh P101; and default-No quit. A
separate normal launch starts twenty synthetic local Node agents through F2/N,
then uses F2/P to inject into all twenty, including hidden panels. Receipts
verify all children are ready, no automatic protocol was sent, and each receives
one complete explicit injection. Confirmed quit must terminate every child and
leave saved configuration unchanged. No conference/demo mode is used.

### Required gate before another npm publication

1. Reproduce a reported failure before fixing it; add a regression and complete
   independent code review before and after material changes.
2. Run `npm run verify` on the final source, including the packed actual-PTY
   keyboard and stress tests. Run a current dependency advisory check.
3. Require all macOS/Linux, Node 22/24 CI checks on the exact reviewed head.
   Do not treat a source-only test or a passing `--version` as TUI acceptance.
4. Inspect the final tarball, its runtime assets and exclusions; record its
   checksum. Keep presentations, credentials and private capture/dataset rows
   out of both the product commit and the package.
5. Publish only the reviewed candidate, then verify the registry version,
   `latest` tag and integrity against that tarball. Reinstall the public package
   and repeat normal keyboard startup from the intended working directory.

Live model availability, model compliance and physical Codex Micro controls
remain separate acceptance checks. Passing local synthetic transports or the
offline bridge suite is not evidence that those external systems were tested.

## Feature coverage

| Area | Automated evidence |
| --- | --- |
| CLI and packaging | Help/version, doctor, launch-option validation, runtime assets, dataset commands without UI imports, clean packed installation and actual low-descriptor-limit TUI keyboard/template smoke |
| Configuration and adapters | Saved/launch-only precedence, malformed profiles, argument/environment handling, command discovery, OpenCode and synthetic Pi/APEX fixtures |
| Workspace and navigation | Stable IDs, 1–100 panel limits, paging, density, fullscreen/back, cloning, ordering, closing, navigator, real Blessed input and resize |
| Bulk agent launch | 10/16/20 launch logic, 16 independent local PTYs, capacity rejection, unchanged existing sessions, cancellation, startup failures, hidden-panel geometry |
| Bulk protocol setup | F2/P explicit subset/all selection, default-No confirmation, 16 real local PTYs receiving complete distinct-key instructions, no modal-key leakage, hidden stable IDs, stale-session/input-lane races, skip-already-armed, cancellation and shutdown |
| Dialogs and overlays | Enter/Return shielding, keyboard and mouse isolation, cancellation, owner teardown, immediate reopening, focus restoration |
| File browser and editor | Sorting, selection, preview, regular-file/symlink checks, copy/move/delete identity checks, atomic saves, locks and metadata preservation |
| File auto-refresh | Shallow native roots bounded by panel capacity, navigation reconciliation, failed-watch suppression, stale callbacks and no runtime-log feedback |
| Terminal lifecycle | UTF-8/ANSI rendering, PTY resize, restart/replacement, input forwarding, bounded termination and owned-child cleanup |
| Commander Protocol | SEND/REPLY/BROADCAST/STATUS/QUERY, session capabilities, target identity, reply windows, sequence/footer parsing, redraw and resize replay fixtures, chunk boundaries, payload bounds and Activity |
| Demo and templates | Two-agent deterministic offline collaboration, failure/retry cleanup, template catalogue and protocol preparation |
| Capture and datasets | Explicit launch consent, private storage, redaction, crash/incomplete detection, review-gated export, conversational schema, provenance and split isolation |
| Codex Micro | Offline native-bridge parsing, connection epochs, sole-reader ownership guards, decision leases and keyboard fallback behavior |
| Documentation and release | Shortcut/protocol consistency, adapter/template counts, version/license claims, release versus source separation |

Unit tests model edge conditions; integration tests exercise actual Blessed
input and/or local PTYs. Neither is a live-model benchmark. macOS metadata tests
and Linux behavior differ; unsupported platform-specific assertions are skipped
explicitly, not counted as platform validation.

## Confirmed findings addressed

- **Confirmation ownership:** a queued approval could survive owner cancellation,
  and deferred cleanup could remove the shield belonging to a newly opened
  dialog. Cancellation now wins and cannot release a newer modal.
- **Panel navigator:** reopening F11 could immediately close it, and the closing
  Enter/Return pair could reach the previous terminal. Opening/closing dispatch
  is shielded and owner cancellation overrides a queued selection.
- **Information dialogs:** Help and Logs could reopen on their own close
  shortcut, while Enter in Help/Protocol could reach the background terminal.
  The shield now remains active through the complete closing key dispatch.
- **Capture credentials:** quoted keys, spaces/escapes in quoted values, and long
  bare values could leave credentials in recorded content. A bounded scanner
  removes complete recognized values. Existing captures/exports are **not**
  retroactively sanitized; review them again before use. Redaction remains
  best-effort, not a privacy guarantee.
- **Protocol fragmentation:** a long single-line body could acquire artificial
  newlines at PTY chunk boundaries. Buffering preserves real line boundaries and
  fails closed on oversized incomplete input.
- **Protocol limits:** visible-grid and scrollback-tail scanning could bypass
  configured body byte/line limits. All scanning paths enforce the same limits;
  oversized blocks are not routed as truncated payloads.
- **Final terminal output:** complete protocol output immediately before a
  natural process close could be lost before the scheduled scan. Final output
  is reconciled while the closing session is still current; replacement,
  capability and target-session guards remain required.
- **Special-file reads:** preview and editor lock checks could block opening a
  FIFO before checking its type. Nonblocking opens retain regular-file and
  identity checks and do not alter the rejected special file.
- **Startup cancellation:** asynchronous directory initialization could resume
  resource setup after disposal. A disposed application cannot restart, and
  cancelled startup does not install new watchers or input bridges.
- **Theme lookup:** inherited object-property names could resolve to invalid
  themes. Only own theme entries are accepted; other names use Classic Blue.
- **Development dependencies:** patched the test/build dependency graph,
  retaining the runtime dependency ranges and package version. The scoped
  esbuild override is explained in
  [contributor guidance](https://github.com/lech-kalinowski/agents-commander/blob/main/CONTRIBUTING.md).

## Manual acceptance before a presentation or release

1. In the intended terminal, run doctor and resolve runtime/PTY failures. Try
   both themes, resize, switch panels, toggle F4 twice, and cancel dialogs.
2. Run `node dist/bin/agents-commander.js --demo`. Confirm the launch, observe
   both roles, and inspect F12 Activity. Cancel quit once, then quit and confirm
   that Commander restores the terminal.
3. With authorized provider credentials, launch one intended CLI/profile and
   verify authentication/model output. Then try F2 → profile → N → 16 → Enter
   and confirm the actual number of ready sessions. Sixteen means sixteen new
   terminals; existing panels remain. Shared profiles/directories are not
   isolated worktrees or sixteen distinct orchestration roles.
4. Enable protocol in the intended live sessions and exercise a bounded
   SEND/REPLY/BROADCAST/STATUS/QUERY scenario. ACK means admission/delivery as documented,
   **not** model completion or correctness; inspect per-target Activity.
   Use the current injected sequence format, and complete the redraw checks
   below before treating a recording as a reliable backup.
5. For Codex Micro, follow [the hardware guide](codex-micro.md), including the
   native input checklist, ChatGPT conflict/ownership checks, disconnect/reconnect
   and decision expiry. Keyboard fallback cannot establish device identity.
6. For real training data, separately review rights, privacy, context and quality
   before approving export. Structural validation does not constitute human
   approval or prove that an adapter will train well.

The automated pass does not establish live APEX/provider availability, model
reasoning quality, physical USB/Bluetooth operation, every terminal emulator,
or a successful LoRA training run. No model training, npm publication, controller
firmware flashing or real-data bulk approval is part of this QA workflow.

### Protocol replay acceptance — added in 0.1.6, not 0.1.5

Start the ordinary application with `npm start` from the source checkout after
building. Use synthetic agents first, then an authorized bounded live task; do
not ask a model to execute destructive work just to test replay suppression.
Inject a fresh protocol into each intended running session. New instructions
use a counter starting at 1, incremented across all five verbs with identical
key/number suffixes on the header and END footer.

1. Send one directed message and record the Activity count and route identity.
   Let the message leave the visible viewport, wait longer than the configured
   short deduplication interval, and bring that history back into view. The old
   command must not create another delivery.
2. Toggle F4 fullscreen/back and change terminal dimensions after the exchange.
   Redraw the same sequenced command with different wrapping. Its original
   sequence must still be rejected, with no extra Activity route.
3. Send an intentionally identical new message with the next sequence. It must
   remain a distinct action; reusing an old sequence with a changed body, verb,
   or target must not create another action. Check STATUS/QUERY feedback too,
   because those commands are not stored in Activity.
4. Verify repeated known input/instruction echoes never route. A mismatched
   footer must not complete a sequenced command. Reject zero, leading-zero,
   negative, fractional, non-decimal and unsafe integer sequence forms.
5. With local fixtures, check unseen out-of-order numbers inside the 4,096-number
   window, rejection below the window floor, legacy once-per-session behavior,
   and fail-closed replay-storage saturation with its panel-header warning.
   Verify an actual new process starts fresh and stale-process output remains
   ignored. Explicit fresh-capability injection must reset the counter while
   rejecting old-key output; F2 → P must still skip already-armed sessions.
   Merely resizing must not reset history.

Targeted fixtures are `tests/unit/protocol-sequence.test.ts` and
`tests/unit/terminal-protocol-replay.test.ts`, alongside the existing protocol,
stream-boundary and orchestration tests. Run `npm run verify` for the exact
source revision; previous checkpoint counts above do not certify this change.
Live acceptance additionally requires inspecting actual model output and every
route, not merely a successful recording script exit. Legacy markers without a
sequence cannot disambiguate hard-reflowed text or intentional identical
repeats; document that limitation rather than treating it as exactly-once
delivery. No synthetic pass proves compliance by every CLI or model.
