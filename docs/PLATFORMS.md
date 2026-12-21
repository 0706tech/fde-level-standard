# Distribution platforms

One source (`skills/*/SKILL.md`), several projections. Nothing is hand-maintained per channel;
`node scripts/build-skills.mjs --pack --target <channel|all>` produces every artefact below.

> Facts on this page carry a source and an observation date. Anything in "Unverified" is **not**
> to be quoted in public material until checked against the platform's own documentation.

## Matrix

| Channel | Artefact | Build target | Submission entry | Paid capability | Status |
|---|---|---|---|---|---|
| Agensi | `SKILL.md` + attachments, ZIP per skill | `agensi` | agensi.io/sell creator console | 70% to seller, $3.50 payout minimum, USDC on Solana outside Stripe regions | **Listed (free)** |
| Claude Marketplace | plugin bundle (skills + optional MCP, hosted on GitHub) | `claude` | `claude.ai/directory/manage` (self-serve portal opened 2026-09-25) | not stated on public pages — unverified | **Next** |
| Doubao Open Platform | Skill folder: `SKILL.md` (required), `scripts/`, `references/`, `assets/` | `doubao` | Open Platform → Skills → public listing | not stated — unverified | **Planned** |
| Coze | Skill package (ZIP) or GitHub link | `coze` | Coze skill store → apply for listing qualification → publish | paid listing supported; revenue share ~70% per third-party report — unverified | **Planned** |
| OpenAI | Apps SDK app (MCP server + optional UI) | — | Developer platform submission (automated checks + human review) | limited monetisation | **Skeleton only** |
| Gemini CLI | `gemini-extension.json` + `GEMINI.md` + MCP | `gemini` | public Git repository (`gemini extensions install <repo>`) | none | **Skeleton only** |
| WorkBuddy (Tencent) free | Skill package (ZIP), projected frontmatter | `workbuddy-free` | developer registration + identity check → ZIP upload → review (official SLA 7 working days) | free only; cannot be converted to paid later | **Phase 2, first batch** (verified 2026-12-21) |
| WorkBuddy (Tencent) paid | Separate paid SKU, generated from same source | `workbuddy-paid` | after revenue activation (identity check + WeChat signing) → upload ZIP → review | one-time or monthly; paid assets encrypted and cloud-run; 7-day refund rule | **Phase 2, first batch** (verified 2026-12-21) |
| Qianwen Office | Skill via open.qwenwork.cn ecosystem platform | `doubao` layout as base | developer registration → submit Skill / Connector / Expert kit / App / Agent SDK | unverified | **Phase 2, first batch** (verified 2026-12-21) |

## Build

```bash
node scripts/build-skills.mjs --pack --target all
# dist/skills/agensi/<slug>.zip        (ZIP per skill)
# dist/skills/claude/<slug>/...        (+ dist/skills/claude/.claude-plugin/plugin.json)
# dist/skills/doubao/<slug>/...
# dist/skills/coze/<slug>.zip
# dist/skills/gemini/gemini-extension.json
```

Every target goes through the same whitelist (`ALLOWED_PACK` / `FORBIDDEN_PATH` in the script):
`engine`, `weights`, `bank`, `report` paths are rejected, and only `SKILL.md` + `references/` may be packed.

## Channel notes

- **Agensi** — skills are not downloadable and the listing page does not expose files; the only
  branding surface is the attribution line at the end of an output. Treat it as distribution and
  authority, not as a traffic funnel.
- **Claude Marketplace** — submit a plugin bundle hosted on GitHub, or a remote MCP connector.
  The manifest field set is a template here; **backfill from the portal's validation errors** on
  first submission.
- **Doubao** — the skill folder layout is isomorphic to Anthropic's. External APIs must not be
  exposed directly in a skill: they have to go through an approved MCP or registered tool. The
  `fde-market-benchmark` skill already degrades to the standard's compiled ranges without tools,
  which is the variant to submit there.
- **Coze** — a listing qualification application is required before publishing to the store; the
  publisher needs an enterprise account and a payout account.
- **OpenAI / Gemini** — both need a different artefact (an MCP server / an extension manifest).
  Neither offers a usable revenue path today, so only the `gemini` manifest skeleton ships.

## Unverified (do not quote publicly until checked)

1. Claude Marketplace: exact manifest file name/fields; commission or payout terms; whether a
   remote MCP connector is required alongside the bundle.
2. Doubao: review SLA; whether paid skills exist; whether an enterprise entity is required.
3. Coze: revenue share (third-party reports say ~70%); qualification document list; review SLA.
4. WorkBuddy: platform service fee (third-party articles say 1%, not official) and exact Skill manifest fields (naming uniqueness, folder depth, character limits, avatar spec, three-part version, bilingual i18n).
5. Qianwen Office: submission form fields, review SLA, monetisation and revenue share, and whether an enterprise entity is required.
   (Both platforms' submission entries were **verified on 2026-12-21**; only the details above remain unverified.)
6. OpenAI: current monetisation options for listed apps.

## Maintenance

| Action | Effort |
|---|---|
| Re-pack and re-upload Agensi (3 ZIPs) | ~15 min |
| Push to GitHub (Claude bundle) | ~5 min |
| Re-upload Doubao (3 skills) | ~20 min |
| Re-upload Coze (3 skills) | ~20 min |

Revisit the **Unverified** list quarterly; do not add a channel without an owner for the refresh.
