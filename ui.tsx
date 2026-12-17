import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BreadcrumbTreePopup } from './src/BreadcrumbTreePopup';
import {
  buildBreadcrumbs,
  buildContextPlan,
  EXT_TO_PRISM,
  getFileExt,
  highlightPrismLines,
  parseUnifiedDiff,
  type DirEntry,
  type GapExpansions,
} from './src/codeHelpers';
import { FileRichPreview, getPreviewSupport } from './src/PreviewRenderers';

export const slot = 'chat.drawer';
export const viewId = 'readonly-file-editor';

interface DrawerData {
  workspacePath?: string;
  workspaceName?: string;
  relativePath?: string;
  resolvedPath?: string;
  lineRange?: string;
  parsedRange?: { start: number; end: number } | null;
  mode?: string;
  showDiff?: boolean;
  isDirectory?: boolean;
  entries?: DirEntry[];
  imageDataUrl?: string;
  byteSize?: number;
  content?: string;
  diff?: string;
  error?: string;
}

function UnifiedDiffViewer({ diffText }: { diffText: string }) {
  const rows = useMemo(() => {
    const rawStr = String(diffText || '');
    const isUnified = /^@@ /m.test(rawStr);
    const raw = rawStr.split('\n');
    const out: Array<{ kind: 'hdr' | 'del' | 'add' | 'ctx'; oldNum: string; newNum: string; text: string }> = [];
    let curOld = 1;
    let curNew = 1;
    for (const line of raw) {
      const hm = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/);
      if (hm) {
        curOld = Number(hm[1]);
        curNew = Number(hm[2]);
        out.push({ kind: 'hdr', oldNum: '…', newNum: '…', text: line });
        continue;
      }
      if (line.startsWith('diff --git') || line.startsWith('index ') || line.startsWith('--- ') || line.startsWith('+++ ')) {
        continue;
      }
      if (line.startsWith('-')) {
        const text = isUnified ? line.slice(1) : line.startsWith('- ') ? line.slice(2) : line.slice(1);
        out.push({ kind: 'del', oldNum: String(curOld++), newNum: '', text });
      } else if (line.startsWith('+')) {
        const text = isUnified ? line.slice(1) : line.startsWith('+ ') ? line.slice(2) : line.slice(1);
        out.push({ kind: 'add', oldNum: '', newNum: String(curNew++), text });
      } else {
        const text = line.startsWith(' ') ? line.slice(1) : line;
        out.push({ kind: 'ctx', oldNum: String(curOld++), newNum: String(curNew++), text });
      }
    }
    return out;
  }, [diffText]);

  if (rows.length === 0) {
    return <div className="p-4 text-xs text-slate-500">No diff lines recorded for this edit.</div>;
  }

  return (
    <div data-diff-viewer="true" className="flex-1 overflow-auto bg-[#121318] py-1.5 font-mono text-[11px] leading-relaxed">
      {rows.map((r, i) => {
        if (r.kind === 'hdr') {
          return (
            <div
              key={i}
              style={{ backgroundColor: 'var(--ostro-surface, #1a2232)', color: '#7dd3fc', borderTop: '1px solid var(--ostro-border, #263044)', borderBottom: '1px solid var(--ostro-border, #263044)', padding: '3px 12px' }}
            >
              {r.text}
            </div>
          );
        }
        const isDel = r.kind === 'del';
        const isAdd = r.kind === 'add';
        return (
          <div
            key={i}
            style={{
              display: 'flex',
              gap: 10,
              padding: '0 12px',
              backgroundColor: isDel ? 'rgba(244, 63, 94, 0.16)' : isAdd ? 'rgba(16, 185, 129, 0.16)' : 'transparent',
              color: isDel ? '#fecdd3' : isAdd ? '#bbf7d0' : '#cbd5e1',
            }}
          >
            <span style={{ width: 32, flexShrink: 0, textAlign: 'right', color: isDel ? '#fb7185' : '#475569', userSelect: 'none' }}>
              {r.oldNum}
            </span>
            <span style={{ width: 32, flexShrink: 0, textAlign: 'right', color: isAdd ? '#34d399' : '#475569', userSelect: 'none' }}>
              {r.newNum}
            </span>
            <span style={{ width: 12, flexShrink: 0, color: isDel ? '#fb7185' : isAdd ? '#34d399' : '#64748b', userSelect: 'none' }}>
              {isDel ? '-' : isAdd ? '+' : ' '}
            </span>
            <span className="whitespace-pre font-mono">{r.text || ' '}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function ReadOnlyEditorDrawer({
  drawerData,
  executePluginCommand,
}: {
  drawerData?: DrawerData;
  executePluginCommand?: (id: string, ...args: unknown[]) => Promise<unknown>;
}) {
  const relPath = String(drawerData?.relativePath || '');
  const extRaw = getFileExt(relPath);
  const previewSupport = getPreviewSupport(
    extRaw,
    Boolean(drawerData?.isDirectory),
    Boolean(drawerData?.imageDataUrl)
  );
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>(previewSupport.defaultMode);
  const [diffViewMode, setDiffViewMode] = useState<'diff' | 'full'>(drawerData?.showDiff ? 'diff' : 'full');
  const [expansions, setExpansions] = useState<GapExpansions>({});
  const highlightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setViewMode(previewSupport.defaultMode);
  }, [drawerData?.resolvedPath, relPath, previewSupport.defaultMode]);

  useEffect(() => {
    setDiffViewMode(drawerData?.showDiff ? 'diff' : 'full');
    setExpansions({});
  }, [drawerData?.resolvedPath, relPath, drawerData?.showDiff, drawerData?.diff]);

  useEffect(() => {
    if (viewMode === 'raw' && highlightRef.current?.scrollIntoView) {
      highlightRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [drawerData?.resolvedPath, drawerData?.lineRange, viewMode, diffViewMode]);

  if (!drawerData) return null;

  const contentStr = String(drawerData.content || '');
  const lines = useMemo(() => contentStr.split('\n'), [contentStr]);
  const prismLang = EXT_TO_PRISM[extRaw] || '';
  const prismHtmlLines = useMemo(
    () => (drawerData.isDirectory || !contentStr ? null : highlightPrismLines(contentStr, prismLang)),
    [contentStr, prismLang, drawerData.isDirectory]
  );
  const hasDiff = Boolean(String(drawerData.diff || '').trim());
  const isDiffActive = hasDiff && diffViewMode === 'diff';
  const diffInfo = useMemo(
    () => (isDiffActive ? parseUnifiedDiff(drawerData.diff || '') : { hunks: [], deletionsBefore: {}, addedLines: {} }),
    [drawerData.diff, isDiffActive]
  );
  const range = drawerData.parsedRange || null;
  const plan = useMemo(
    () =>
      isDiffActive && diffInfo.hunks.length > 0 && contentStr
        ? buildContextPlan(lines.length, diffInfo, range, expansions)
        : [{ type: 'lines' as const, start: 1, end: lines.length }],
    [isDiffActive, diffInfo, contentStr, lines.length, range, expansions]
  );
  const expandGap = (gapKey: string, dir: 'before' | 'after' | 'all', amount: number): void => {
    setExpansions((prev) => {
      const cur = prev[gapKey] || {};
      return {
        ...prev,
        [gapKey]: {
          before: dir === 'before' || dir === 'all' ? (cur.before || 0) + amount : cur.before,
          after: dir === 'after' || dir === 'all' ? (cur.after || 0) + amount : cur.after,
        },
      };
    });
  };
  const segments = useMemo(
    () =>
      buildBreadcrumbs(
        String(drawerData.resolvedPath || ''),
        String(drawerData.workspacePath || ''),
        relPath || '.',
        String(drawerData.workspaceName || ''),
        Boolean(drawerData.isDirectory)
      ),
    [drawerData.resolvedPath, drawerData.workspacePath, relPath, drawerData.workspaceName, drawerData.isDirectory]
  );

  const openChildEntry = (entry: DirEntry): void => {
    void executePluginCommand?.('readonly-editor.openFile', {
      workspacePath: drawerData.workspacePath || '',
      relativePath: entry.relativePath,
      mode: entry.isDirectory ? 'explore' : 'analyze',
    });
  };

  return (
    <div className="flex h-full flex-col text-xs text-slate-200 select-text">
      <BreadcrumbTreePopup
        segments={segments}
        workspacePath={drawerData.workspacePath || ''}
        activeRelativePath={relPath || '.'}
        previewKind={previewSupport.kind}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        hasDiff={hasDiff}
        diffViewMode={diffViewMode}
        onChangeDiffViewMode={setDiffViewMode}
        executePluginCommand={executePluginCommand}
      />

      {drawerData.error ? (
        <div className="m-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-rose-300">
          {drawerData.error}
        </div>
      ) : drawerData.isDirectory ? (
        <div className="flex-1 overflow-auto p-2 space-y-0.5">
          {(drawerData.entries || []).length === 0 ? (
            <p className="p-3 text-slate-500">Empty directory.</p>
          ) : (
            (drawerData.entries || []).map((entry) => (
              <button
                key={entry.relativePath}
                type="button"
                onClick={() => openChildEntry(entry)}
                className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left font-mono text-[11px] text-slate-200 hover:bg-[#1e2029]"
              >
                <span className="truncate">{(entry.isDirectory ? '📁 ' : '📄 ') + entry.name}</span>
                <span className="text-[9px] uppercase text-slate-500">{entry.isDirectory ? 'dir' : 'file'}</span>
              </button>
            ))
          )}
        </div>
      ) : isDiffActive && (diffInfo.hunks.length === 0 || !contentStr) ? (
        <UnifiedDiffViewer diffText={String(drawerData.diff || '')} />
      ) : previewSupport.kind !== 'none' && viewMode === 'preview' && !isDiffActive ? (
        <div className="flex-1 overflow-auto bg-[#121318]">
          <FileRichPreview
            kind={previewSupport.kind}
            content={contentStr}
            imageDataUrl={drawerData.imageDataUrl}
            fileName={relPath.split('/').pop() || 'file'}
          />
        </div>
      ) : previewSupport.kind === 'image' && viewMode === 'raw' ? (
        <div className="flex-1 overflow-auto bg-[#121318] p-4 font-mono text-[11px] text-slate-300">
          <div className="rounded-lg border border-[#2a2d3a] bg-[#161820] p-3 space-y-1.5">
            <div><span className="text-slate-500">Path: </span>{drawerData.resolvedPath || relPath}</div>
            <div><span className="text-slate-500">Type: </span>{extRaw.toUpperCase()} Image</div>
            <div><span className="text-slate-500">Size: </span>{drawerData.byteSize ?? 0} bytes</div>
          </div>
        </div>
      ) : (
        <div
          data-diff-viewer={isDiffActive ? 'true' : undefined}
          className="flex-1 overflow-auto bg-[#121318] py-1.5 font-mono text-[11px] leading-relaxed"
        >
          {plan.map((item, pi) => {
            if (item.type === 'gap') {
              const showStepped = item.remaining > 10;
              return (
                <div
                  key={`gap-${item.key}-${pi}`}
                  style={{
                    margin: '2px 0',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    borderTop: '1px solid var(--ostro-border, #232530)',
                    borderBottom: '1px solid var(--ostro-border, #232530)',
                    backgroundColor: 'var(--ostro-surface, #181a22)',
                    padding: '4px 12px',
                    fontSize: 10,
                    color: 'var(--ostro-muted, #94a3b8)',
                  }}
                >
                  {item.canBefore && showStepped && (
                    <button
                      type="button"
                      onClick={() => expandGap(item.key, 'before', 10)}
                      style={{
                        cursor: 'pointer',
                        borderRadius: 4,
                        border: '1px solid var(--ostro-border, #2f3240)',
                        backgroundColor: 'var(--ostro-elevated, #22242e)',
                        padding: '2px 8px',
                        color: '#7dd3fc',
                      }}
                    >
                      ▲ +10 before
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => expandGap(item.key, 'all', item.remaining)}
                    style={{
                      cursor: 'pointer',
                      borderRadius: 4,
                      border: '1px solid var(--ostro-border, #2f3240)',
                      backgroundColor: 'var(--ostro-surface, #1d1f27)',
                      padding: '2px 8px',
                      color: 'var(--ostro-muted, #cbd5e1)',
                    }}
                  >
                    +{item.remaining} more {item.remaining === 1 ? 'line' : 'lines'}
                  </button>
                  {item.canAfter && showStepped && (
                    <button
                      type="button"
                      onClick={() => expandGap(item.key, 'after', 10)}
                      style={{
                        cursor: 'pointer',
                        borderRadius: 4,
                        border: '1px solid var(--ostro-border, #2f3240)',
                        backgroundColor: 'var(--ostro-elevated, #22242e)',
                        padding: '2px 8px',
                        color: '#7dd3fc',
                      }}
                    >
                      ▼ +10 after
                    </button>
                  )}
                </div>
              );
            }
            const rowEls: React.ReactNode[] = [];
            for (let lineNum = item.start; lineNum <= item.end; lineNum++) {
              const idx = lineNum - 1;
              const line = lines[idx] !== undefined ? lines[idx] : '';
              const isAdded = isDiffActive && Boolean(diffInfo.addedLines[lineNum]);
              const inRange = Boolean(range && lineNum >= range.start && lineNum <= range.end);
              const isFirstTarget = Boolean((range && lineNum === range.start) || (isAdded && !diffInfo.addedLines[lineNum - 1]));
              const htmlLine = prismHtmlLines && prismHtmlLines[idx] !== undefined ? prismHtmlLines[idx] : null;
              const dels = isDiffActive ? (diffInfo.deletionsBefore[lineNum] || []) : [];

              rowEls.push(
                <React.Fragment key={lineNum}>
                  {dels.map((d, di) => (
                    <div
                      key={`del-${lineNum}-${di}`}
                      style={{
                        display: 'flex',
                        gap: 12,
                        padding: '0 12px',
                        backgroundColor: 'rgba(244, 63, 94, 0.16)',
                        color: '#fecdd3',
                      }}
                    >
                      <span className="w-9 shrink-0 select-none text-right text-rose-400">{d.oldLine}</span>
                      <span className="whitespace-pre font-mono">{d.text || ' '}</span>
                    </div>
                  ))}
                  <div
                    ref={isFirstTarget ? highlightRef : undefined}
                    style={{
                      display: 'flex',
                      gap: 12,
                      padding: '0 12px',
                      backgroundColor: isAdded
                        ? 'rgba(16, 185, 129, 0.16)'
                        : inRange
                          ? 'rgba(56, 189, 248, 0.15)'
                          : 'transparent',
                    }}
                  >
                    <span
                      className={`w-9 shrink-0 select-none text-right ${
                        isAdded ? 'text-emerald-400' : 'text-slate-500'
                      }`}
                    >
                      {lineNum}
                    </span>
                    {htmlLine !== null ? (
                      <code
                        className={`language-${prismLang} whitespace-pre`}
                        dangerouslySetInnerHTML={{ __html: htmlLine || ' ' }}
                      />
                    ) : (
                      <span className="whitespace-pre text-slate-300">{line || ' '}</span>
                    )}
                  </div>
                </React.Fragment>
              );
            }
            return <React.Fragment key={`blk-${item.start}-${item.end}`}>{rowEls}</React.Fragment>;
          })}
        </div>
      )}
    </div>
  );
}
