<!-- GENERATED FILE — do not edit. Source: standard/ + schema/levels.json. Rebuild: node scripts/build-skills.mjs -->
# The two delivery tracks (T / B)

### tech — 技术交付通道

以系统构建、数据接入与评估调试为主线，对「能不能跑通、跑稳」负责。

### business — 业务交付通道

以行业认知、场景定义与价值证明为主线，对「该不该做、做成没做成」负责。

## Domain weights (§5.4)

| Domain | T (tech) | B (business) |
|---|---|---|
| 业务认知 (`business`) | 3 | 5 |
| 场景工程 (`scenario`) | 3 | 5 |
| AI 技术与调试 (`ai`) | 5 | 2 |
| 交付保障 (`delivery`) | 3 | 4 |
| 交付工程化 (`engineering`) | 5 | 3 |

**Weights select emphasis only.** They are not used to compute a total score (§5.4 note),
and the level is decided by §8.3.1. In a JD, use weights to order the requirement sections
highest-first; never print the numbers.

## Choosing a track

- The role reads as *build it and keep it running* (systems, data access, evaluation,
  debugging) → `tech`.
- The role reads as *decide whether to do it, define it, prove the value* (industry
  mechanism, scenario definition, value evidence) → `business`.
- Both tracks share one ruler: same responsibility radius and the same pay band at a given
  level (§5.1.3). Never present one track as senior to the other at the same level.
