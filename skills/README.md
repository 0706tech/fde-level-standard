# Agent Skills for the FDE Level Standard

Three `SKILL.md` packages that let an AI agent (Claude Code, Codex CLI, Cursor, and other
Agent-Skills-compatible hosts) apply this standard inside a real task — writing a job
description, placing submitted material at a level, and benchmarking the market.

These are **derived from the standard**, not a second standard. Every level, mark, scope
dimension, evidence item and pay band comes from `standard/2026/*/standard.md` and
`schema/levels.json`. Nothing here is a certification, and nothing here issues anything.

## Skills

| Skill | Solves | Uses external tools | Level of risk |
|---|---|---|---|
| `fde-jd-writer` | Writes a publish-ready JD for a level × track: responsibility scope, requirement marks, interview evidence list, out-of-scope, failure signals, promotion direction | No | Low — pure generation from the standard |
| `fde-level-assessor` | Places submitted material at a level using the standard's bucket rule, and returns gaps plus interview probes | No | Medium — must never become a hiring or pay decision |
| `fde-market-benchmark` | Live demand, title variants and pay ranges vs the standard's compiled bands | **Yes** (optional — degrades cleanly) | Medium — pay is an observation, never a commitment |

**Why only one skill uses tools:** the standard's own value is that it can be applied
offline, reproducibly, and audited after the fact. Making the two judging skills depend on
a third-party data source would break that and would tie a judgement to a vendor's uptime.
The benchmark skill needs the market, so it takes the dependency — and still answers with a
labelled fallback when no tool is available.

## Install

**Into a host agent's skills directory** — copy the skill folder, e.g.:

```bash
cp -r skills/fde-jd-writer ~/.claude/skills/
```

**From a marketplace** — the packaged ZIPs are produced by `node scripts/build-skills.mjs --pack`
into `dist/skills/`. Upload the ZIP for the skill you want to list. Packaging is whitelisted:
only `SKILL.md`, `references/`, `assets/` ever enter the archive.

## Layout

```
skills/
├── fde-jd-writer/
│   ├── SKILL.md
│   └── references/{levels.md,channels.md,jd-index.md}
├── fde-level-assessor/
│   ├── SKILL.md
│   └── references/{levels.md,evidence-cards.md}
└── fde-market-benchmark/
    ├── SKILL.md
    └── references/{levels.md,salary-bands.md}
```

All files under `references/` are **generated**. Do not edit them: run
`node scripts/build-skills.mjs` after a standard change, then `node scripts/verify-skills.mjs`.
`references/levels.md` appears in all three skills byte-identically on purpose — each package
must stand alone, and the verifier fails if the copies diverge.

## Rules these skills enforce (not suggestions)

1. **Not a national occupational qualification.** No certificate, no exam, no "official
   level". Wording such as "certified" or "accredited" is forbidden in outputs and in
   listing copy.
2. **No pay promises.** Bands are estimates compiled from public sources and live postings;
   they are labelled with a basis and never presented as an employer's commitment.
3. **No equivalence to a named company's internal levels.** Ranges only, with the
   "publicly compiled, unofficial, subject to change" caveat.
4. **No scoring engine, no question bank, no weights.** The level is decided by the
   standard's bucket rule (§8.3.1), not by a weighted average (§5.4). If you are looking for
   a test to sit, this is the wrong repository.
5. **Assessment is an input, not a decision.** A signed review record (§8.5) is what decides.

## Maintenance

| Item | Owner | Cadence |
|---|---|---|
| `references/` regeneration + `verify-skills.mjs` | Maintainer (engineering) | Every standard version bump, before release |
| Marketplace listings (Agensi and any other channel) | Maintainer (product) | Every version bump (re-upload + wait for review), plus quarterly inventory of all channels |
| Skill description wording vs actual behaviour | Maintainer (product) | Quarterly, or on any rejection / complaint |

Standard version bumps are frozen to at most twice a year (see `CONTRIBUTING.md`), so the
listing refresh is bounded work. **If no owner is assigned for the channel inventory, these
listings rot within a quarter** — the quarterly check is the only defence, and it is a
30–60 minute task, not a project.

## Loading on other hosts

Same source, different packaging: `node scripts/build-skills.mjs --pack --target <channel|all>`.

| Channel | Target | Install / submit |
|---|---|---|
| Agensi | `agensi` (ZIP per skill) | upload the ZIP in the Agensi creator console |
| WorkBuddy free | `workbuddy-free` (ZIP per skill, `-free` suffix) | upload after developer registration; free assets cannot be converted to paid |
| WorkBuddy paid | `workbuddy-paid` (ZIP per skill, `-paid` suffix) | upload after revenue activation; one-time or monthly, separate SKU from the free one |
| Claude Marketplace | `claude` (folder bundle + `.claude-plugin/plugin.json`) | submit from `claude.ai/directory/manage` |
| Doubao Open Platform | `doubao` (folder: `SKILL.md` + `references/`) | upload as a Skill, public listing |
| Coze | `coze` (ZIP per skill) | skill store: apply for listing qualification, then upload |
| Gemini CLI | `gemini` (extension manifest skeleton) | phase two, no paid mechanism |

Full matrix, unverified items and refresh effort: [`../docs/PLATFORMS.md`](../docs/PLATFORMS.md).

## Licence

Skill text: **CC BY 4.0** — reuse and adaptation allowed with attribution to the standard.
Name and mark usage is restricted: a derived version must not be called "FDE 职级标准" or a
confusingly similar name, and must not claim to be the official or licensed version
(see [`../TRADEMARK.md`](../TRADEMARK.md)).

Attribution line used by every skill output:

```
Standard: Q/0706 001-2026 · v2026.1 · 零七零六（苏州）科技有限公司 · CC BY 4.0 · https://fde.0706.tech/
```
