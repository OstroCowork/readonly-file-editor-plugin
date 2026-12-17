import React, { useMemo, useState } from 'react';
import { EXT_TO_PRISM, highlightPrismLines } from './codeHelpers';

export type PreviewKind = 'markdown' | 'svg' | 'html' | 'csv' | 'tsv' | 'json' | 'image' | 'none';

export function getPreviewSupport(
  ext: string,
  isDirectory: boolean,
  hasImageDataUrl: boolean
): { kind: PreviewKind; defaultMode: 'preview' | 'raw' } {
  if (isDirectory) return { kind: 'none', defaultMode: 'raw' };
  if (hasImageDataUrl || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'ico', 'bmp'].includes(ext)) {
    return { kind: 'image', defaultMode: 'preview' };
  }
  if (ext === 'md' || ext === 'markdown' || ext === 'mdx') return { kind: 'markdown', defaultMode: 'preview' };
  if (ext === 'svg') return { kind: 'svg', defaultMode: 'preview' };
  if (ext === 'html' || ext === 'htm') return { kind: 'html', defaultMode: 'preview' };
  if (ext === 'csv') return { kind: 'csv', defaultMode: 'preview' };
  if (ext === 'tsv') return { kind: 'tsv', defaultMode: 'preview' };
  if (ext === 'json') return { kind: 'json', defaultMode: 'raw' };
  return { kind: 'none', defaultMode: 'raw' };
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|\*[^*]+\*|\[([^\]]+)\]\(([^)]+)\))/g;
  let last = 0;
  let idx = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) tokens.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('`')) {
      tokens.push(
        <code
          key={idx++}
          className="font-mono text-[11px] text-sky-300"
          style={{ borderRadius: 4, backgroundColor: '#1e2330', padding: '2px 6px' }}
        >
          {tok.slice(1, -1)}
        </code>
      );
    } else if (tok.startsWith('**') || tok.startsWith('__')) {
      tokens.push(<strong key={idx++} className="font-semibold text-white">{tok.slice(2, -2)}</strong>);
    } else if (tok.startsWith('~~')) {
      tokens.push(<del key={idx++} className="text-slate-500">{tok.slice(2, -2)}</del>);
    } else if (tok.startsWith('*')) {
      tokens.push(<em key={idx++} className="italic text-slate-200">{tok.slice(1, -1)}</em>);
    } else if (m[2] && m[3]) {
      const safeHref = /^(https?:|mailto:|#)/i.test(m[3]) ? m[3] : undefined;
      tokens.push(
        <a key={idx++} href={safeHref} target="_blank" rel="noreferrer" className="text-sky-400 underline hover:text-sky-300">
          {m[2]}
        </a>
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) tokens.push(text.slice(last));
  return tokens;
}

function MarkdownPreview({ content }: { content: string }) {
  const blocks = useMemo(() => {
    const lines = content.split(/\r?\n/);
    const out: React.ReactNode[] = [];
    let i = 0;
    let k = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^\s*```/.test(line)) {
        const langRaw = line.replace(/^\s*```/, '').trim().toLowerCase();
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        const rawCode = codeLines.join('\n');
        const prismLang = EXT_TO_PRISM[langRaw] || langRaw;
        const htmlLines = highlightPrismLines(rawCode, prismLang);
        out.push(
          <pre
            key={k++}
            className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-200"
            style={{ borderRadius: 8, border: '1px solid #2a2d3a', backgroundColor: '#0e1015', padding: 12 }}
          >
            {htmlLines
              ? htmlLines.map((hl, li) => <div key={li} dangerouslySetInnerHTML={{ __html: hl || ' ' }} />)
              : rawCode}
          </pre>
        );
        continue;
      }
      const hm = line.match(/^(#{1,6})\s+(.+)$/);
      if (hm) {
        const lvl = hm[1].length;
        const cls = lvl === 1 ? 'text-xl font-bold text-white border-b border-[#252834] pb-1.5 mt-2' : lvl === 2 ? 'text-base font-semibold text-white mt-3' : 'text-sm font-semibold text-slate-100 mt-2';
        out.push(<div key={k++} className={cls}>{renderInlineMarkdown(hm[2])}</div>);
        i++;
        continue;
      }
      if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
        out.push(<hr key={k++} className="my-3 border-[#272a36]" />);
        i++;
        continue;
      }
      if (line.includes('|') && i + 1 < lines.length && /^\s*\|?\s*[-:]+/.test(lines[i + 1])) {
        const splitRow = (r: string) => r.trim().replace(/^\|+|\|+$/g, '').split('|').map((c) => c.trim());
        const headers = splitRow(line);
        i += 2;
        const rows: string[][] = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        out.push(
          <div key={k++} className="overflow-x-auto" style={{ borderRadius: 8, border: '1px solid #282b38' }}>
            <table className="w-full border-collapse text-left text-[11px]">
              <thead style={{ backgroundColor: '#181b23', color: '#e2e8f0' }}>
                <tr>{headers.map((hd, hi) => <th key={hi} style={{ borderBottom: '1px solid #282b38', padding: '6px 12px' }} className="font-semibold">{renderInlineMarkdown(hd)}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r, ri) => (
                  <tr key={ri} style={{ borderTop: '1px solid #222530', backgroundColor: ri % 2 === 1 ? '#14161d' : 'transparent' }}>
                    {headers.map((_, ci) => <td key={ci} style={{ padding: '6px 12px', color: '#cbd5e1' }}>{renderInlineMarkdown(r[ci] || '')}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        continue;
      }
      if (/^\s*>\s?/.test(line)) {
        const q: string[] = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          q.push(lines[i].replace(/^\s*>\s?/, ''));
          i++;
        }
        out.push(
          <blockquote key={k++} className="border-l-2 border-sky-500/60 bg-sky-500/5 px-3 py-1.5 text-slate-300">
            {renderInlineMarkdown(q.join(' '))}
          </blockquote>
        );
        continue;
      }
      if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
        const ordered = /^\s*\d+\./.test(line);
        const items: string[] = [];
        while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, ''));
          i++;
        }
        out.push(
          ordered ? (
            <ol key={k++} className="list-decimal space-y-1 pl-5 text-slate-200">
              {items.map((it, li) => <li key={li}>{renderInlineMarkdown(it)}</li>)}
            </ol>
          ) : (
            <ul key={k++} className="list-disc space-y-1 pl-5 text-slate-200">
              {items.map((it, li) => <li key={li}>{renderInlineMarkdown(it)}</li>)}
            </ul>
          )
        );
        continue;
      }
      if (!line.trim()) { i++; continue; }
      const pLines: string[] = [line];
      i++;
      while (i < lines.length && lines[i].trim() && !/^\s*(#{1,6}\s|```|>|\s*[-*+]\s|\s*\d+\.\s|[-*_]{3,})/.test(lines[i])) {
        pLines.push(lines[i]);
        i++;
      }
      out.push(<p key={k++} className="leading-relaxed text-slate-200">{renderInlineMarkdown(pLines.join(' '))}</p>);
    }
    return out;
  }, [content]);

  return <div className="space-y-3 p-4 text-[13px] leading-relaxed">{blocks}</div>;
}

function DelimitedTablePreview({ content, delimiter }: { content: string; delimiter: string }) {
  const rows = useMemo(() => {
    const parseLine = (line: string): string[] => {
      if (delimiter === '\t') return line.split('\t');
      const cells: string[] = [];
      let cur = '';
      let inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
          else inQ = !inQ;
        } else if (ch === delimiter && !inQ) {
          cells.push(cur);
          cur = '';
        } else cur += ch;
      }
      cells.push(cur);
      return cells;
    };
    return content.split(/\r?\n/).filter((l) => l.length > 0).slice(0, 500).map(parseLine);
  }, [content, delimiter]);

  if (rows.length === 0) return <p className="p-4 text-xs text-slate-500">Empty table.</p>;
  const [header, ...body] = rows;
  return (
    <div className="overflow-auto p-3">
      <table className="w-full border-collapse rounded-lg border border-[#2a2d3a] text-left font-mono text-[11px]">
        <thead className="sticky top-0 bg-[#1a1d26] text-slate-200">
          <tr>{header.map((col, i) => <th key={i} className="border-b border-[#2a2d3a] px-2.5 py-1.5 font-semibold">{col}</th>)}</tr>
        </thead>
        <tbody>
          {body.map((r, ri) => (
            <tr key={ri} className="border-t border-[#222530] odd:bg-[#14161d] hover:bg-[#1d202b]">
              {header.map((_, ci) => <td key={ci} className="px-2.5 py-1 text-slate-300">{r[ci] ?? ''}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function JsonNode({ name, val, depth }: { name?: string; val: unknown; depth: number }) {
  const [open, setOpen] = useState(depth < 2);
  const isObj = val !== null && typeof val === 'object';
  if (!isObj) {
    const cls = typeof val === 'string' ? 'text-emerald-300' : typeof val === 'number' ? 'text-amber-300' : typeof val === 'boolean' ? 'text-sky-300' : 'text-slate-500';
    return (
      <div className="py-0.5 pl-4 font-mono text-[11px]">
        {name !== undefined && <span className="text-sky-200">{name}: </span>}
        <span className={cls}>{JSON.stringify(val)}</span>
      </div>
    );
  }
  const entries = Array.isArray(val) ? val.map((v, i) => [String(i), v] as const) : Object.entries(val as Record<string, unknown>);
  return (
    <div className="pl-3 font-mono text-[11px]">
      <button type="button" onClick={() => setOpen((v) => !v)} className="inline-flex cursor-pointer items-center gap-1 py-0.5 text-slate-300 hover:text-white">
        <span className="text-slate-500">{open ? '▾' : '▸'}</span>
        {name !== undefined && <span className="text-sky-200">{name}:</span>}
        <span className="text-slate-500">{Array.isArray(val) ? `[${entries.length}]` : `{${entries.length}}`}</span>
      </button>
      {open && <div className="border-l border-[#262936] pl-2">{entries.map(([k, v]) => <JsonNode key={k} name={k} val={v} depth={depth + 1} />)}</div>}
    </div>
  );
}

export function FileRichPreview({
  kind,
  content,
  imageDataUrl,
  fileName,
}: {
  kind: PreviewKind;
  content: string;
  imageDataUrl?: string;
  fileName: string;
}) {
  if (kind === 'markdown') return <MarkdownPreview content={content} />;
  if (kind === 'csv' || kind === 'tsv') {
    return <DelimitedTablePreview content={content} delimiter={kind === 'tsv' ? '\t' : ','} />;
  }
  if (kind === 'svg') {
    const svgSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(content)}`;
    return (
      <div className="flex h-full items-center justify-center p-6">
        <img src={svgSrc} alt={fileName} className="max-h-full max-w-full rounded-lg border border-[#2a2d3a] bg-[#181a22] p-4" />
      </div>
    );
  }
  if (kind === 'html') {
    return <iframe title={fileName} sandbox="" srcDoc={content} className="h-full w-full rounded-b-lg bg-white" />;
  }
  if (kind === 'image') {
    return imageDataUrl ? (
      <div className="flex h-full items-center justify-center p-6">
        <img src={imageDataUrl} alt={fileName} className="max-h-full max-w-full rounded-lg border border-[#2a2d3a] object-contain" />
      </div>
    ) : (
      <p className="p-4 text-xs text-slate-400">Image preview unavailable for large binary files.</p>
    );
  }
  if (kind === 'json') {
    try {
      const parsed = JSON.parse(content);
      return <div className="p-3"><JsonNode val={parsed} depth={0} /></div>;
    } catch {
      return <p className="p-4 text-xs text-amber-300">Invalid JSON — switch to Raw view to inspect source.</p>;
    }
  }
  return null;
}
