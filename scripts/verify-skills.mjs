#!/usr/bin/env node
/**
 * 校验 skills/ 资产：结构、frontmatter、版本一致、派生一致、口径红线、打包白名单。
 *
 * ★ 为什么这些必须是脚本：技能是对外货架上的东西，一旦版本漂移或话术滑向
 *   「认证」，伤害的是整个标准站的可信度，靠人肉 review 记不住。
 *
 * 用法：node scripts/verify-skills.mjs
 * 退出码：0 全部通过；1 有任一失败项（CI 直接红）
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generate, extractStandardNo } from './build-skills.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const SKILLS_DIR = path.join(ROOT, 'skills');

const errors = [];
const fail = (msg) => errors.push(msg);
const rel = (p) => path.relative(ROOT, p);

// ── 1. frontmatter 解析（只支持本仓用到的 YAML 子集：标量 + 一层缩进 map）──
function parseFrontmatter(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0] !== '---') return null;
  const end = lines.indexOf('---', 1);
  if (end < 0) return null;
  const data = {};
  let currentMap = null;
  for (const raw of lines.slice(1, end)) {
    if (!raw.trim()) continue;
    const indented = /^\s{2,}/.test(raw);
    const idx = raw.indexOf(':');
    if (idx < 0) continue;
    const key = raw.slice(0, idx).trim();
    let value = raw.slice(idx + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    if (indented && currentMap) {
      data[currentMap][key] = value;
    } else if (value === '') {
      data[key] = {};
      currentMap = key;
    } else {
      data[key] = value;
      currentMap = null;
    }
  }
  return { data, bodyStartLine: end + 2, totalLines: lines.length };
}

// ── 2. 口径红线词表（命中即失败，除非同一行出现否定标记）─────────────────
const BANNED = [
  '国家职业资格',
  '官方认证',
  '权威认证',
  '持证上岗',
  '发放证书',
  '颁发证书',
  '经本标准认证',
  'certified',
  'certification',
  'accredited',
  'occupational qualification',
  'official level',
];
const NEGATION = [
  '不是', '非', '不发', '不做', '不得', '不提供', '不办', '不举办', '禁止',
  '无', '不构成', '不以', '不是国家', 'never', 'not', 'no', 'without',
  'forbidden', 'none', 'cannot', 'n/a',
];
const hasNegation = (line) => {
  const lower = line.toLowerCase();
  return NEGATION.some((n) => lower.includes(n.toLowerCase()));
};

function scanWording(file) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    const lower = line.toLowerCase();
    // 判决上下文 = 上一行 + 本行：Markdown 长句会折行，否定词常落在上一行
    const context = `${lines[i - 1] || ''} ${line}`;
    for (const term of BANNED) {
      if (!lower.includes(term.toLowerCase())) continue;
      if (hasNegation(context)) continue;
      fail(
        `${rel(file)}:${i + 1} 命中禁用表述「${term}」（且上下文无否定），\n     → ${line.trim().slice(0, 120)}`,
      );
    }
  });
}

// ── 3. 文件白名单 ────────────────────────────────────────────────────────
const ALLOWED = [/^README\.md$/, /^[a-z0-9-]+\/SKILL\.md$/, /^[a-z0-9-]+\/references\/[a-z0-9-]+\.md$/];
const FORBIDDEN_PATH = /(^|[/_-])(engine|weights?|bank|report|scoring|question)s?([/_.-]|$)/i;

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(abs, out);
    else out.push(abs);
  }
  return out;
}

// ── main ────────────────────────────────────────────────────────────────
if (!fs.existsSync(SKILLS_DIR)) {
  fail('缺少 skills/ 目录');
} else {
  const files = walk(SKILLS_DIR);
  const skillDirs = fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

  // 3.1 文件白名单与敏感路径
  for (const abs of files) {
    const r = path.relative(SKILLS_DIR, abs).split(path.sep).join('/');
    if (FORBIDDEN_PATH.test(r)) fail(`skills/${r}：路径含敏感词（评分引擎/题库/报告不得进入技能包）`);
    if (!ALLOWED.some((re) => re.test(r))) fail(`skills/${r}：不在白名单（只允许 SKILL.md 与 references/*.md）`);
  }

  // 3.2 版本与标准编号基准
  const versions = JSON.parse(fs.readFileSync(path.join(ROOT, 'standard', 'versions.json'), 'utf8'));
  const expectVersion = versions[0]?.version;
  const expectNo = extractStandardNo(
    fs.readFileSync(path.join(ROOT, 'standard', '2026', 'zh-CN', 'standard.md'), 'utf8'),
  );
  if (!expectVersion) fail('standard/versions.json 无当前版本');
  if (!expectNo) fail('无法从标准正文提取标准编号');

  // 3.3 每个技能
  const levelsCopies = [];
  let toolEnhanced = 0;

  for (const dir of skillDirs) {
    const skillFile = path.join(SKILLS_DIR, dir, 'SKILL.md');
    if (!fs.existsSync(skillFile)) {
      fail(`skills/${dir}/：缺少 SKILL.md`);
      continue;
    }
    const text = fs.readFileSync(skillFile, 'utf8');
    const fm = parseFrontmatter(text);
    if (!fm) {
      fail(`skills/${dir}/SKILL.md：frontmatter 缺失或未闭合`);
      continue;
    }
    const d = fm.data;

    if (d.name !== dir) fail(`skills/${dir}/SKILL.md：name「${d.name}」与目录名不一致`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.name || '')) fail(`skills/${dir}/SKILL.md：name 必须小写连字符`);
    if ((d.name || '').length > 64) fail(`skills/${dir}/SKILL.md：name 超过 64 字符`);
    if (!d.description) fail(`skills/${dir}/SKILL.md：缺少 description`);
    else {
      if (d.description.length > 1024) fail(`skills/${dir}/SKILL.md：description 超过 1024 字符`);
      if (/^(use|you should)\b/i.test(d.description)) {
        fail(`skills/${dir}/SKILL.md：description 应用第三人称（"Writes…"），不用 "Use…"`);
      }
    }
    if (!d.license) fail(`skills/${dir}/SKILL.md：缺少 license`);

    const meta = d.metadata || {};
    if (meta.standard_version !== expectVersion) {
      fail(
        `skills/${dir}/SKILL.md：metadata.standard_version「${meta.standard_version}」≠ 标准当前版本「${expectVersion}」（标准升版后必须先跑 build-skills 并更新 frontmatter）`,
      );
    }
    if (meta.standard_no && meta.standard_no !== expectNo) {
      fail(`skills/${dir}/SKILL.md：metadata.standard_no「${meta.standard_no}」≠ 正文「${expectNo}」`);
    }
    if (meta.tool_enhanced === 'true') toolEnhanced += 1;

    // 官网 /skills/ 页只消费 skills.json，中文一句话介绍必须由技能自带（否则页面要手写第二份）
    if (!meta.pitch_zh) fail(`skills/${dir}/SKILL.md：缺少 metadata.pitch_zh（官网中文页依赖它）`);
    else if (!/[\u4e00-\u9fa5]/.test(meta.pitch_zh)) {
      fail(`skills/${dir}/SKILL.md：metadata.pitch_zh 必须含中文`);
    }
    // description 面向英文渠道，夹中文会被非中文宿主当成噪声
    if (d.description && /[\u4e00-\u9fa5]/.test(d.description)) {
      fail(`skills/${dir}/SKILL.md：description 应为英文（中文口径写进 metadata.pitch_zh）`);
    }

    const bodyLines = fm.totalLines - fm.bodyStartLine + 1;
    if (bodyLines > 500) fail(`skills/${dir}/SKILL.md：正文 ${bodyLines} 行，超过 500 行（渐进披露要求）`);

    // 引用完整性：正文提到的 references/x.md 必须存在
    const referenced = [...text.matchAll(/`references\/([a-z0-9-]+\.md)`/g)].map((m) => m[1]);
    for (const ref of new Set(referenced)) {
      const abs = path.join(SKILLS_DIR, dir, 'references', ref);
      if (!fs.existsSync(abs)) fail(`skills/${dir}/SKILL.md 引用 references/${ref}，但文件不存在`);
    }

    const levelsAbs = path.join(SKILLS_DIR, dir, 'references', 'levels.md');
    if (fs.existsSync(levelsAbs)) levelsCopies.push({ dir, content: fs.readFileSync(levelsAbs, 'utf8') });

    scanWording(skillFile);
  }

  // 3.4 口径红线：README
  const readme = path.join(SKILLS_DIR, 'README.md');
  if (!fs.existsSync(readme)) fail('缺少 skills/README.md');
  else scanWording(readme);

  // 3.5 派生一致性（references 必须等于重新生成的结果）
  const generated = generate();
  for (const [r, content] of generated) {
    const abs = path.join(ROOT, r);
    if (!fs.existsSync(abs)) fail(`缺失派生文件 ${r}`);
    else if (fs.readFileSync(abs, 'utf8') !== content) {
      fail(`${r}：与标准不一致（漂移）→ 运行 node scripts/build-skills.mjs`);
    }
  }

  // 3.6 levels.md 多副本必须逐字节一致（每包自足，但不允许分叉）
  if (levelsCopies.length > 1) {
    const base = levelsCopies[0];
    for (const copy of levelsCopies.slice(1)) {
      if (copy.content !== base.content) {
        fail(`references/levels.md 在 ${base.dir} 与 ${copy.dir} 不一致（多副本必须同源）`);
      }
    }
  }

  // 3.7 工具依赖决策：恰好一个技能声明 tool_enhanced
  if (toolEnhanced !== 1) {
    fail(`声明 metadata.tool_enhanced: "true" 的技能数为 ${toolEnhanced}，应为 1（核心技能零工具依赖是既定决策）`);
  }

  // 3.8 派生内容覆盖面：生成器静默丢字段/丢级别必须能被这里拦住
  const byName = (name) => [...generated.entries()].filter(([r]) => r.endsWith(`/${name}`));
  const levelIds = ['L1', 'L2', 'L3', 'L4', 'L5'];

  for (const [r, content] of byName('levels.md')) {
    for (const id of levelIds) {
      if (!content.includes(`### ${id} · `)) fail(`${r}：缺少 ${id} 的等级块`);
    }
    for (const field of ['Evidence to provide', 'Deliverables expected', 'Failure mode', 'Promotion']) {
      if (!content.includes(field)) fail(`${r}：缺少字段「${field}」（技能输出契约依赖它）`);
    }
    const matrixRows = content.split('\n').filter((l) => /^\| .+ \(`[a-z]+`\) \| .+\|$/.test(l));
    if (matrixRows.length !== 5) fail(`${r}：域矩阵应有 5 行，实际 ${matrixRows.length}`);
  }

  for (const [r, content] of byName('evidence-cards.md')) {
    const cards = content.split('\n').filter((l) => /^## .+ \(`[a-z]+`\)$/.test(l));
    if (cards.length !== 6) fail(`${r}：证据卡应为 6 张，实际 ${cards.length}`);
    const rowsPerCard = content.split(/\n## /).slice(1).map((b) => b.split('\n').filter((l) => /^\| L\d /.test(l)).length);
    for (const [i, n] of rowsPerCard.entries()) {
      if (n !== 5) fail(`${r}：第 ${i + 1} 张证据卡应有 5 个级别行，实际 ${n}`);
    }
  }

  for (const [r, content] of byName('salary-bands.md')) {
    const rows = content.split('\n').filter((l) => /^\| L\d \|/.test(l));
    if (rows.length !== 5) fail(`${r}：薪酬分档应为 5 行，实际 ${rows.length}`);
  }

  for (const [r, content] of byName('jd-index.md')) {
    const rows = content.split('\n').filter((l) => /^\| `L\d-(tech|business)` \|/.test(l));
    if (rows.length !== 10) fail(`${r}：JD 模板索引应为 10 行，实际 ${rows.length}`);
    if (content.includes('MISSING')) fail(`${r}：存在缺失的 JD 模板文件`);
  }

  for (const [r, content] of byName('channels.md')) {
    if (!content.includes('### tech —') || !content.includes('### business —')) {
      fail(`${r}：缺少 tech / business 两个通道`);
    }
    const rows = content.split('\n').filter((l) => /^\| .+ \(`[a-z]+`\) \| \d+ \| \d+ \|$/.test(l));
    if (rows.length !== 5) fail(`${r}：通道权重表应为 5 个域，实际 ${rows.length}`);
  }

  if (!errors.length) {
    console.log(`[verify-skills] ✅ ${skillDirs.length} 个技能、${files.length} 个文件全部通过`);
    console.log(
      '   检查项：白名单 · frontmatter · 版本一致 · 引用完整性 · 口径红线 · 派生一致 · 副本一致 · 工具依赖唯一 · 派生覆盖面',
    );
  }
}

if (errors.length) {
  console.error(`[verify-skills] ✖ ${errors.length} 项失败：\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exitCode = 1;
}
