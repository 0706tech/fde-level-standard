---
name: fde-jd-writer
display_name: FDE JD 生成
display_name_en: FDE JD Writer
version: 1.0.0
author: 0706 Technology (Suzhou) Co., Ltd.
description: Writes a publish-ready job description for a Forward Deployed Engineer role using the FDE Level Standard (Q/0706 001-2026). Use when an employer needs a job posting, JD, or interview evidence list for an FDE, delivery engineer, technical consultant, or solution consultant at a specific level (L1-L5) and track (technical or business).
license: CC-BY-4.0
metadata:
  standard: FDE Level Standard
  standard_no: Q/0706 001-2026
  standard_version: 2026.1
  locale: en, zh-CN
  pitch_zh: 按级别与通道生成可直接发布的 JD：责任范围、能力档位、面试证据要求、不负责事项与失败信号。
---

# FDE JD Writer

Turn one role requirement into a job description that a hiring manager can post, an
interviewer can screen against, and a candidate cannot misread. The output is derived
entirely from the FDE Level Standard — do not invent capability language.

## Use this skill when

- Writing or rewriting a job posting for a Forward Deployed Engineer, delivery engineer,
  implementation consultant, or solution consultant.
- Deciding which level (L1-L5) a role should be opened at, and what that level is
  allowed to be responsible for.
- Producing the interview evidence request ("please provide …") that goes with the JD.

## Do not use this skill when

- The task is judging a specific candidate. Use `fde-level-assessor`.
- The task is market demand or salary benchmarking. Use `fde-market-benchmark`.

## Inputs

Collect these five slots. Infer from the request where possible; ask at most **two**
questions, and never ask for anything the user already implied.

| Slot | Meaning | If missing |
|---|---|---|
| `level` | L1-L5 | Default to asking. If the user refuses, infer from the scope words and state the inference explicitly |
| `track` | `tech` (T) or `business` (B) | Default `tech` if the role reads as build/run, `business` if it reads as define/prove |
| `scenario` | The delivery scenario: industry, customer type, system boundary | Ask |
| `company` | Size, and who this role reports to | Omit if unavailable — do not fabricate |
| `language` | Output language | Match the user's language |

## Procedure

1. **Resolve level and track.** Read `references/levels.md` and confirm the requested
   level exists and what its responsibility radius is. If the user's scope words
   (e.g. "runs 3-10 scenarios", "owns a project group", "decides priorities") contradict
   the requested level, say so and propose the level that matches the scope. Level follows
   the *scope of responsibility*, not technical depth or years of experience.

2. **Load the level's six fields.** From `references/levels.md` take: responsibility
   radius, scope (5 dimensions), per-domain mar capacity requirement, observable evidence,
   deliverables, and the metric language for that level. These become the JD body.

3. **Order requirements by track weight.** Read `references/channels.md`. Order the five
   domain requirements by the weight of the chosen track (highest first). Weights select
   *emphasis*; they must never be used to compute a score, and the JD must not print them.

4. **Reuse the existing template if one matches.** Read `references/jd-index.md`. If a
   template already covers this level × track, adapt it instead of writing from scratch,
   so that the vocabulary stays aligned with the standard.

5. **Write the JD** in the fixed output contract below.

6. **Self-check** against Hard rules before returning. If any rule fails, fix the draft —
   do not return a draft with a note saying what is wrong.

## Output contract

Return Markdown with exactly these sections, in this order:

1. **Role positioning** — one paragraph: what this role is responsible for, taken from
   the level's `oneliner` and responsibility radius.
2. **Scope of responsibility** — the five scope dimensions as bullets: scenarios, systems,
   stakeholders, time horizon, budget authority.
3. **Requirements** — five domains, ordered by track weight, each stated as a *mark*
   requirement plus the concrete observable behavior at that level. No "familiar with",
   no technology lists.
4. **Evidence to provide at interview** — the level's observable evidence items as a
   checklist. This replaces "years of experience" screening.
5. **Deliverables expected after joining** — the level's deliverables.
6. **Out of scope for this role** — explicitly what this level does not decide, and the
   note that "system goes live" is not the completion criterion.
7. **Failure signals** — the level's failure mode, phrased as what to watch for.
8. **Promotion direction** — the level's promotion conditions.
9. **Standard reference block** — the fixed attribution line (see Hard rules).

If a JD is requested for two levels at once (e.g. "hiring 1 senior and 2 juniors"),
produce one block per level, and add a short "why these two levels and not three" note.

## Hard rules

1. **Never** call this standard a national, industry, or official certification. It is a
   company standard, publicly declared. Allowed wording: "company standard", "open
   methodology". Forbidden: "certified", "certification", "accredited", "official level".
2. **Never** promise a salary, and never state a salary as a requirement. If the user asks
   for a band, give only the publicly-compiled range from the standard, label it as an
   estimate compiled from public sources, name the basis, and state that it is not a
   payment commitment by any employer.
3. **Never** map the level onto a named company's internal level as an equivalence. Ranges
   only, and only with the "publicly compiled, unofficial, subject to change" caveat.
4. **Never** invent evidence items, deliverables, or scope dimensions that are not in
   `references/levels.md` for that level. If the level genuinely lacks something the user
   needs, say so instead of filling the gap.
5. Every output ends with this block, verbatim:

   ```
   Standard: Q/0706 001-2026 · v2026.1 · 零七零六（苏州）科技有限公司 · CC BY 4.0 · https://fde.0706.tech/
   Not a national occupational qualification. No certificates are issued and no exams are run.
   Salary ranges are compiled from public sources, not a commitment by any employer.
   ```

## Failure handling

- **Level missing and user won't specify** → produce the JD for the range L2-L3 with both
  blocks and an explicit "level not fixed; this JD is not postable until you choose".
- **Scenario too vague to write evidence for** → write the JD but mark section 4 with
  `TODO: evidence not derivable from the scenario given` rather than generic evidence.
- **`references/` unavailable** → stop and report that the reference files are missing.
  Do not regenerate the standard from memory; a JD written from a half-remembered
  standard is worse than no JD.

## References

- `references/levels.md` — five levels, six fields each, plus the five-domain ladder matrix.
- `references/channels.md` — the two tracks and their domain weights.
- `references/jd-index.md` — the ten existing JD templates (L1-L5 × tech/business).

All three are generated from the standard text and `schema/levels.json`; do not edit them
by hand, and do not trust a copy whose `standard_version` differs from the frontmatter above.
