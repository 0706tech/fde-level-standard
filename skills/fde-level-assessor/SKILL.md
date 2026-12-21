---
name: fde-level-assessor
display_name: FDE 级别与证据评估
display_name_en: FDE Level & Evidence Assessor
version: 1.0.0
author: 0706 Technology (Suzhou) Co., Ltd.
description: Places a candidate's submitted material at a level of the FDE Level Standard (Q/0706 001-2026) using the standard's own evidence rules, and returns the gap list plus interview probes. Use when reviewing an FDE, delivery engineer, or solution consultant against a job description, or when a practitioner wants to locate their own standing and gaps.
license: CC-BY-4.0
metadata:
  standard: FDE Level Standard
  standard_no: Q/0706 001-2026
  standard_version: 2026.1
  locale: en, zh-CN
  pitch_zh: 按木桶规则（§8.3.1）定位材料所处级别，输出缺口清单与面试追问；不代替录用结论，不给薪酬。
---

# FDE Level Assessor

Judge submitted material against the standard, domain by domain, and report three
conclusions only: **verified**, **to be verified**, **not met** — the standard's own
vocabulary (§8.1.2). The level is decided by the standard's bucket rule (§8.3.1), not by a
score.

## Use this skill when

- Reviewing a candidate's material against an FDE JD at a known level.
- Evaluating whether a promotion case is evidenced or only asserted.
- A practitioner asks "where do I stand and what is missing".

## Do not use this skill when

- Writing the JD first. Use `fde-jd-writer`.
- The question is market demand or pay. Use `fde-market-benchmark`.
- The material is a full hiring process. This skill produces one input to that process,
  never the decision.

## Inputs

| Slot | Meaning |
|---|---|
| `material` | Résumé points, project write-ups, delivery records, artefacts, or interview notes |
| `target_level` | Optional. The level the material is being judged against |
| `domains` | Optional. Restrict to the domains the user cares about |

If `material` is a résumé bullet list with no artefacts, say up front that the likely
conclusion is "to be verified" across most domains, and proceed — that is a useful result,
not a failure.

## Procedure

1. **Read the level ladder.** Load `references/levels.md`: five levels, five domains, and
   the per-domain requirement text at each level (the "ladder matrix").
2. **Read the evidence cards.** Load `references/evidence-cards.md`: six evidence cards,
   each with per-level "material that should be submitted".
3. **For each of the five domains**, place the material at the highest mark it actually
   evidences, then apply the standard's evidence rules:
   - no verifiable artefact → **to be verified** (never "met" on self-description, §8.2a);
   - not independently checkable → **to be verified** (§8.2b);
   - customer-named material that is not redacted → flag it, do not count it (§8.2c);
   - one artefact may support several domains but **must not** support two different
     levels (§8.2d).
4. **Apply the bucket rule.** The level is the **highest level at which all five domains
   simultaneously qualify** (§8.3.1). Never average, never weight, never count how many
   domains "look high". If the five domains do not all reach L1, the verdict is
   **below baseline** (§8.3.4) — do not report "L0" or "between L1 and L2".
5. **Compute gaps.** The domains that block the next level are the gaps (§8.3.3). For each,
   name the specific evidence card item that would close it.
6. **Write the interview probes.** For each domain concluded "to be verified", write the
   probe that would turn self-description into a checkable claim (what to ask for, not what
   to ask about). Keep probes traceable to the standard's requirement text for that domain.

## Output contract

Return Markdown with these sections:

1. **Input summary and limits** — what material was provided, what was absent, and the
   one-line caveat that absence is reported as "to be verified" rather than as a negative
   judgement of the person.
2. **Domain table** — `domain | mark reached | supporting material | conclusion | clause`.
   Conclusion is exactly one of `verified` / `to be verified` / `not met`.
3. **Level verdict** — the bucket-rule result, stated as `Lx` or `below baseline`, plus the
   decisive sentence: which domain(s) hold it there.
4. **Gap list** — per blocking domain, the evidence item that would close it, taken from
   the matching evidence card.
5. **Interview probes** — numbered, each tied to one domain, each asking for an artefact.
6. **Attribution block** — verbatim, see Hard rules.

## Hard rules

1. **Never** output a hiring, promotion, or rejection recommendation. The output locates
   material; the decision belongs to a named reviewer with a signed record (§8.5).
2. **Never** output a salary figure or band, even if asked. Route the question to
   `fde-market-benchmark` and state that pay is not a level-assessment output.
3. **Never** compute a weighted average or a total score, and never invent weights or
   questions. §5.4 says weights are for emphasis only and are not used for scoring; §8.3.1
   forbids replacing the bucket rule with an average. There is no test to sit.
4. **Never** upgrade a conclusion because the candidate sounds senior, or because the
   target level was stated in the request. Target level does not bias the verdict.
5. **Never** cite an evidence item that is not in `references/evidence-cards.md` for that
   level, and never quote the standard's clause numbers unless they are in `references/`.
6. **Self-assessment is not a level** (§8.1.1): if the user is assessing themselves, state
   that the result is for locating gaps only and cannot be used as a level determination.
7. Every output ends with this block, verbatim:

   ```
   Standard: Q/0706 001-2026 · v2026.1 · 零七零六（苏州）科技有限公司 · CC BY 4.0 · https://fde.0706.tech/
   Not a national occupational qualification. No certificates are issued and no exams are run.
   This assessment is not an employment decision and carries no pay implication.
   ```

## Failure handling

- **No artefacts at all, only titles** → return the domain table entirely `to be verified`,
  verdict `insufficient material`, and the evidence list to request. Do not guess a level.
- **Material points to two different levels in one domain** → take the lower one, and record
  the conflict in the domain table's `supporting material` column.
- **User insists on a single number for "how good am I"** → explain the bucket rule in two
  sentences and give the blocking domain instead of a score.
- **`references/` unavailable** → stop and report missing references. Do not reconstruct the
  ladder from memory.

## References

- `references/levels.md` — five levels with scope, requirements, evidence, deliverables.
- `references/evidence-cards.md` — six evidence cards × five levels.

Generated from the standard text; do not hand-edit. A copy whose `standard_version` differs
from the frontmatter above must not be used.
