<!-- GENERATED FILE — do not edit. Source: standard/ + schema/levels.json. Rebuild: node scripts/build-skills.mjs -->
# FDE Level Standard — level ladder

Standard no. **Q/0706 001-2026** · version **2026.1** · effective **2026-10-31** · licence **CC-BY-4.0**
Publisher: 零七零六（苏州）科技有限公司 · https://fde.0706.tech/

Level follows **scope of responsibility**, not technical depth and not years served.

## The five marks (one-to-one with the five levels)

| key | 名称 | Meaning |
|---|---|---|
| `guided` | 依循 | 有模板或指引时能完成，不需要自己判断 |
| `solo` | 独立 | 没有指引也能独立完成标准情形 |
| `adaptive` | 应变 | 能处理异常与非标准情形，并做出取舍 |
| `systemic` | 系统 | 能把做法固化为机制或标准，供他人照做 |
| `industry` | 行业 | 能影响外部：被同行采纳，或参与标准制定 |

Three hard rules: no two adjacent levels share a mark within one domain; no skipping a
mark; every domain must carry a concrete description at every level.

## The five levels

### L1 · 初级 · keyword 执行 · mark `guided` · responsible for 任务

- One-liner: 在既有框架与模板内，把一件边界清晰的事做对、交干净。
- Step up: 入门基线：从「会用工具」变成「能交干净一件事」。
- Titles: T 初级交付工程师 / B 初级业务分析
- Capability at this level (all five domains): 业务认知 = guided, 场景工程 = guided, AI 技术与调试 = guided, 交付保障 = guided, 交付工程化 = guided

Scope:

- 场景范围: 1 个场景中的单个任务（一个模块、一段流程、一个接口）
- 系统范围: 1 个系统内的 1–2 个模块
- 协作对象: 直接对接一线使用者与导师
- 时间尺度: 天到周
- 预算权限: 不承担预算决策

Evidence to provide (interview material):

- 能独立跑通既有模板，并说明每一步在做什么
- 有失败样例与修复记录（不是只贴成功截图）
- 交接时能说清「哪里最容易出错」

Deliverables expected after joining:

- 可运行的模块或配置
- 启动说明
- 失败样例记录

- Metric language: 任务级耗时与返工次数（分钟/小时口径）
- Promotion: 连续 3 个任务无需返工即可交付 / 能自己判断「这件事该不该暂停并求助」 / 至少 1 份文档被他人直接复用
- Breakthrough: 不做破格。这一级的价值在于基本功，跳过等于把风险留给下一级。
- Common misconception: 把「用过很多工具」当成能力 —— 工具熟练度不等于交付能力。
- Failure mode: 任务做完但交不干净：没文档、没失败样例，第二个人接手就得从头问。

### L2 · 中级 · keyword 独立 · mark `solo` · responsible for 场景

- One-liner: 端到端对一个场景负责：范围、基线、验收、上线后能跑住。
- Step up: 从「交任务」到「对结果负责」—— 开始为一条流程的成败签字。
- Titles: T 交付工程师 / B 场景交付顾问
- Capability at this level (all five domains): 业务认知 = solo, 场景工程 = solo, AI 技术与调试 = solo, 交付保障 = solo, 交付工程化 = solo

Scope:

- 场景范围: 1 个场景全环（从需求到上线后运行）
- 系统范围: 1–3 个系统的数据与接口打通
- 协作对象: 业务负责人 + 一线骨干 + IT/数据
- 时间尺度: 周到月
- 预算权限: 单场景量级，需报批

Evidence to provide (interview material):

- 一份范围卡：场景边界、基线数字、验收动作
- 一套失败样例集（≥20 条），能说清它什么时候会错
- 一次真实流程跑通记录（谁在什么时间用了什么）

Deliverables expected after joining:

- 可运行场景
- 验收单
- 失败样例集
- 运行手册初版

- Metric language: 场景指标（准确率、处理周期、单次耗时、错误率）
- Promotion: 独立完成至少 2 个场景，且有 1 个连续运行 4 周以上 / 能自己定义基线并把验收写成可判断的条件 / 交付物中有 1 件被第二个场景复用
- Breakthrough: 有同等规模场景的完整交付证据（含验收与接管）可跨过任务级考察，但不免除证据评审。
- Common misconception: 把「系统上线」当成交付完成 —— 上线只是开始，跑住才算。
- Failure mode: 场景做完了但没人用：验收写的是功能，不是业务变化。

### L3 · 高级 · keyword 统筹 · mark `adaptive` · responsible for 项目群

- One-liner: 统筹多个场景的组合与资源，把一次攻坚变成可重复的打法。
- Step up: 从「做好一个」到「决定做哪几个」—— 第一次拥有取舍权。
- Titles: T 高级交付工程师 / B 高级场景顾问
- Capability at this level (all five domains): 业务认知 = adaptive, 场景工程 = adaptive, AI 技术与调试 = adaptive, 交付保障 = adaptive, 交付工程化 = adaptive

Scope:

- 场景范围: 3–10 个场景的组合（含优先级取舍）
- 系统范围: 跨系统、跨部门的数据与流程编排
- 协作对象: 部门负责人及以上 + 多方供应商
- 时间尺度: 季度
- 预算权限: 项目群量级，参与预算编制

Evidence to provide (interview material):

- 一份场景组合规划：为什么先做这 3 个、放弃那 5 个
- 一套可重复的评审与运营机制（谁在什么节点检查什么）
- 至少 1 次跨部门冲突的处理记录（含取舍理由）

Deliverables expected after joining:

- 场景组合路线图
- 评审与运营机制
- 架构决策记录
- 可复用资产 ≥2 件

- Metric language: 组合价值（总成本、总工时、合格率、复用率）
- Promotion: 同时统筹 ≥3 个场景且全部达到验收 / 建立了被他人沿用（≥2 次）的机制或资产 / 能在资源不足时做出可解释的取舍，而不是全都做
- Breakthrough: 在单一复杂系统上达成 L4 级资产化成果（被跨项目复用 ≥3 次）可破格，需评审一致通过。
- Common misconception: 把「协调会议多」当成统筹能力 —— 统筹的产出是机制与取舍，不是会议数量。
- Failure mode: 什么都在做、什么都差一点：没有取舍，等于没有优先级。

### L4 · 资深 · keyword 体系 · mark `systemic` · responsible for 组织体系

- One-liner: 设计组织的交付体系：质量门禁、资产化、能力培养，让结果不依赖个人。
- Step up: 从「自己交付」到「让组织能交付」—— 产出从项目变成机制。
- Titles: T 资深交付工程师 / B 场景交付负责人
- Capability at this level (all five domains): 业务认知 = systemic, 场景工程 = systemic, AI 技术与调试 = systemic, 交付保障 = systemic, 交付工程化 = systemic

Scope:

- 场景范围: 跨项目群的体系设计（覆盖 10+ 场景 / 多业务线）
- 系统范围: 平台与工具链（含复用架构与质量门禁）
- 协作对象: 分管领导 / 跨企业合作方
- 时间尺度: 半年到一年
- 预算权限: 体系级，主导编制

Evidence to provide (interview material):

- 一套被执行的交付 SOP 与质量门禁（有检查记录，不是文档摆设）
- 资产库：连接器/模板/评估集的复用数据（复用次数与工时下降）
- 带出至少 1 名能独立负责场景的下级，并有交接验收记录

Deliverables expected after joining:

- 交付体系与门禁
- 资产库与复用指标
- 人才培养路径
- 跨项目复盘机制

- Metric language: 经营口径（资金占用、单位交付成本、资产入表、复用带来的毛利变化）
- Promotion: 体系落地 ≥2 个季度，且交付事故率与返工率有可比较的下降 / 资产复用使同类项目工时下降 ≥30% / 培养出 L2 及以上人员 ≥1 名（有独立交付证据）
- Breakthrough: 在行业层做出被外部采纳的方法论或标准，可直接进入 L5 评审（需外部采纳证据）。
- Common misconception: 把「管的人多」当成体系能力 —— 体系能力看的是「人走了结果还在不在」。
- Failure mode: 制度写得漂亮但没人执行：门禁形同虚设，问题仍然靠能人兜。

### L5 · 专家 · keyword 方法 · mark `industry` · responsible for 行业方法

- One-liner: 方法被行业采用：标准、生态与跨企业迁移，影响的不再是单个组织。
- Step up: 从「组织内有效」到「外部也照做」—— 判定权交给外部证据。
- Titles: T 交付专家 / B 场景专家
- Capability at this level (all five domains): 业务认知 = industry, 场景工程 = industry, AI 技术与调试 = industry, 交付保障 = industry, 交付工程化 = industry

Scope:

- 场景范围: 跨行业方法输出（含标准、教材、开源资产）
- 系统范围: 行业级方法论与平台生态
- 协作对象: 行业组织 / 生态伙伴 / 监管与标准机构
- 时间尺度: 一年以上
- 预算权限: 生态级，涉及对外投入

Evidence to provide (interview material):

- 被外部机构或同行采纳的方法论（有引用、采用或联合发布记录）
- 跨企业迁移的成功案例 ≥2 家（非同一集团内）
- 公开可查的标准、教材、开源资产或行业报告署名

Deliverables expected after joining:

- 行业标准或方法论
- 生态合作机制
- 公开可引用的研究成果

- Metric language: 行业影响（被采纳次数、生态伙伴数、行业口径变化）
- Promotion: 方法被 ≥2 家非同集团企业实际采用并产生可核实结果 / 在行业组织/标准工作中承担实质角色 / 培养出 L3 及以上人员 ≥1 名
- Breakthrough: 本级的判定以外部采纳为准，不接受自证；无外部证据时不评定本级。
- Common misconception: 把「讲得多」当成影响力 —— 影响力看的是别人有没有照着做。
- Failure mode: 方法停留在演讲与文章：没有一家外部企业真正跑通。

## Domain ladder matrix (§7.3)

| Domain | L1 初级 | L2 中级 | L3 高级 | L4 资深 | L5 专家 |
|---|---|---|---|---|---|
| 业务认知 (`business`) | 按现成提纲记录流程与角色，复述时不出错 | 独立跑完一次流程梳理，说清每个环节的输入、输出与责任人 | 识别口径冲突与伪需求，在多部门诉求之间判断真实痛点 | 判断业务线的 AI 适用边界，把判断标准写成可复用的评估清单 | 提出被同行采用的行业问题框架或分类方法 |
| 场景工程 (`scenario`) | 按模板把范围与验收填完整，不擅自扩大范围 | 独立确认范围、量出基线、写出可判断的验收动作 | 对一组场景排优先级并做取舍，说明放弃的理由 | 定义组织的场景准入与验收标准，并让评审照此执行 | 输出被外部引用的场景分类与判定方法 |
| AI 技术与调试 (`ai`) | 按既定脚本复现正常与失败输出，并记录现象 | 建 ≥20 条失败样例集，区分检索问题与生成问题 | 处理模型、数据、工具三者交互导致的复杂故障，并设计兜底 | 建评估与回归机制，把质量做成可检查的门禁 | 提出被外部采用的评估方法或质量指标 |
| 交付保障 (`delivery`) | 按清单同步进展、完成交接，不遗漏已知风险 | 打通数据与权限，说明脱敏与最小必要，推进试用与接管 | 协调多方依赖与变更，控制范围蔓延与成本超支 | 建立数据治理、事故应对与交付质量机制 | 参与行业交付与合规规范的制定或实质讨论 |
| 交付工程化 (`engineering`) | 整理可复用的片段与说明，供他人取用 | 产出 ≥1 件资产（连接器/模板/评估集）并被第二处使用 | 设计资产复用接口，沉淀 ≥2 件并统计复用效果 | 建立资产库与复用指标，让同类项目工时可见下降 | 资产被外部企业采用或开源复用 |

## How a level is decided

§8.3.1 bucket rule: the level is the **highest level at which all five domains
simultaneously qualify**. Never a weighted average, never a count of "how many domains
look high". If the five domains do not all reach L1, the verdict is **below baseline**
(§8.3.4).

§8.1.2 review vocabulary, exactly three conclusions: **verified** / **to be verified** /
**not met**.
