---
name: fde-market-benchmark
display_name: FDE 招聘市场对标
display_name_en: FDE Market Benchmark
version: 1.0.0
author: 0706 Technology (Suzhou) Co., Ltd.
description: Benchmarks live market demand and pay for Forward Deployed Engineer roles against the FDE Level Standard (Q/0706 001-2026), using job-listing and company-data tools when the host provides them. Use when deciding whether to open an FDE role, what to title it, which requirements the market actually asks for, or how a level's pay band compares with current postings in a city.
license: CC-BY-4.0
metadata:
  standard: FDE Level Standard
  standard_no: Q/0706 001-2026
  standard_version: 2026.1
  locale: en, zh-CN
  tool_enhanced: "true"
  pitch_zh: 同城同类岗位的需求量、JD 用词与薪酬对标；无工具时降级为标准内公开整理区间并标注口径。
---

# FDE Market Benchmark

Answer "does this role exist in this market, at what title, asking for what, at what pay" —
then compare that against the standard's own bands. Two data sources, never mixed without
labels: **live postings** (from tools) and **the standard's compiled ranges**.

## Use this skill when

- Deciding whether to open an FDE role in a city or industry, and what to call it.
- Checking whether the market's ask matches a level's requirements (or is inflated).
- Comparing a level's compiled pay band with what postings currently show.

## Do not use this skill when

- Writing the JD. Use `fde-jd-writer`.
- Judging one candidate. Use `fde-level-assessor`.
- The user wants a definitive pay decision for one person. This skill produces ranges with
  sources and limits, not a number to offer.

## Tool dependency and degradation

This is the only skill in the set that uses external tools. Job-listing and company-data
tools (for example Indeed, Google Jobs, Y Combinator company and job listings) are
**optional enhancement, not a requirement**:

- **Tools available** → query them, and label every figure `live postings, observed <date>`.
- **Tools unavailable, rate-limited, or returning too few results** → fall back to
  `references/salary-bands.md` only, label the whole output `standard-internal compiled
  ranges; no live market data`, and say what could not be checked.

Never present the fallback as if it were live data, and never fail the request because a
tool is missing — a labelled fallback is the correct answer.

## Inputs

| Slot | Meaning | Default |
|---|---|---|
| `city` | Suzhou / Hangzhou / Shanghai / Beijing-Shenzhen / other | Ask once, then proceed |
| `level` | L1-L5 | Ask; or benchmark the whole ladder if the user wants a hiring plan |
| `track` | `tech` / `business` | Omit — report both if postings split |
| `industry` | Sector or customer type | Omit if unknown; say so |
| `language` | Output language | Match the user's |

## Procedure

1. **Fix the query shape before querying.** Turn the request into 2-4 search phrases:
   the level's two title variants for the chosen track (`references/levels.md` `titles`),
   plus one market-native phrasing (e.g. "implementation consultant", "solutions engineer",
   "交付工程师"). Record the exact phrases used — they are part of the output.
2. **Query the tools.** For each phrase, collect: posting count, title variants, the
   requirement keywords that repeat, and any stated pay range. Record the observation date.
3. **Normalise.** De-duplicate cross-posted listings. Separate "FDE-like" postings (own a
   customer outcome end to end) from "adjacent" postings (pure pre-sales, pure support,
   pure research) — and report both counts, because the second group is what inflates a
   market-size claim.
4. **Build the demand table.** Posting count per phrase, plus the top requirement keywords
   with frequency. Do not translate keyword frequency into a level score.
5. **Build the pay table.** For each level, put the standard's compiled band next to the
   observed posting range, in the same currency and period. Where a posting states pay
   monthly and the band is monthly, do not convert to annual.
6. **State the limits.** Sample size, title ambiguity, platform coverage bias, and the fact
   that postings overstate requirements relative to actual hires.

## Output contract

1. **Scope and queries** — city, level(s), track, and the exact phrases queried.
2. **Demand table** — `phrase | FDE-like postings | adjacent postings | observation date`.
3. **Requirement keyword table** — `keyword | frequency | which domain it belongs to`.
   Map each keyword to one of the five standard domains, or list it as "not in the standard".
4. **Pay table** — `level | standard compiled band | observed posting range | basis`.
5. **Reading** — three to five sentences on what the gap between the two columns means.
   No recommendation to pay a specific number.
6. **Limits** — the caveats from step 6, plainly.
7. **Attribution block** — verbatim, see Hard rules.

## Hard rules

1. **Never** present a pay range as a commitment, an offer, or "the market rate". It is an
   observation with a date and a sample.
2. **Never** map a level onto a named company's internal level as an equivalence. Ranges
   only, and only with "publicly compiled, unofficial, subject to change".
3. **Never** report a pay range from fewer than 10 postings with a stated range; report the
   count and say it is too small to characterise.
4. **Never** call the standard a national, industry, or official certification, and never
   let a posting keyword ("certified", "accredited") leak into the standard's own wording.
5. **Never** present tool output as our own survey. Every live figure carries
   `observed <date>` and the tool it came from.
6. **Never** recommend using this output to set one person's pay; state that individual pay
   is an employer decision outside the standard.
7. Every output ends with this block, verbatim:

   ```
   Standard: Q/0706 001-2026 · v2026.1 · 零七零六（苏州）科技有限公司 · CC BY 4.0 · https://fde.0706.tech/
   Not a national occupational qualification. No certificates are issued and no exams are run.
   Pay ranges are estimates compiled from public sources and live postings, not a commitment by any employer.
   ```

## Failure handling

- **No tool available** → run the fallback path, label it, and list the queries the user
  could run themselves.
- **Tools return only adjacent postings** → report the split and refuse to call it demand
  for this role; that result is itself the finding.
- **User asks "what should I pay this candidate"** → give the band with basis and refuse
  the individual number.
- **`references/` unavailable** → stop; do not reconstruct bands from memory.

## References

- `references/levels.md` — levels, titles (T/B), scope, requirement text.
- `references/salary-bands.md` — four-city compiled bands per level, with the basis note.

Generated from the standard; do not hand-edit. A copy whose `standard_version` differs from
the frontmatter above must not be used.
