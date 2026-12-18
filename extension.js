'use strict';
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const execFileAsync = promisify(execFile);
let ctxRef = null;

const BLOCKED_PATH_PATTERNS = [
  /ostro-cowork\.db$/i,
  /application support[\\/]+ostro-cowork/i,
  /[\\/]ostro-data([\\/]|$)/i,
  /\.asar([\\/]|$)/i,
  /[\\/]\.(ssh|aws|gnupg|gemini)([\\/]|$)/i,
  /^\/etc\/(shadow|passwd|sudoers)$/i,
];

function stripUriAndRange(rawInput, explicitRange) {
  let clean = String(rawInput || '').trim().replace(/^`|`$/g, '');
  if (clean.startsWith('file://')) {
    try { clean = decodeURIComponent(new URL(clean).pathname); } catch { clean = clean.replace(/^file:\/\/+/, '/'); }
  }
  let range = explicitRange ? String(explicitRange).trim() : '';
  const hashMatch = clean.match(/#((?:Line\s+|L)?\d+(?:\s*-\s*L?\d+)?)$/i);
  if (hashMatch) {
    if (!range) range = hashMatch[1];
    clean = clean.slice(0, -hashMatch[0].length);
  } else {
    const colonMatch = clean.match(/:(\d+(?:-\d+)?)$/);
    if (colonMatch) {
      if (!range) range = 'L' + colonMatch[1];
      clean = clean.slice(0, -colonMatch[0].length);
    }
  }
  return { filePath: clean, lineRange: range };
}

function parseLineRange(range) {
  if (!range) return null;
  const m = String(range).match(/(?:Line\s+|L)?(\d+)(?:\s*-\s*(?:Line\s+|L)?(\d+))?/i);
  if (!m) return null;
  const start = Number(m[1]);
  const end = m[2] ? Number(m[2]) : start;
  return { start, end };
}

const IMAGE_MIME_BY_EXT = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  ico: 'image/x-icon',
  bmp: 'image/bmp',
};

const HIDDEN_DIR_NAMES = new Set(['.git', '.DS_Store', 'node_modules', 'dist']);

function isProtectedPath(candidate) {
  const norm = path.resolve(candidate).replace(/\\/g, '/');
  return BLOCKED_PATH_PATTERNS.some((re) => re.test(norm));
}

async function resolveSafeTarget(workspacePath, rawRelPath) {
  const base = workspacePath ? path.resolve(workspacePath) : '';
  const target = rawRelPath || '.';
  const candidate = path.isAbsolute(target)
    ? path.resolve(target)
    : base
      ? path.resolve(base, target)
      : '';
  if (!candidate) return { error: 'Select a project workspace to open relative files in the read-only editor.' };
  if (isProtectedPath(candidate)) return { error: 'No permission: protected system or application path.' };
  if (base && candidate !== base && !candidate.startsWith(base + path.sep)) {
    return { error: 'No permission: file is outside active workspace.' };
  }
  const realCandidate = await fs.realpath(candidate).catch(() => candidate);
  const realBase = base ? await fs.realpath(base).catch(() => base) : '';
  if (isProtectedPath(realCandidate) || (realBase && realCandidate !== realBase && !realCandidate.startsWith(realBase + path.sep))) {
    return { error: 'No permission: protected target path.' };
  }
  const relativePath = base ? path.relative(base, candidate).split(path.sep).join('/') || '.' : target;
  return { base, candidate, relativePath, workspaceName: base ? path.basename(base) : '' };
}

async function readDirectoryEntries(dirAbsPath, relPath) {
  const list = await fs.readdir(dirAbsPath, { withFileTypes: true });
  return list
    .filter((d) => !HIDDEN_DIR_NAMES.has(d.name))
    .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name))
    .slice(0, 250)
    .map((d) => {
      const dotIdx = d.name.lastIndexOf('.');
      const ext = !d.isDirectory() && dotIdx > 0 ? d.name.slice(dotIdx + 1).toLowerCase() : '';
      return {
        name: d.name,
        isDirectory: d.isDirectory(),
        ext,
        relativePath: relPath === '.' ? d.name : relPath + '/' + d.name,
      };
    });
}

async function listDir(args) {
  if (!ctxRef) return { ok: false, error: 'Plugin inactive', entries: [] };
  const payload = args && typeof args === 'object' ? args : {};
  const workspacePath = String(payload.workspacePath || '').trim();
  const rawRel = String(payload.relativePath || '.').trim() || '.';
  try {
    const safe = await resolveSafeTarget(workspacePath, rawRel);
    if (safe.error) return { ok: false, error: safe.error, entries: [] };
    const stat = await fs.stat(safe.candidate);
    if (!stat.isDirectory()) return { ok: false, error: 'Target is not a directory', entries: [] };
    const entries = await readDirectoryEntries(safe.candidate, safe.relativePath);
    return { ok: true, relativePath: safe.relativePath, entries };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err), entries: [] };
  }
}

function buildSyntheticUnifiedDiff(content, editTarget, editReplacement, fallbackDiffText) {
  const rep = String(editReplacement || '').replace(/\r\n/g, '\n');
  const tgt = String(editTarget || '').replace(/\r\n/g, '\n');
  const doc = String(content || '').replace(/\r\n/g, '\n');
  if (rep) {
    const idx = doc.indexOf(rep);
    if (idx >= 0) {
      const startLine = doc.slice(0, idx).split('\n').length;
      const oldArr = tgt ? tgt.split('\n') : [];
      const newArr = rep.split('\n');
      let prefix = 0;
      while (prefix < oldArr.length && prefix < newArr.length && oldArr[prefix] === newArr[prefix]) prefix++;
      let suffix = 0;
      while (
        suffix < oldArr.length - prefix &&
        suffix < newArr.length - prefix &&
        oldArr[oldArr.length - 1 - suffix] === newArr[newArr.length - 1 - suffix]
      ) {
        suffix++;
      }
      const ctxStart = Math.max(0, prefix - 2);
      const oldEnd = Math.min(oldArr.length, oldArr.length - suffix + 2);
      const newEnd = Math.min(newArr.length, newArr.length - suffix + 2);
      const hunkStart = startLine + ctxStart;
      const out = ['@@ -' + hunkStart + ',' + (oldEnd - ctxStart) + ' +' + hunkStart + ',' + (newEnd - ctxStart) + ' @@'];
      for (let i = ctxStart; i < prefix; i++) out.push(' ' + newArr[i]);
      for (let i = prefix; i < oldArr.length - suffix; i++) out.push('-' + oldArr[i]);
      for (let i = prefix; i < newArr.length - suffix; i++) out.push('+' + newArr[i]);
      for (let i = newArr.length - suffix; i < newEnd; i++) out.push(' ' + newArr[i]);
      return out.join('\n');
    }
  }
  if (tgt || rep) {
    const out = ['@@ -1,' + (tgt ? tgt.split('\n').length : 0) + ' +1,' + (rep ? rep.split('\n').length : 0) + ' @@'];
    if (tgt) tgt.split('\n').forEach((l) => out.push('-' + l));
    if (rep) rep.split('\n').forEach((l) => out.push('+' + l));
    return out.join('\n');
  }
  return String(fallbackDiffText || '').trim();
}

async function openFile(args) {
  if (!ctxRef) return { ok: false, error: 'Plugin inactive' };
  const payload = args && typeof args === 'object' ? args : {};
  const workspacePath = String(payload.workspacePath || '').trim();
  const rawInput = payload.relativePath || payload.fullPath || payload.filePath || payload.target || '';
  const { filePath, lineRange } = stripUriAndRange(rawInput, payload.lineRange);
  const mode = ['edit', 'explore', 'analyze'].includes(payload.mode) ? payload.mode : 'readonly';
  const showDiff = Boolean(payload.showDiff);

  let content = typeof payload.content === 'string' ? payload.content : '';
  let resolvedPath = filePath;
  let relativePath = filePath;
  let workspaceName = workspacePath ? path.basename(path.resolve(workspacePath)) : '';
  let diff = typeof payload.diff === 'string' ? payload.diff : '';
  let entries = [];
  let isDirectory = false;
  let imageDataUrl = '';
  let byteSize = 0;
  let error = '';

  if (content === '' && filePath) {
    try {
      const safe = await resolveSafeTarget(workspacePath, filePath);
      if (safe.error) {
        error = safe.error;
      } else {
        resolvedPath = safe.candidate;
        relativePath = safe.relativePath;
        workspaceName = safe.workspaceName || workspaceName;
        const stat = await fs.stat(safe.candidate);
        if (stat.isDirectory()) {
          isDirectory = true;
          entries = await readDirectoryEntries(safe.candidate, relativePath);
        } else {
          const ext = path.extname(safe.candidate).slice(1).toLowerCase();
          const mime = IMAGE_MIME_BY_EXT[ext];
          if (mime) {
            const buf = await fs.readFile(safe.candidate);
            byteSize = buf.byteLength;
            imageDataUrl = buf.byteLength <= 5 * 1024 * 1024 ? 'data:' + mime + ';base64,' + buf.toString('base64') : '';
          } else {
            const raw = await fs.readFile(safe.candidate, 'utf8');
            byteSize = Buffer.byteLength(raw, 'utf8');
            content = raw.length > 120000 ? raw.slice(0, 120000) + '\n// ... truncated at 120KB ...' : raw;
            if (!diff && (showDiff || mode === 'edit')) {
              if (safe.base) {
                const { stdout } = await execFileAsync('git', ['diff', '--', relativePath], { cwd: safe.base }).catch(() => ({ stdout: '' }));
                diff = stdout.trim();
                if (!diff) {
                  const { stdout: stOut } = await execFileAsync('git', ['status', '--porcelain', '--', relativePath], { cwd: safe.base }).catch(() => ({ stdout: '' }));
                  if (stOut.trim().startsWith('??')) {
                    const fileLines = content.split('\n');
                    diff = '@@ -0,0 +1,' + fileLines.length + ' @@\n' + fileLines.map((l) => '+' + l).join('\n');
                  }
                }
              }
              if (!diff) {
                diff = buildSyntheticUnifiedDiff(content, payload.editTarget, payload.editReplacement, payload.diffText);
              }
            }
          }
        }
      }
    } catch (err) {
      error = err instanceof Error ? err.message : String(err);
    }
  } else if (!filePath && !content) {
    error = 'No file path provided.';
  }

  const title = path.basename(relativePath || resolvedPath || 'Read-Only Editor') || 'Workspace';
  const modeLabel = mode === 'edit' ? 'Edited' : mode === 'explore' ? 'Explored' : mode === 'analyze' ? 'Analyzed' : 'Read-Only';
  const drawerData = {
    workspacePath,
    workspaceName,
    relativePath,
    resolvedPath,
    lineRange,
    parsedRange: parseLineRange(lineRange),
    mode,
    showDiff,
    isDirectory,
    entries,
    imageDataUrl,
    byteSize,
    added: typeof payload.added === 'number' ? payload.added : undefined,
    removed: typeof payload.removed === 'number' ? payload.removed : undefined,
    content,
    diff,
    error,
    readOnly: true,
  };

  ctxRef.drawer?.open({
    viewId: 'readonly-file-editor',
    title,
    subtitle: modeLabel + ' · ' + (relativePath || resolvedPath || '') + (lineRange ? ' (' + lineRange + ')' : ''),
    hideSubtitle: true,
    data: drawerData,
  });
  return { ok: !error, ...drawerData };
}

function activate(context) {
  ctxRef = context;
  context.commands.registerCommand('readonly-editor.openFile', (args) => openFile(args));
  context.commands.registerCommand('readonly-editor.listDir', (args) => listDir(args));
  try {
    context.commands.registerCommand('file-viewer.openFile', (args) => openFile(args));
  } catch {
    // Optional legacy alias already registered by another installed viewer plugin
  }
  context.services?.provide('readonly-editor', { openFile, listDir });
}

function deactivate() {
  ctxRef = null;
}

function getManifest() {
  return {
    id: 'ostro.plugins.readonly-file-editor-plugin',
    name: 'Read-Only File Editor',
    version: '1.0.0',
    isSystem: true,
    capabilities: ['chat.drawer', 'file.viewer', 'diff.viewer', 'readonly.editor'],
  };
}

module.exports = { activate, deactivate, getManifest };
