#!/usr/bin/env node
/**
 * 生成 skills/ 下的 references/，并可打包成渠道可上传的 ZIP。
 *
 * ★ 为什么生成而不是手写：技能里的等级、档位、证据、薪酬必须与标准正文和
 *   levels.json 同源，手写第二份半年内必然分叉（与官网 export-levels 同一理由）。
 *
 * 用法：
 *   node scripts/build-skills.mjs            # 写入 references/
 *   node scripts/build-skills.mjs --check    # 只比对，漂移则退出码 1（CI 用）
 *   node scripts/build-skills.mjs --pack     # 写入 references/ 并产出 dist/skills/*.zip
 *
 * 零依赖：只用 node:fs / node:path / node:zlib（Node >= 20）。
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const SKILLS_DIR = path.join(ROOT, 'skills');
const DIST_DIR = path.join(ROOT, 'dist', 'skills');

const GENERATED_BANNER =
  '<!-- GENERATED FILE — do not edit. Source: standard/ + schema/levels.json. Rebuild: node scripts/build-skills.mjs -->';

/** 技能 → 它需要哪些派生文件 */
const SKILL_REFERENCES = {
  'fde-jd-writer': ['levels.md', 'channels.md', 'jd-index.md'],
  'fde-level-assessor': ['levels.md', 'evidence-cards.md'],
  'fde-market-benchmark': ['levels.md', 'salary-bands.md'],
};

const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
const readJson = (...p) => JSON.parse(read(...p));

function loadData() {
  const doc = readJson('schema', 'levels.json');
  const versions = readJson('standard', 'versions.json');
  const current = versions[0];
  if (!current || !current.version) {
    throw new Error('[build-skills] standard/versions.json 缺少当前版本');
  }
  if (doc.standardVersion !== current.version) {
    throw new Error(
      `[build-skills] 版本不一致：levels.json=${doc.standardVersion} versions.json=${current.version}`,
    );
  }
  // 标准编号只从正文提取，不在脚本里另立一份（正文是唯一权威）
  const standardNo = extractStandardNo(read('standard', '2026', 'zh-CN', 'standard.md'));
  if (!standardNo) {
    throw new Error('[build-skills] 无法从标准正文提取标准编号（Q/0706 xxx-2026）');
  }
  return { doc, current, standardNo };
}

/** 正文写作「Q/0706 001—2026」，统一归一化为 `Q/0706 001-2026` */
export function extractStandardNo(text) {
  const m = text.match(/Q\/0706\s*(\d{3})\s*[—–-]\s*(\d{4})/);
  return m ? `Q/0706 ${m[1]}-${m[2]}` : '';
}

const SCOPE_LABEL = {
  scenes: '场景范围',
  systems: '系统范围',
  stakeholders: '协作对象',
  horizon: '时间尺度',
  budget: '预算权限',
};

function levelsMd({ doc, current, standardNo }) {
  const markRows = doc.marks
    .map((m) => `| \`${m.key}\` | ${m.name} | ${m.desc} |`)
    .join('\n');

  const levelBlocks = doc.levels
    .map((lv) => {
      const capabilityMarks = doc.domains
        .map((d) => `${d.name} = ${lv.capability[d.key]}`)
        .join(', ');
      const scope = Object.entries(lv.scope)
        .map(([k, v]) => `- ${SCOPE_LABEL[k] || k}: ${v}`)
        .join('\n');
      return `### ${lv.id} · ${lv.rank} · keyword ${lv.keyword} · mark \`${lv.mark}\` · responsible for ${lv.responsibility}

- One-liner: ${lv.oneliner}
- Step up: ${lv.stepUp}
- Titles: T ${lv.titles.tech} / B ${lv.titles.business}
- Capability at this level (all five domains): ${capabilityMarks}

Scope:

${scope}

Evidence to provide (interview material):

${lv.evidence.map((e) => `- ${e}`).join('\n')}

Deliverables expected after joining:

${lv.deliverables.map((d) => `- ${d}`).join('\n')}

- Metric language: ${lv.metricLanguage}
- Promotion: ${lv.promotion.map((p) => p).join(' / ')}
- Breakthrough: ${lv.breakthrough}
- Common misconception: ${lv.misconception}
- Failure mode: ${lv.failureMode}`;
    })
    .join('\n\n');

  const matrixHeader = `| Domain | ${doc.levels.map((l) => `${l.id} ${l.rank}`).join(' | ')} |`;
  const matrixDivider = `|---|${doc.levels.map(() => '---').join('|')}|`;
  const matrixRows = doc.domains
    .map(
      (d) =>
        `| ${d.name} (\`${d.key}\`) | ${doc.levels.map((lv) => d.levels[lv.id]).join(' | ')} |`,
    )
    .join('\n');

  return `${GENERATED_BANNER}
# FDE Level Standard — level ladder

Standard no. **${standardNo}** · version **${current.version}** · effective **${current.effectiveFrom}** · licence **${current.license}**
Publisher: ${doc.publisher} · ${doc.canonical}

Level follows **scope of responsibility**, not technical depth and not years served.

## The five marks (one-to-one with the five levels)

| key | 名称 | Meaning |
|---|---|---|
${markRows}

Three hard rules: no two adjacent levels share a mark within one domain; no skipping a
mark; every domain must carry a concrete description at every level.

## The five levels

${levelBlocks}

## Domain ladder matrix (§7.3)

${matrixHeader}
${matrixDivider}
${matrixRows}

## How a level is decided

§8.3.1 bucket rule: the level is the **highest level at which all five domains
simultaneously qualify**. Never a weighted average, never a count of "how many domains
look high". If the five domains do not all reach L1, the verdict is **below baseline**
(§8.3.4).

§8.1.2 review vocabulary, exactly three conclusions: **verified** / **to be verified** /
**not met**.
`;
}

function channelsMd({ doc }) {
  const weightRows = doc.domains
    .map((d) => {
      const t = doc.channels.find((c) => c.key === 'tech').weight[d.key];
      const b = doc.channels.find((c) => c.key === 'business').weight[d.key];
      return `| ${d.name} (\`${d.key}\`) | ${t} | ${b} |`;
    })
    .join('\n');

  const channelBlocks = doc.channels
    .map((c) => `### ${c.key} — ${c.name}\n\n${c.desc}\n`)
    .join('\n');

  return `${GENERATED_BANNER}
# The two delivery tracks (T / B)

${channelBlocks}
## Domain weights (§5.4)

| Domain | T (tech) | B (business) |
|---|---|---|
${weightRows}

**Weights select emphasis only.** They are not used to compute a total score (§5.4 note),
and the level is decided by §8.3.1. In a JD, use weights to order the requirement sections
highest-first; never print the numbers.

## Choosing a track

- The role reads as *build it and keep it running* (systems, data access, evaluation,
  debugging) → \`tech\`.
- The role reads as *decide whether to do it, define it, prove the value* (industry
  mechanism, scenario definition, value evidence) → \`business\`.
- Both tracks share one ruler: same responsibility radius and the same pay band at a given
  level (§5.1.3). Never present one track as senior to the other at the same level.
`;
}

function jdIndexMd({ doc }) {
  const lines = [];
  for (const lv of doc.levels) {
    for (const ch of ['tech', 'business']) {
      const title = ch === 'tech' ? lv.titles.tech : lv.titles.business;
      const rel = `examples/jd-templates/${lv.id}-${ch}.md`;
      const exists = fs.existsSync(path.join(ROOT, 'examples', 'jd-templates', `${lv.id}-${ch}.md`));
      lines.push(
        `| \`${lv.id}-${ch}\` | ${lv.id} ${lv.rank} | ${ch} | ${title} | ${lv.oneliner} | ${exists ? '`' + rel + '`' : '**MISSING**'} |`,
      );
    }
  }
  return `${GENERATED_BANNER}
# Existing JD templates

Ten templates ship with the standard: five levels × two tracks. **Prefer adapting an
existing template over writing a JD from scratch** — it keeps vocabulary aligned and makes
review cheap.

| Key | Level | Track | Title | Positioning | File |
|---|---|---|---|---|---|
${lines.join('\n')}

Templates carry the standard's own disclaimer block. If a template and this index disagree,
the template file wins — fix the generator, not the output.
`;
}

function evidenceCardsMd({ doc }) {
  const blocks = doc.evidenceCards
    .map((card) => {
      const rows = doc.levels
        .map((lv) => `| ${lv.id} ${lv.rank} | ${card.byLevel[lv.id]} |`)
        .join('\n');
      const domainName = (doc.domains.find((d) => d.key === card.domain) || {}).name || card.domain;
      return `## ${card.name} (\`${card.key}\`)\n\nCovers domain: ${domainName} (\`${card.domain}\`)\n\n| Level | Material to submit |\n|---|---|\n${rows}`;
    })
    .join('\n\n');

  return `${GENERATED_BANNER}
# Evidence cards (§8.2 / appendix B)

Six cards, one per capability area. An evidence item only counts if a third party can
independently check it (§8.2b); customer-named material must be redacted without losing
verifiability (§8.2c); one artefact may support several domains but **must not support two
different levels** (§8.2d).

Self-check before marking anything "verified": *could someone else re-run, re-open, or
re-query this?* If not, record **to be verified** — that is the more useful answer.

${blocks}
`;
}

function salaryBandsMd({ doc }) {
  const rows = doc.salaryBands
    .map(
      (b) =>
        `| ${b.level} | ${b.suzhou} | ${b.hangzhou} | ${b.shanghai} | ${b.beijingShenzhen} | ${b.basis} |`,
    )
    .join('\n');

  return `${GENERATED_BANNER}
# Compiled pay bands (public sources)

Monthly, in CNY thousands (e.g. \`12–20\` = 12,000–20,000 CNY/month). These are **compiled
estimates from public postings and pay reports**, not any employer's commitment and not a
quotation from the standard's publisher.

| Level | Suzhou | Hangzhou | Shanghai | Beijing–Shenzhen | Basis |
|---|---|---|---|---|---|
${rows}

Basis note: ${doc.salaryNote}

## Rules for using these bands

1. Both tracks share the same band at the same level (§5.1.3). Do not widen the band for
   the technical track.
2. Never present a band as "the market rate" or as an offer. Label the basis and the date
   of the source data if you also quote live postings.
3. Never map a level onto a named company's internal level as an equivalence.
4. A band is context for a hiring decision; it is not part of a level assessment.
`;
}

const GENERATORS = {
  'levels.md': levelsMd,
  'channels.md': channelsMd,
  'jd-index.md': jdIndexMd,
  'evidence-cards.md': evidenceCardsMd,
  'salary-bands.md': salaryBandsMd,
};

/** @returns {Map<string, string>} relPath（相对仓库根）→ 内容 */
export function generate() {
  const data = loadData();
  const out = new Map();
  for (const [skill, files] of Object.entries(SKILL_REFERENCES)) {
    for (const file of files) {
      const gen = GENERATORS[file];
      if (!gen) throw new Error(`[build-skills] 未定义的派生文件：${file}`);
      out.set(path.posix.join('skills', skill, 'references', file), gen(data));
    }
  }
  return out;
}

// ── ZIP（store/deflate，无第三方依赖）─────────────────────────────────────
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** 固定 DOS 时间戳（1980-01-01 00:00），保证同内容产出同一字节流 */
const DOS_TIME = 0x0000;
const DOS_DATE = 0x0021;

function zipArchive(entries) {
  const local = [];
  const central = [];
  let offset = 0;
  for (const { name, data } of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const useDeflate = deflated.length < data.length;
    const body = useDeflate ? deflated : data;
    const method = useDeflate ? 8 : 0;
    const crc = crc32(data);

    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(0, 6);
    header.writeUInt16LE(method, 8);
    header.writeUInt16LE(DOS_TIME, 10);
    header.writeUInt16LE(DOS_DATE, 12);
    header.writeUInt32LE(crc, 14);
    header.writeUInt32LE(body.length, 18);
    header.writeUInt32LE(data.length, 22);
    header.writeUInt16LE(nameBuf.length, 26);
    header.writeUInt16LE(0, 28);
    local.push(header, nameBuf, body);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0, 8);
    cd.writeUInt16LE(method, 10);
    cd.writeUInt16LE(DOS_TIME, 12);
    cd.writeUInt16LE(DOS_DATE, 14);
    cd.writeUInt32LE(crc, 16);
    cd.writeUInt32LE(body.length, 20);
    cd.writeUInt32LE(data.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt16LE(0, 30);
    cd.writeUInt16LE(0, 32);
    cd.writeUInt16LE(0, 34);
    cd.writeUInt16LE(0, 36);
    cd.writeUInt32LE(0, 38);
    cd.writeUInt32LE(offset, 42);
    central.push(cd, nameBuf);

    offset += header.length + nameBuf.length + body.length;
  }
  const centralBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  return Buffer.concat([...local, centralBuf, end]);
}

/** 打包白名单：只收 SKILL.md / references/** / assets/**，且路径不得含敏感词 */
const FORBIDDEN_PATH = /(^|[/_-])(engine|weights|weight|bank|report|question|questions|scoring)([/_.-]|$)/i;
const ALLOWED_PACK = [/^SKILL\.md$/, /^references\/[^/]+\.md$/, /^assets\/.+$/];

function collectForPack(skill) {
  const base = path.join(SKILLS_DIR, skill);
  const files = [];
  const walk = (dir, prefix) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(path.join(dir, entry.name), rel);
      } else {
        if (FORBIDDEN_PATH.test(rel)) {
          throw new Error(`[build-skills] 打包白名单拒绝：${skill}/${rel}（敏感路径）`);
        }
        if (!ALLOWED_PACK.some((re) => re.test(rel))) {
          throw new Error(`[build-skills] 打包白名单拒绝：${skill}/${rel}（不在白名单内）`);
        }
        files.push({ name: rel, full: path.join(dir, entry.name) });
      }
    }
  };
  walk(base, '');
  return files;
}

// ── 多平台打包（2026-12-14）────────────────────────────────────────────────
// ★ 仍然以 skills/*/SKILL.md 为唯一源：各 target 只是投影，不产生第二份内容。
// ★ 平台的清单元数据「以门户校验结果为准」—— 这里的清单是模板，提交时按报错回填，
//   不要在没核实前把它当成最终格式（见 docs/PLATFORMS.md 的待核实清单）。
const PACK_TARGETS = ['agensi', 'claude', 'doubao', 'coze', 'gemini', 'workbuddy-free', 'workbuddy-paid'];
const ALL_TARGETS = [...PACK_TARGETS, 'all'];

function argValue(argv, name) {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : null;
}

function readStandardVersion() {
  const file = path.join(ROOT, 'standard', 'versions.json');
  const list = JSON.parse(fs.readFileSync(file, 'utf8'));
  return list[0]?.version ?? '0.0';
}

function skillSlugs() {
  return Object.keys(SKILL_REFERENCES);
}

/** 生成 Claude plugin bundle 的清单模板（字段需按门户校验回填） */
function claudePluginJson() {
  return (
    JSON.stringify(
      {
        name: 'fde-level-standard',
        version: readStandardVersion(),
        description:
          'Agent skills derived from the FDE Level Standard (Q/0706 001-2026): JD writer, level & evidence assessor, market benchmark.',
        author: { name: '0706 Technology (Suzhou) Co., Ltd.', url: 'https://fde.0706.tech/' },
        license: 'CC-BY-4.0',
        skills: skillSlugs(),
      },
      null,
      2,
    ) + '\n'
  );
}

/** 生成 Gemini CLI extension 骨架（二期：无付费能力，仅预留入口） */
function geminiExtensionJson() {
  return (
    JSON.stringify(
      {
        name: 'fde-level-standard',
        version: readStandardVersion(),
        description:
          'FDE Level Standard skills (JD writer, level assessor, market benchmark) — community extension skeleton.',
        repository: 'https://github.com/0706tech/fde-level-standard',
        license: 'CC-BY-4.0',
      },
      null,
      2,
    ) + '\n'
  );
}

/** WorkBuddy 投影：免费/付费两套 SKU 从同一 SKILL.md 派生，不手写第二份。 */
function parseFm(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) throw new Error('SKILL.md frontmatter 缺失');
  const data = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) data[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { data, body: text.slice(m[0].length) };
}

function workbuddySkillText(skill, tier) {
  const source = fs.readFileSync(path.join(SKILLS_DIR, skill, 'SKILL.md'), 'utf8');
  const { data, body } = parseFm(source);
  const suffix = tier === 'paid' ? 'Pro' : 'Free';
  const name = `${skill}-${tier === 'paid' ? 'paid' : 'free'}`;
  const lines = [
    '---',
    `name: ${name}`,
    `display_name: ${data.display_name || skill} ${suffix}`,
    `display_name_en: ${data.display_name_en || skill} ${suffix}`,
    `description: ${data.description || ''}`,
    `description_zh: ${data.metadata_pitch_zh || '按 FDE 职级标准生成可复核结果。'}`,
    `description_en: ${data.description || ''}`,
    `version: ${data.version || '1.0.0'}`,
    `author: ${data.author || '0706 Technology (Suzhou) Co., Ltd.'}`,
    'license: CC-BY-4.0',
    '---',
    '',
    body.trimStart(),
  ];
  if (tier === 'paid') {
    lines.push(
      '',
      '## Deep edition',
      '',
      'This paid edition covers the full report, expanded evidence checklist, industry adapters,',
      'interview probe bank and team baseline. It is a service deliverable, not a hiring verdict.',
      'No price is stated here; obtain a quote through the official site.',
      '',
    );
  }
  return lines.join('\n');
}

function packWorkbuddy(target) {
  const tier = target === 'workbuddy-paid' ? 'paid' : 'free';
  const root = path.join(DIST_DIR, target);
  fs.mkdirSync(root, { recursive: true });
  for (const skill of skillSlugs()) {
    const dest = path.join(root, `${skill}-${tier}`);
    fs.mkdirSync(dest, { recursive: true });
    for (const f of collectForPack(skill)) {
      const out = path.join(dest, f.name);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      fs.writeFileSync(out, f.name === 'SKILL.md' ? workbuddySkillText(skill, tier) : fs.readFileSync(f.full));
    }
    if (tier === 'paid') {
      fs.mkdirSync(path.join(dest, 'templates'), { recursive: true });
      fs.writeFileSync(
        path.join(dest, 'templates', 'depth.md'),
        '# Deep edition scope\n\n- Full report with evidence checklist\n- Industry adapters\n- Interview probe bank\n- Team baseline\n\nNo hiring verdict, no salary promise, no certificate.\n',
      );
    }
    console.log(`[build-skills] ✅ ${target}/${skill}-${tier} 已生成`);
  }
}

function packTarget(target) {
  const dest = path.join(DIST_DIR, target);
  fs.mkdirSync(dest, { recursive: true });
  const slugs = skillSlugs();

  if (target === 'agensi' || target === 'coze') {
    for (const skill of slugs) {
      const files = collectForPack(skill);
      const entries = files.map((f) => ({ name: f.name, data: fs.readFileSync(f.full) }));
      const archive = zipArchive(entries);
      fs.writeFileSync(path.join(dest, `${skill}.zip`), archive);
      console.log(
        `[build-skills] ✅ ${target}/${skill}.zip（${files.length} 个文件，${(archive.length / 1024).toFixed(1)} KB）`,
      );
    }
    return;
  }

  if (target === 'claude' || target === 'doubao') {
    for (const skill of slugs) {
      const files = collectForPack(skill);
      for (const f of files) {
        const out = path.join(dest, skill, f.name);
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.copyFileSync(f.full, out);
      }
    }
    if (target === 'claude') {
      fs.mkdirSync(path.join(dest, '.claude-plugin'), { recursive: true });
      fs.writeFileSync(path.join(dest, '.claude-plugin', 'plugin.json'), claudePluginJson());
    }
    console.log(`[build-skills] ✅ ${target} 目录就绪（${slugs.length} 个技能）`);
    return;
  }

  if (target === 'gemini') {
    fs.writeFileSync(path.join(dest, 'gemini-extension.json'), geminiExtensionJson());
    console.log('[build-skills] ✅ gemini 骨架已生成（二期，无付费）');
    return;
  }

  if (target === 'workbuddy-free' || target === 'workbuddy-paid') {
    packWorkbuddy(target);
    return;
  }

  throw new Error(`未知 target：${target}`);
}

// ── CLI ──────────────────────────────────────────────────────────────────
function main(argv) {
  const check = argv.includes('--check');
  const pack = argv.includes('--pack');
  const target = argValue(argv, '--target') ?? 'agensi';
  if (!ALL_TARGETS.includes(target)) {
    console.error(`[build-skills] ✖ 未知 --target「${target}」，可选：${ALL_TARGETS.join(' | ')}`);
    return 1;
  }
  const generated = generate();

  if (check) {
    const drift = [];
    for (const [rel, content] of generated) {
      const abs = path.join(ROOT, rel);
      if (!fs.existsSync(abs)) {
        drift.push(`缺失 ${rel}`);
      } else if (fs.readFileSync(abs, 'utf8') !== content) {
        drift.push(`漂移 ${rel}`);
      }
    }
    if (drift.length) {
      console.error('[build-skills] ✖ 派生文件与源不一致：');
      for (const d of drift) console.error(`   - ${d}`);
      console.error('   修复：node scripts/build-skills.mjs');
      return 1;
    }
    console.log(`[build-skills] ✅ ${generated.size} 个派生文件与标准一致`);
    return 0;
  }

  for (const [rel, content] of generated) {
    const abs = path.join(ROOT, rel);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
  }
  console.log(`[build-skills] ✅ 已生成 ${generated.size} 个派生文件`);

  if (pack) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
    const list = target === 'all' ? PACK_TARGETS : [target];
    for (const t of list) packTarget(t);
    console.log(`[build-skills] 产物目录：${path.relative(ROOT, DIST_DIR)}/（target=${target}）`);
  }
  return 0;
}

const invokedDirectly =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
if (invokedDirectly) {
  process.exitCode = main(process.argv.slice(2));
}
