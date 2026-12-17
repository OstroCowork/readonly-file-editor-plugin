import Prism from 'prismjs';

export interface DirEntry {
  name: string;
  isDirectory: boolean;
  ext?: string;
  relativePath: string;
}

export interface BreadcrumbSegment {
  label: string;
  relativePath: string;
  isFile: boolean;
  browsable: boolean;
  ext?: string;
}

export interface DiffHunk {
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
}

export interface ParsedDiff {
  hunks: DiffHunk[];
  deletionsBefore: Record<number, Array<{ oldLine: number; text: string }>>;
  addedLines: Record<number, boolean>;
}

export type ContextPlanItem =
  | { type: 'lines'; start: number; end: number }
  | { type: 'gap'; key: string; remaining: number; canBefore: boolean; canAfter: boolean };

export type GapExpansions = Record<string, { before?: number; after?: number }>;

export const EXT_TO_PRISM: Record<string, string> = {
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  tsx: 'tsx',
  jsx: 'jsx',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  json: 'json',
  md: 'markdown',
  markdown: 'markdown',
  mdx: 'markdown',
  css: 'css',
  scss: 'scss',
  html: 'markup',
  htm: 'markup',
  xml: 'markup',
  svg: 'markup',
  py: 'python',
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  sql: 'sql',
  yml: 'yaml',
  yaml: 'yaml',
  diff: 'diff',
};

export const FILE_BADGES: Record<string, { label: string; cls: string }> = {
  ts: { label: 'TS', cls: 'text-sky-400' },
  tsx: { label: '⚛', cls: 'text-sky-400' },
  js: { label: 'JS', cls: 'text-amber-300' },
  jsx: { label: '⚛', cls: 'text-amber-300' },
  mjs: { label: 'JS', cls: 'text-amber-300' },
  cjs: { label: 'JS', cls: 'text-amber-300' },
  json: { label: '{}', cls: 'text-amber-200' },
  md: { label: 'M↓', cls: 'text-sky-300' },
  markdown: { label: 'M↓', cls: 'text-sky-300' },
  mdx: { label: 'M↓', cls: 'text-sky-300' },
  css: { label: '#', cls: 'text-sky-300' },
  scss: { label: '#', cls: 'text-pink-300' },
  html: { label: '<>', cls: 'text-orange-300' },
  htm: { label: '<>', cls: 'text-orange-300' },
  svg: { label: '◇', cls: 'text-amber-300' },
  csv: { label: '⊞', cls: 'text-emerald-300' },
  tsv: { label: '⊞', cls: 'text-emerald-300' },
  py: { label: 'PY', cls: 'text-yellow-300' },
  sh: { label: '>_', cls: 'text-purple-300' },
  yml: { label: 'Y', cls: 'text-rose-300' },
  yaml: { label: 'Y', cls: 'text-rose-300' },
  png: { label: 'IMG', cls: 'text-purple-300' },
  jpg: { label: 'IMG', cls: 'text-purple-300' },
  jpeg: { label: 'IMG', cls: 'text-purple-300' },
  webp: { label: 'IMG', cls: 'text-purple-300' },
  gif: { label: 'IMG', cls: 'text-purple-300' },
};

export function getFileExt(nameOrPath: string): string {
  const base = String(nameOrPath || '').split(/[\\/]/).pop() || '';
  const dot = base.lastIndexOf('.');
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : '';
}

export function highlightPrismLines(code: string, lang: string): string[] | null {
  if (!Prism || !lang || !Prism.languages || !Prism.languages[lang]) return null;
  try {
    const html = Prism.highlight(code, Prism.languages[lang], lang);
    const rawLines = html.split('\n');
    const stack: string[] = [];
    return rawLines.map((raw) => {
      const prefix = stack.join('');
      const tagRe = /<\/?span\b[^>]*>/g;
      let m: RegExpExecArray | null;
      while ((m = tagRe.exec(raw)) !== null) {
        if (m[0].startsWith('</')) stack.pop();
        else stack.push(m[0]);
      }
      return prefix + raw + '</span>'.repeat(stack.length);
    });
  } catch {
    return null;
  }
}

export function parseUnifiedDiff(diffText: string): ParsedDiff {
  const hunks: DiffHunk[] = [];
  const deletionsBefore: ParsedDiff['deletionsBefore'] = {};
  const addedLines: ParsedDiff['addedLines'] = {};
  if (!diffText) return { hunks, deletionsBefore, addedLines };
  const rawLines = String(diffText).split('\n');
  let curOld = 1;
  let curNew = 1;
  let curHunk: DiffHunk | null = null;
  for (const line of rawLines) {
    const hdr = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
    if (hdr) {
      curOld = Number(hdr[1]);
      curNew = Number(hdr[3]);
      curHunk = {
        oldStart: curOld,
        oldCount: hdr[2] !== undefined ? Number(hdr[2]) : 1,
        newStart: curNew,
        newCount: hdr[4] !== undefined ? Number(hdr[4]) : 1,
      };
      hunks.push(curHunk);
      continue;
    }
    if (!curHunk) continue;
    if (line.startsWith('-') && !line.startsWith('---')) {
      if (!deletionsBefore[curNew]) deletionsBefore[curNew] = [];
      deletionsBefore[curNew].push({ oldLine: curOld, text: line.slice(1) });
      curOld++;
    } else if (line.startsWith('+') && !line.startsWith('+++')) {
      addedLines[curNew] = true;
      curNew++;
    } else if (line.startsWith(' ')) {
      curOld++;
      curNew++;
    }
  }
  return { hunks, deletionsBefore, addedLines };
}

export function buildContextPlan(
  totalLines: number,
  diffInfo: ParsedDiff,
  parsedRange: { start: number; end: number } | null,
  expansions: GapExpansions
): ContextPlanItem[] {
  const anchors: Array<{ start: number; end: number }> = [];
  const pad = 3;
  if (diffInfo.hunks.length > 0) {
    for (const h of diffInfo.hunks) {
      const end = h.newCount > 0 ? h.newStart + h.newCount - 1 : h.newStart;
      anchors.push({
        start: Math.max(1, h.newStart - pad),
        end: Math.min(totalLines, Math.max(h.newStart, end) + pad),
      });
    }
  } else if (parsedRange && parsedRange.start > 0) {
    anchors.push({
      start: Math.max(1, parsedRange.start - pad),
      end: Math.min(totalLines, (parsedRange.end || parsedRange.start) + pad),
    });
  }
  if (anchors.length === 0) {
    return [{ type: 'lines', start: 1, end: totalLines }];
  }
  anchors.sort((a, b) => a.start - b.start);
  const merged: Array<{ start: number; end: number }> = [];
  for (const cur of anchors) {
    const last = merged[merged.length - 1];
    if (!last || cur.start > last.end + 1) merged.push({ start: cur.start, end: cur.end });
    else last.end = Math.max(last.end, cur.end);
  }

  const items: ContextPlanItem[] = [];
  const firstStart = merged[0].start;
  const topShowStart = Math.max(1, firstStart - (expansions.top?.before || 0));
  if (topShowStart > 1) {
    items.push({ type: 'gap', key: 'top', remaining: topShowStart - 1, canBefore: true, canAfter: false });
  }
  if (topShowStart < firstStart) {
    items.push({ type: 'lines', start: topShowStart, end: firstStart - 1 });
  }

  for (let i = 0; i < merged.length; i++) {
    const win = merged[i];
    items.push({ type: 'lines', start: win.start, end: win.end });
    if (i < merged.length - 1) {
      const next = merged[i + 1];
      const gapKey = `gap-${win.end}-${next.start}`;
      const gExp = expansions[gapKey] || {};
      const afterStart = win.end + 1;
      const afterEnd = Math.min(next.start - 1, win.end + (gExp.after || 0));
      const beforeEnd = next.start - 1;
      const beforeStart = Math.max(afterEnd + 1, next.start - (gExp.before || 0));
      if (afterEnd >= afterStart) items.push({ type: 'lines', start: afterStart, end: afterEnd });
      const rem = beforeStart - afterEnd - 1;
      if (rem > 0) {
        items.push({ type: 'gap', key: gapKey, remaining: rem, canBefore: true, canAfter: true });
      }
      if (beforeEnd >= beforeStart) items.push({ type: 'lines', start: beforeStart, end: beforeEnd });
    }
  }

  const lastEnd = merged[merged.length - 1].end;
  const botShowEnd = Math.min(totalLines, lastEnd + (expansions.bottom?.after || 0));
  if (botShowEnd > lastEnd) items.push({ type: 'lines', start: lastEnd + 1, end: botShowEnd });
  if (botShowEnd < totalLines) {
    items.push({ type: 'gap', key: 'bottom', remaining: totalLines - botShowEnd, canBefore: false, canAfter: true });
  }
  return items;
}

export function buildBreadcrumbs(
  resolvedPath: string,
  workspacePath: string,
  relativePath: string,
  workspaceName: string,
  isDirectory: boolean
): BreadcrumbSegment[] {
  const normAbs = String(resolvedPath || '').replace(/\\/g, '/').replace(/\/+$/, '');
  const normWs = String(workspacePath || '').replace(/\\/g, '/').replace(/\/+$/, '');

  if (normAbs.startsWith('/')) {
    const parts = normAbs.split('/').filter(Boolean);
    const segs: BreadcrumbSegment[] = [];
    let accAbs = '';
    for (let i = 0; i < parts.length; i++) {
      accAbs += `/${parts[i]}`;
      const isLastFile = !isDirectory && i === parts.length - 1;
      const inWs = Boolean(normWs && (accAbs === normWs || accAbs.startsWith(`${normWs}/`)));
      const rel = normWs && accAbs === normWs
        ? '.'
        : normWs && accAbs.startsWith(`${normWs}/`)
          ? accAbs.slice(normWs.length + 1)
          : accAbs;
      segs.push({
        label: i === 0 ? `/${parts[i]}` : parts[i],
        relativePath: rel,
        isFile: isLastFile,
        browsable: !isLastFile && inWs,
        ext: isLastFile ? getFileExt(parts[i]) : undefined,
      });
    }
    if (segs.length > 0) return segs;
  }

  const cleanRel = String(relativePath || '.').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  const rootLabel = workspaceName || '.';
  if (!cleanRel || cleanRel === '.') {
    return [{ label: rootLabel, relativePath: '.', isFile: false, browsable: true }];
  }
  const parts = cleanRel.split('/').filter(Boolean);
  const segs: BreadcrumbSegment[] = [{ label: rootLabel, relativePath: '.', isFile: false, browsable: true }];
  let acc = '';
  for (let i = 0; i < parts.length; i++) {
    acc = acc ? `${acc}/${parts[i]}` : parts[i];
    const isLastFile = !isDirectory && i === parts.length - 1;
    segs.push({
      label: parts[i],
      relativePath: acc,
      isFile: isLastFile,
      browsable: !isLastFile,
      ext: isLastFile ? getFileExt(parts[i]) : undefined,
    });
  }
  return segs;
}
