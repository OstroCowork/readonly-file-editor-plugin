import React, { useEffect, useRef, useState } from 'react';
import { FILE_BADGES, type BreadcrumbSegment, type DirEntry } from './codeHelpers';
import type { PreviewKind } from './PreviewRenderers';

interface BreadcrumbTreePopupProps {
  segments: BreadcrumbSegment[];
  workspacePath: string;
  activeRelativePath: string;
  previewKind: PreviewKind;
  viewMode: 'preview' | 'raw';
  onChangeViewMode: (mode: 'preview' | 'raw') => void;
  hasDiff?: boolean;
  diffViewMode?: 'diff' | 'full';
  onChangeDiffViewMode?: (mode: 'diff' | 'full') => void;
  executePluginCommand?: (id: string, ...args: unknown[]) => Promise<unknown>;
}

function EntryIcon({ entry }: { entry: DirEntry }) {
  if (entry.isDirectory) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" style={{ width: 14, height: 14, flexShrink: 0, color: '#94a3b8' }}>
        <path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z" />
      </svg>
    );
  }
  const badge = entry.ext ? FILE_BADGES[entry.ext] : undefined;
  if (badge) {
    return (
      <span
        className={`font-mono font-bold ${badge.cls}`}
        style={{ width: 16, flexShrink: 0, textAlign: 'center', fontSize: 9 }}
      >
        {badge.label}
      </span>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" style={{ width: 14, height: 14, flexShrink: 0, color: '#64748b' }}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

export function BreadcrumbTreePopup({
  segments,
  workspacePath,
  activeRelativePath,
  previewKind,
  viewMode,
  onChangeViewMode,
  hasDiff = false,
  diffViewMode = 'full',
  onChangeDiffViewMode,
  executePluginCommand,
}: BreadcrumbTreePopupProps) {
  const [openDirPath, setOpenDirPath] = useState<string | null>(null);
  const [popupLeft, setPopupLeft] = useState(4);
  const [entriesByDir, setEntriesByDir] = useState<Record<string, DirEntry[]>>({});
  const [expandedDirs, setExpandedDirs] = useState<Record<string, boolean>>({});
  const [loadingDir, setLoadingDir] = useState<string | null>(null);
  const [dirError, setDirError] = useState<string>('');
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  const loadDirEntries = async (dirRelPath: string): Promise<void> => {
    if (!executePluginCommand || entriesByDir[dirRelPath]) return;
    setLoadingDir(dirRelPath);
    setDirError('');
    try {
      const res = (await executePluginCommand('readonly-editor.listDir', {
        workspacePath,
        relativePath: dirRelPath,
      })) as { ok?: boolean; entries?: DirEntry[]; error?: string } | undefined;
      if (res && Array.isArray(res.entries)) {
        setEntriesByDir((prev) => ({ ...prev, [dirRelPath]: res.entries || [] }));
      } else if (res?.error) {
        setDirError(res.error);
      }
    } catch (err) {
      setDirError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingDir(null);
    }
  };

  useEffect(() => {
    setOpenDirPath(null);
    if (navRef.current) {
      navRef.current.scrollLeft = navRef.current.scrollWidth;
    }
  }, [activeRelativePath, workspacePath, segments.length]);

  useEffect(() => {
    if (openDirPath === null) return undefined;
    const onMouseDown = (ev: MouseEvent): void => {
      if (wrapRef.current && !wrapRef.current.contains(ev.target as Node)) {
        setOpenDirPath(null);
      }
    };
    const onKeyDown = (ev: KeyboardEvent): void => {
      if (ev.key === 'Escape') {
        ev.stopPropagation();
        setOpenDirPath(null);
      }
    };
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [openDirPath]);

  const togglePopupForSegment = (dirRelPath: string, ev: React.MouseEvent<HTMLButtonElement>): void => {
    if (openDirPath === dirRelPath) {
      setOpenDirPath(null);
      return;
    }
    const maxLeft = Math.max(4, (wrapRef.current?.clientWidth || 320) - 292);
    setPopupLeft(Math.max(4, Math.min(ev.currentTarget.offsetLeft, maxLeft)));
    setOpenDirPath(dirRelPath);
    setExpandedDirs({});
    void loadDirEntries(dirRelPath);
  };

  const handleEntryClick = (entry: DirEntry): void => {
    if (entry.isDirectory) {
      const nextOpen = !expandedDirs[entry.relativePath];
      setExpandedDirs((prev) => ({ ...prev, [entry.relativePath]: nextOpen }));
      if (nextOpen) void loadDirEntries(entry.relativePath);
      return;
    }
    setOpenDirPath(null);
    void executePluginCommand?.('readonly-editor.openFile', {
      workspacePath,
      relativePath: entry.relativePath,
      mode: 'analyze',
    });
  };

  const renderTreeRows = (dirRelPath: string, depth: number): React.ReactNode => {
    const items = entriesByDir[dirRelPath];
    if (!items) {
      if (loadingDir === dirRelPath) {
        return (
          <div style={{ paddingLeft: 12 + depth * 16, paddingTop: 6, paddingBottom: 6, fontSize: 11, color: '#64748b' }}>
            Loading...
          </div>
        );
      }
      return null;
    }
    if (items.length === 0) {
      return (
        <div style={{ paddingLeft: 12 + depth * 16, paddingTop: 4, paddingBottom: 4, fontSize: 11, color: '#64748b' }}>
          Empty folder
        </div>
      );
    }
    return items.map((entry) => {
      const isExpanded = Boolean(expandedDirs[entry.relativePath]);
      const isActivePath =
        activeRelativePath === entry.relativePath ||
        (entry.isDirectory && activeRelativePath.startsWith(entry.relativePath + '/'));
      return (
        <React.Fragment key={entry.relativePath}>
          <button
            type="button"
            onClick={() => handleEntryClick(entry)}
            style={{
              display: 'flex',
              width: '100%',
              alignItems: 'center',
              gap: 8,
              paddingLeft: 10 + depth * 16,
              paddingRight: 10,
              paddingTop: 5,
              paddingBottom: 5,
              borderRadius: 6,
              fontSize: 12,
              textAlign: 'left',
              cursor: 'pointer',
              border: 'none',
              backgroundColor: isActivePath ? '#252834' : 'transparent',
              color: isActivePath ? '#ffffff' : '#cbd5e1',
              fontWeight: isActivePath ? 500 : 400,
            }}
          >
            <EntryIcon entry={entry} />
            <span className="truncate">{entry.name}</span>
          </button>
          {entry.isDirectory && isExpanded && renderTreeRows(entry.relativePath, depth + 1)}
        </React.Fragment>
      );
    });
  };

  return (
    <div
      ref={wrapRef}
      style={{
        position: 'relative',
        zIndex: 30,
        display: 'flex',
        flexShrink: 0,
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        borderBottom: '1px solid #232530',
        backgroundColor: '#14151a',
        padding: '6px 8px',
      }}
    >
      <nav
        ref={navRef}
        aria-label="File breadcrumb"
        className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto text-[12px]"
      >
        {segments.map((seg, i) => {
          const isPopupOpenHere = seg.browsable && openDirPath === seg.relativePath;
          const fileBadge = seg.isFile && seg.ext ? FILE_BADGES[seg.ext] : undefined;
          return (
            <React.Fragment key={`${seg.relativePath}-${i}`}>
              {i > 0 && <span className="shrink-0 text-slate-500 select-none">›</span>}
              {seg.isFile ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 px-1 font-medium text-slate-100">
                  {fileBadge && (
                    <span className={`shrink-0 font-mono text-[10px] font-bold ${fileBadge.cls}`}>{fileBadge.label}</span>
                  )}
                  <span className="whitespace-nowrap">{seg.label}</span>
                </span>
              ) : seg.browsable ? (
                <button
                  type="button"
                  onClick={(ev) => togglePopupForSegment(seg.relativePath, ev)}
                  title={`Browse ${seg.label}`}
                  style={{
                    display: 'inline-flex',
                    flexShrink: 0,
                    alignItems: 'center',
                    borderRadius: 5,
                    padding: '2px 6px',
                    cursor: 'pointer',
                    border: 'none',
                    backgroundColor: isPopupOpenHere ? '#252834' : 'transparent',
                    color: isPopupOpenHere ? '#ffffff' : '#94a3b8',
                  }}
                >
                  <span className="whitespace-nowrap">{seg.label}</span>
                </button>
              ) : (
                <span
                  style={{
                    display: 'inline-flex',
                    flexShrink: 0,
                    alignItems: 'center',
                    padding: '2px 4px',
                    color: '#64748b',
                  }}
                >
                  <span className="whitespace-nowrap">{seg.label}</span>
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>

      {hasDiff && onChangeDiffViewMode && (
        <div
          role="group"
          aria-label="Diff View Option"
          style={{
            display: 'flex',
            flexShrink: 0,
            alignItems: 'center',
            gap: 2,
            borderRadius: 6,
            border: '1px solid #2c2f3b',
            backgroundColor: '#161820',
            padding: 2,
            fontSize: 11,
          }}
        >
          <button
            type="button"
            onClick={() => onChangeDiffViewMode('diff')}
            title="Show inline diff hunks (+10 before / +10 after)"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
              borderRadius: 4,
              padding: '2px 8px',
              border: 'none',
              fontWeight: diffViewMode === 'diff' ? 600 : 400,
              backgroundColor: diffViewMode === 'diff' ? '#2a2d3a' : 'transparent',
              color: diffViewMode === 'diff' ? '#34d399' : '#94a3b8',
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" style={{ width: 12, height: 12 }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M12 10v4M10 12h4M9 17h6" />
            </svg>
            <span>Diff</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeDiffViewMode('full')}
            title="Show full file"
            style={{
              cursor: 'pointer',
              borderRadius: 4,
              padding: '2px 8px',
              border: 'none',
              fontWeight: diffViewMode === 'full' ? 600 : 400,
              backgroundColor: diffViewMode === 'full' ? '#2a2d3a' : 'transparent',
              color: diffViewMode === 'full' ? '#ffffff' : '#94a3b8',
            }}
          >
            Full
          </button>
        </div>
      )}

      {previewKind !== 'none' && (
        <div
          role="group"
          aria-label="File View Mode"
          style={{
            display: 'flex',
            flexShrink: 0,
            alignItems: 'center',
            gap: 2,
            borderRadius: 6,
            border: '1px solid #2c2f3b',
            backgroundColor: '#161820',
            padding: 2,
            fontSize: 11,
          }}
        >
          <button
            type="button"
            onClick={() => onChangeViewMode('preview')}
            style={{
              cursor: 'pointer',
              borderRadius: 4,
              padding: '2px 10px',
              border: 'none',
              fontWeight: viewMode === 'preview' ? 600 : 400,
              backgroundColor: viewMode === 'preview' ? '#2a2d3a' : 'transparent',
              color: viewMode === 'preview' ? '#ffffff' : '#94a3b8',
            }}
          >
            Preview
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('raw')}
            style={{
              cursor: 'pointer',
              borderRadius: 4,
              padding: '2px 10px',
              border: 'none',
              fontWeight: viewMode === 'raw' ? 600 : 400,
              backgroundColor: viewMode === 'raw' ? '#2a2d3a' : 'transparent',
              color: viewMode === 'raw' ? '#ffffff' : '#94a3b8',
            }}
          >
            Raw
          </button>
        </div>
      )}

      {openDirPath !== null && (
        <div
          role="tree"
          aria-label="Directory Tree"
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: popupLeft,
            zIndex: 60,
            width: 288,
            maxHeight: 340,
            overflowY: 'auto',
            borderRadius: 12,
            border: '1px solid #2d303c',
            backgroundColor: '#161820',
            padding: 6,
            boxShadow: '0 20px 45px rgba(0, 0, 0, 0.72)',
          }}
        >
          {dirError ? (
            <div style={{ padding: '8px 12px', fontSize: 11, color: '#fda4af' }}>{dirError}</div>
          ) : (
            renderTreeRows(openDirPath, 0)
          )}
        </div>
      )}
    </div>
  );
}
