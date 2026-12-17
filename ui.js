"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// extensions/plugins/readonly-file-editor-plugin/ui.tsx
var ui_exports = {};
__export(ui_exports, {
  default: () => ReadOnlyEditorDrawer,
  slot: () => slot,
  viewId: () => viewId
});
module.exports = __toCommonJS(ui_exports);
var import_react3 = __toESM(require("react"));

// extensions/plugins/readonly-file-editor-plugin/src/BreadcrumbTreePopup.tsx
var import_react = __toESM(require("react"));

// extensions/plugins/readonly-file-editor-plugin/src/codeHelpers.ts
var import_prismjs = __toESM(require("prismjs"));
var EXT_TO_PRISM = {
  ts: "typescript",
  mts: "typescript",
  cts: "typescript",
  tsx: "tsx",
  jsx: "jsx",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  json: "json",
  md: "markdown",
  markdown: "markdown",
  mdx: "markdown",
  css: "css",
  scss: "scss",
  html: "markup",
  htm: "markup",
  xml: "markup",
  svg: "markup",
  py: "python",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  sql: "sql",
  yml: "yaml",
  yaml: "yaml",
  diff: "diff"
};
var FILE_BADGES = {
  ts: { label: "TS", cls: "text-sky-400" },
  tsx: { label: "\u269B", cls: "text-sky-400" },
  js: { label: "JS", cls: "text-amber-300" },
  jsx: { label: "\u269B", cls: "text-amber-300" },
  mjs: { label: "JS", cls: "text-amber-300" },
  cjs: { label: "JS", cls: "text-amber-300" },
  json: { label: "{}", cls: "text-amber-200" },
  md: { label: "M\u2193", cls: "text-sky-300" },
  markdown: { label: "M\u2193", cls: "text-sky-300" },
  mdx: { label: "M\u2193", cls: "text-sky-300" },
  css: { label: "#", cls: "text-sky-300" },
  scss: { label: "#", cls: "text-pink-300" },
  html: { label: "<>", cls: "text-orange-300" },
  htm: { label: "<>", cls: "text-orange-300" },
  svg: { label: "\u25C7", cls: "text-amber-300" },
  csv: { label: "\u229E", cls: "text-emerald-300" },
  tsv: { label: "\u229E", cls: "text-emerald-300" },
  py: { label: "PY", cls: "text-yellow-300" },
  sh: { label: ">_", cls: "text-purple-300" },
  yml: { label: "Y", cls: "text-rose-300" },
  yaml: { label: "Y", cls: "text-rose-300" },
  png: { label: "IMG", cls: "text-purple-300" },
  jpg: { label: "IMG", cls: "text-purple-300" },
  jpeg: { label: "IMG", cls: "text-purple-300" },
  webp: { label: "IMG", cls: "text-purple-300" },
  gif: { label: "IMG", cls: "text-purple-300" }
};
function getFileExt(nameOrPath) {
  const base = String(nameOrPath || "").split(/[\\/]/).pop() || "";
  const dot = base.lastIndexOf(".");
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : "";
}
function highlightPrismLines(code, lang) {
  if (!import_prismjs.default || !lang || !import_prismjs.default.languages || !import_prismjs.default.languages[lang]) return null;
  try {
    const html = import_prismjs.default.highlight(code, import_prismjs.default.languages[lang], lang);
    const rawLines = html.split("\n");
    const stack = [];
    return rawLines.map((raw) => {
      const prefix = stack.join("");
      const tagRe = /<\/?span\b[^>]*>/g;
      let m;
      while ((m = tagRe.exec(raw)) !== null) {
        if (m[0].startsWith("</")) stack.pop();
        else stack.push(m[0]);
      }
      return prefix + raw + "</span>".repeat(stack.length);
    });
  } catch {
    return null;
  }
}
function parseUnifiedDiff(diffText) {
  const hunks = [];
  const deletionsBefore = {};
  const addedLines = {};
  if (!diffText) return { hunks, deletionsBefore, addedLines };
  const rawLines = String(diffText).split("\n");
  let curOld = 1;
  let curNew = 1;
  let curHunk = null;
  for (const line of rawLines) {
    const hdr = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
    if (hdr) {
      curOld = Number(hdr[1]);
      curNew = Number(hdr[3]);
      curHunk = {
        oldStart: curOld,
        oldCount: hdr[2] !== void 0 ? Number(hdr[2]) : 1,
        newStart: curNew,
        newCount: hdr[4] !== void 0 ? Number(hdr[4]) : 1
      };
      hunks.push(curHunk);
      continue;
    }
    if (!curHunk) continue;
    if (line.startsWith("-") && !line.startsWith("---")) {
      if (!deletionsBefore[curNew]) deletionsBefore[curNew] = [];
      deletionsBefore[curNew].push({ oldLine: curOld, text: line.slice(1) });
      curOld++;
    } else if (line.startsWith("+") && !line.startsWith("+++")) {
      addedLines[curNew] = true;
      curNew++;
    } else if (line.startsWith(" ")) {
      curOld++;
      curNew++;
    }
  }
  return { hunks, deletionsBefore, addedLines };
}
function buildContextPlan(totalLines, diffInfo, parsedRange, expansions) {
  const anchors = [];
  const pad = 3;
  if (diffInfo.hunks.length > 0) {
    for (const h of diffInfo.hunks) {
      const end = h.newCount > 0 ? h.newStart + h.newCount - 1 : h.newStart;
      anchors.push({
        start: Math.max(1, h.newStart - pad),
        end: Math.min(totalLines, Math.max(h.newStart, end) + pad)
      });
    }
  } else if (parsedRange && parsedRange.start > 0) {
    anchors.push({
      start: Math.max(1, parsedRange.start - pad),
      end: Math.min(totalLines, (parsedRange.end || parsedRange.start) + pad)
    });
  }
  if (anchors.length === 0) {
    return [{ type: "lines", start: 1, end: totalLines }];
  }
  anchors.sort((a, b) => a.start - b.start);
  const merged = [];
  for (const cur of anchors) {
    const last = merged[merged.length - 1];
    if (!last || cur.start > last.end + 1) merged.push({ start: cur.start, end: cur.end });
    else last.end = Math.max(last.end, cur.end);
  }
  const items = [];
  const firstStart = merged[0].start;
  const topShowStart = Math.max(1, firstStart - (expansions.top?.before || 0));
  if (topShowStart > 1) {
    items.push({ type: "gap", key: "top", remaining: topShowStart - 1, canBefore: true, canAfter: false });
  }
  if (topShowStart < firstStart) {
    items.push({ type: "lines", start: topShowStart, end: firstStart - 1 });
  }
  for (let i = 0; i < merged.length; i++) {
    const win = merged[i];
    items.push({ type: "lines", start: win.start, end: win.end });
    if (i < merged.length - 1) {
      const next = merged[i + 1];
      const gapKey = `gap-${win.end}-${next.start}`;
      const gExp = expansions[gapKey] || {};
      const afterStart = win.end + 1;
      const afterEnd = Math.min(next.start - 1, win.end + (gExp.after || 0));
      const beforeEnd = next.start - 1;
      const beforeStart = Math.max(afterEnd + 1, next.start - (gExp.before || 0));
      if (afterEnd >= afterStart) items.push({ type: "lines", start: afterStart, end: afterEnd });
      const rem = beforeStart - afterEnd - 1;
      if (rem > 0) {
        items.push({ type: "gap", key: gapKey, remaining: rem, canBefore: true, canAfter: true });
      }
      if (beforeEnd >= beforeStart) items.push({ type: "lines", start: beforeStart, end: beforeEnd });
    }
  }
  const lastEnd = merged[merged.length - 1].end;
  const botShowEnd = Math.min(totalLines, lastEnd + (expansions.bottom?.after || 0));
  if (botShowEnd > lastEnd) items.push({ type: "lines", start: lastEnd + 1, end: botShowEnd });
  if (botShowEnd < totalLines) {
    items.push({ type: "gap", key: "bottom", remaining: totalLines - botShowEnd, canBefore: false, canAfter: true });
  }
  return items;
}
function buildBreadcrumbs(resolvedPath, workspacePath, relativePath, workspaceName, isDirectory) {
  const normAbs = String(resolvedPath || "").replace(/\\/g, "/").replace(/\/+$/, "");
  const normWs = String(workspacePath || "").replace(/\\/g, "/").replace(/\/+$/, "");
  if (normAbs.startsWith("/")) {
    const parts2 = normAbs.split("/").filter(Boolean);
    const segs2 = [];
    let accAbs = "";
    for (let i = 0; i < parts2.length; i++) {
      accAbs += `/${parts2[i]}`;
      const isLastFile = !isDirectory && i === parts2.length - 1;
      const inWs = Boolean(normWs && (accAbs === normWs || accAbs.startsWith(`${normWs}/`)));
      const rel = normWs && accAbs === normWs ? "." : normWs && accAbs.startsWith(`${normWs}/`) ? accAbs.slice(normWs.length + 1) : accAbs;
      segs2.push({
        label: i === 0 ? `/${parts2[i]}` : parts2[i],
        relativePath: rel,
        isFile: isLastFile,
        browsable: !isLastFile && inWs,
        ext: isLastFile ? getFileExt(parts2[i]) : void 0
      });
    }
    if (segs2.length > 0) return segs2;
  }
  const cleanRel = String(relativePath || ".").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  const rootLabel = workspaceName || ".";
  if (!cleanRel || cleanRel === ".") {
    return [{ label: rootLabel, relativePath: ".", isFile: false, browsable: true }];
  }
  const parts = cleanRel.split("/").filter(Boolean);
  const segs = [{ label: rootLabel, relativePath: ".", isFile: false, browsable: true }];
  let acc = "";
  for (let i = 0; i < parts.length; i++) {
    acc = acc ? `${acc}/${parts[i]}` : parts[i];
    const isLastFile = !isDirectory && i === parts.length - 1;
    segs.push({
      label: parts[i],
      relativePath: acc,
      isFile: isLastFile,
      browsable: !isLastFile,
      ext: isLastFile ? getFileExt(parts[i]) : void 0
    });
  }
  return segs;
}

// extensions/plugins/readonly-file-editor-plugin/src/BreadcrumbTreePopup.tsx
var import_jsx_runtime = require("react/jsx-runtime");
function EntryIcon({ entry }) {
  if (entry.isDirectory) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", style: { width: 14, height: 14, flexShrink: 0, color: "#94a3b8" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z" }) });
  }
  const badge = entry.ext ? FILE_BADGES[entry.ext] : void 0;
  if (badge) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "span",
      {
        className: `font-mono font-bold ${badge.cls}`,
        style: { width: 16, flexShrink: 0, textAlign: "center", fontSize: 9 },
        children: badge.label
      }
    );
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", style: { width: 14, height: 14, flexShrink: 0, color: "#64748b" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", { points: "14 2 14 8 20 8" })
  ] });
}
function BreadcrumbTreePopup({
  segments,
  workspacePath,
  activeRelativePath,
  previewKind,
  viewMode,
  onChangeViewMode,
  hasDiff = false,
  diffViewMode = "full",
  onChangeDiffViewMode,
  executePluginCommand
}) {
  const [openDirPath, setOpenDirPath] = (0, import_react.useState)(null);
  const [popupLeft, setPopupLeft] = (0, import_react.useState)(4);
  const [entriesByDir, setEntriesByDir] = (0, import_react.useState)({});
  const [expandedDirs, setExpandedDirs] = (0, import_react.useState)({});
  const [loadingDir, setLoadingDir] = (0, import_react.useState)(null);
  const [dirError, setDirError] = (0, import_react.useState)("");
  const wrapRef = (0, import_react.useRef)(null);
  const navRef = (0, import_react.useRef)(null);
  const loadDirEntries = async (dirRelPath) => {
    if (!executePluginCommand || entriesByDir[dirRelPath]) return;
    setLoadingDir(dirRelPath);
    setDirError("");
    try {
      const res = await executePluginCommand("readonly-editor.listDir", {
        workspacePath,
        relativePath: dirRelPath
      });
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
  (0, import_react.useEffect)(() => {
    setOpenDirPath(null);
    if (navRef.current) {
      navRef.current.scrollLeft = navRef.current.scrollWidth;
    }
  }, [activeRelativePath, workspacePath, segments.length]);
  (0, import_react.useEffect)(() => {
    if (openDirPath === null) return void 0;
    const onMouseDown = (ev) => {
      if (wrapRef.current && !wrapRef.current.contains(ev.target)) {
        setOpenDirPath(null);
      }
    };
    const onKeyDown = (ev) => {
      if (ev.key === "Escape") {
        ev.stopPropagation();
        setOpenDirPath(null);
      }
    };
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [openDirPath]);
  const togglePopupForSegment = (dirRelPath, ev) => {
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
  const handleEntryClick = (entry) => {
    if (entry.isDirectory) {
      const nextOpen = !expandedDirs[entry.relativePath];
      setExpandedDirs((prev) => ({ ...prev, [entry.relativePath]: nextOpen }));
      if (nextOpen) void loadDirEntries(entry.relativePath);
      return;
    }
    setOpenDirPath(null);
    void executePluginCommand?.("readonly-editor.openFile", {
      workspacePath,
      relativePath: entry.relativePath,
      mode: "analyze"
    });
  };
  const renderTreeRows = (dirRelPath, depth) => {
    const items = entriesByDir[dirRelPath];
    if (!items) {
      if (loadingDir === dirRelPath) {
        return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { paddingLeft: 12 + depth * 16, paddingTop: 6, paddingBottom: 6, fontSize: 11, color: "#64748b" }, children: "Loading..." });
      }
      return null;
    }
    if (items.length === 0) {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { paddingLeft: 12 + depth * 16, paddingTop: 4, paddingBottom: 4, fontSize: 11, color: "#64748b" }, children: "Empty folder" });
    }
    return items.map((entry) => {
      const isExpanded = Boolean(expandedDirs[entry.relativePath]);
      const isActivePath = activeRelativePath === entry.relativePath || entry.isDirectory && activeRelativePath.startsWith(entry.relativePath + "/");
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.default.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            onClick: () => handleEntryClick(entry),
            style: {
              display: "flex",
              width: "100%",
              alignItems: "center",
              gap: 8,
              paddingLeft: 10 + depth * 16,
              paddingRight: 10,
              paddingTop: 5,
              paddingBottom: 5,
              borderRadius: 6,
              fontSize: 12,
              textAlign: "left",
              cursor: "pointer",
              border: "none",
              backgroundColor: isActivePath ? "#252834" : "transparent",
              color: isActivePath ? "#ffffff" : "#cbd5e1",
              fontWeight: isActivePath ? 500 : 400
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntryIcon, { entry }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "truncate", children: entry.name })
            ]
          }
        ),
        entry.isDirectory && isExpanded && renderTreeRows(entry.relativePath, depth + 1)
      ] }, entry.relativePath);
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "div",
    {
      ref: wrapRef,
      style: {
        position: "relative",
        zIndex: 30,
        display: "flex",
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderBottom: "1px solid #232530",
        backgroundColor: "#14151a",
        padding: "6px 8px"
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "nav",
          {
            ref: navRef,
            "aria-label": "File breadcrumb",
            className: "flex min-w-0 flex-1 items-center gap-1 overflow-x-auto text-[12px]",
            children: segments.map((seg, i) => {
              const isPopupOpenHere = seg.browsable && openDirPath === seg.relativePath;
              const fileBadge = seg.isFile && seg.ext ? FILE_BADGES[seg.ext] : void 0;
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.default.Fragment, { children: [
                i > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "shrink-0 text-slate-500 select-none", children: "\u203A" }),
                seg.isFile ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "inline-flex shrink-0 items-center gap-1.5 px-1 font-medium text-slate-100", children: [
                  fileBadge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `shrink-0 font-mono text-[10px] font-bold ${fileBadge.cls}`, children: fileBadge.label }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "whitespace-nowrap", children: seg.label })
                ] }) : seg.browsable ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    onClick: (ev) => togglePopupForSegment(seg.relativePath, ev),
                    title: `Browse ${seg.label}`,
                    style: {
                      display: "inline-flex",
                      flexShrink: 0,
                      alignItems: "center",
                      borderRadius: 5,
                      padding: "2px 6px",
                      cursor: "pointer",
                      border: "none",
                      backgroundColor: isPopupOpenHere ? "#252834" : "transparent",
                      color: isPopupOpenHere ? "#ffffff" : "#94a3b8"
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "whitespace-nowrap", children: seg.label })
                  }
                ) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "span",
                  {
                    style: {
                      display: "inline-flex",
                      flexShrink: 0,
                      alignItems: "center",
                      padding: "2px 4px",
                      color: "#64748b"
                    },
                    children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "whitespace-nowrap", children: seg.label })
                  }
                )
              ] }, `${seg.relativePath}-${i}`);
            })
          }
        ),
        hasDiff && onChangeDiffViewMode && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            role: "group",
            "aria-label": "Diff View Option",
            style: {
              display: "flex",
              flexShrink: 0,
              alignItems: "center",
              gap: 2,
              borderRadius: 6,
              border: "1px solid #2c2f3b",
              backgroundColor: "#161820",
              padding: 2,
              fontSize: 11
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "button",
                {
                  type: "button",
                  onClick: () => onChangeDiffViewMode("diff"),
                  title: "Show inline diff hunks (+10 before / +10 after)",
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    cursor: "pointer",
                    borderRadius: 4,
                    padding: "2px 8px",
                    border: "none",
                    fontWeight: diffViewMode === "diff" ? 600 : 400,
                    backgroundColor: diffViewMode === "diff" ? "#2a2d3a" : "transparent",
                    color: diffViewMode === "diff" ? "#34d399" : "#94a3b8"
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", style: { width: 12, height: 12 }, children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 10v4M10 12h4M9 17h6" })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Diff" })
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  onClick: () => onChangeDiffViewMode("full"),
                  title: "Show full file",
                  style: {
                    cursor: "pointer",
                    borderRadius: 4,
                    padding: "2px 8px",
                    border: "none",
                    fontWeight: diffViewMode === "full" ? 600 : 400,
                    backgroundColor: diffViewMode === "full" ? "#2a2d3a" : "transparent",
                    color: diffViewMode === "full" ? "#ffffff" : "#94a3b8"
                  },
                  children: "Full"
                }
              )
            ]
          }
        ),
        previewKind !== "none" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            role: "group",
            "aria-label": "File View Mode",
            style: {
              display: "flex",
              flexShrink: 0,
              alignItems: "center",
              gap: 2,
              borderRadius: 6,
              border: "1px solid #2c2f3b",
              backgroundColor: "#161820",
              padding: 2,
              fontSize: 11
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  onClick: () => onChangeViewMode("preview"),
                  style: {
                    cursor: "pointer",
                    borderRadius: 4,
                    padding: "2px 10px",
                    border: "none",
                    fontWeight: viewMode === "preview" ? 600 : 400,
                    backgroundColor: viewMode === "preview" ? "#2a2d3a" : "transparent",
                    color: viewMode === "preview" ? "#ffffff" : "#94a3b8"
                  },
                  children: "Preview"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  onClick: () => onChangeViewMode("raw"),
                  style: {
                    cursor: "pointer",
                    borderRadius: 4,
                    padding: "2px 10px",
                    border: "none",
                    fontWeight: viewMode === "raw" ? 600 : 400,
                    backgroundColor: viewMode === "raw" ? "#2a2d3a" : "transparent",
                    color: viewMode === "raw" ? "#ffffff" : "#94a3b8"
                  },
                  children: "Raw"
                }
              )
            ]
          }
        ),
        openDirPath !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "div",
          {
            role: "tree",
            "aria-label": "Directory Tree",
            style: {
              position: "absolute",
              top: "calc(100% + 4px)",
              left: popupLeft,
              zIndex: 60,
              width: 288,
              maxHeight: 340,
              overflowY: "auto",
              borderRadius: 12,
              border: "1px solid #2d303c",
              backgroundColor: "#161820",
              padding: 6,
              boxShadow: "0 20px 45px rgba(0, 0, 0, 0.72)"
            },
            children: dirError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { padding: "8px 12px", fontSize: 11, color: "#fda4af" }, children: dirError }) : renderTreeRows(openDirPath, 0)
          }
        )
      ]
    }
  );
}

// extensions/plugins/readonly-file-editor-plugin/src/PreviewRenderers.tsx
var import_react2 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
function getPreviewSupport(ext, isDirectory, hasImageDataUrl) {
  if (isDirectory) return { kind: "none", defaultMode: "raw" };
  if (hasImageDataUrl || ["png", "jpg", "jpeg", "gif", "webp", "ico", "bmp"].includes(ext)) {
    return { kind: "image", defaultMode: "preview" };
  }
  if (ext === "md" || ext === "markdown" || ext === "mdx") return { kind: "markdown", defaultMode: "preview" };
  if (ext === "svg") return { kind: "svg", defaultMode: "preview" };
  if (ext === "html" || ext === "htm") return { kind: "html", defaultMode: "preview" };
  if (ext === "csv") return { kind: "csv", defaultMode: "preview" };
  if (ext === "tsv") return { kind: "tsv", defaultMode: "preview" };
  if (ext === "json") return { kind: "json", defaultMode: "raw" };
  return { kind: "none", defaultMode: "raw" };
}
function renderInlineMarkdown(text) {
  const tokens = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|\*[^*]+\*|\[([^\]]+)\]\(([^)]+)\))/g;
  let last = 0;
  let idx = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) tokens.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("`")) {
      tokens.push(
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "code",
          {
            className: "font-mono text-[11px] text-sky-300",
            style: { borderRadius: 4, backgroundColor: "#1e2330", padding: "2px 6px" },
            children: tok.slice(1, -1)
          },
          idx++
        )
      );
    } else if (tok.startsWith("**") || tok.startsWith("__")) {
      tokens.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { className: "font-semibold text-white", children: tok.slice(2, -2) }, idx++));
    } else if (tok.startsWith("~~")) {
      tokens.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("del", { className: "text-slate-500", children: tok.slice(2, -2) }, idx++));
    } else if (tok.startsWith("*")) {
      tokens.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("em", { className: "italic text-slate-200", children: tok.slice(1, -1) }, idx++));
    } else if (m[2] && m[3]) {
      const safeHref = /^(https?:|mailto:|#)/i.test(m[3]) ? m[3] : void 0;
      tokens.push(
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("a", { href: safeHref, target: "_blank", rel: "noreferrer", className: "text-sky-400 underline hover:text-sky-300", children: m[2] }, idx++)
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) tokens.push(text.slice(last));
  return tokens;
}
function MarkdownPreview({ content }) {
  const blocks = (0, import_react2.useMemo)(() => {
    const lines = content.split(/\r?\n/);
    const out = [];
    let i = 0;
    let k = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^\s*```/.test(line)) {
        const langRaw = line.replace(/^\s*```/, "").trim().toLowerCase();
        const codeLines = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        const rawCode = codeLines.join("\n");
        const prismLang = EXT_TO_PRISM[langRaw] || langRaw;
        const htmlLines = highlightPrismLines(rawCode, prismLang);
        out.push(
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "pre",
            {
              className: "overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-200",
              style: { borderRadius: 8, border: "1px solid #2a2d3a", backgroundColor: "#0e1015", padding: 12 },
              children: htmlLines ? htmlLines.map((hl, li) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { dangerouslySetInnerHTML: { __html: hl || " " } }, li)) : rawCode
            },
            k++
          )
        );
        continue;
      }
      const hm = line.match(/^(#{1,6})\s+(.+)$/);
      if (hm) {
        const lvl = hm[1].length;
        const cls = lvl === 1 ? "text-xl font-bold text-white border-b border-[#252834] pb-1.5 mt-2" : lvl === 2 ? "text-base font-semibold text-white mt-3" : "text-sm font-semibold text-slate-100 mt-2";
        out.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: cls, children: renderInlineMarkdown(hm[2]) }, k++));
        i++;
        continue;
      }
      if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
        out.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("hr", { className: "my-3 border-[#272a36]" }, k++));
        i++;
        continue;
      }
      if (line.includes("|") && i + 1 < lines.length && /^\s*\|?\s*[-:]+/.test(lines[i + 1])) {
        const splitRow = (r) => r.trim().replace(/^\|+|\|+$/g, "").split("|").map((c) => c.trim());
        const headers = splitRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
          rows.push(splitRow(lines[i]));
          i++;
        }
        out.push(
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "overflow-x-auto", style: { borderRadius: 8, border: "1px solid #282b38" }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("table", { className: "w-full border-collapse text-left text-[11px]", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("thead", { style: { backgroundColor: "#181b23", color: "#e2e8f0" }, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("tr", { children: headers.map((hd, hi) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("th", { style: { borderBottom: "1px solid #282b38", padding: "6px 12px" }, className: "font-semibold", children: renderInlineMarkdown(hd) }, hi)) }) }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("tbody", { children: rows.map((r, ri) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("tr", { style: { borderTop: "1px solid #222530", backgroundColor: ri % 2 === 1 ? "#14161d" : "transparent" }, children: headers.map((_, ci) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { style: { padding: "6px 12px", color: "#cbd5e1" }, children: renderInlineMarkdown(r[ci] || "") }, ci)) }, ri)) })
          ] }) }, k++)
        );
        continue;
      }
      if (/^\s*>\s?/.test(line)) {
        const q = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          q.push(lines[i].replace(/^\s*>\s?/, ""));
          i++;
        }
        out.push(
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("blockquote", { className: "border-l-2 border-sky-500/60 bg-sky-500/5 px-3 py-1.5 text-slate-300", children: renderInlineMarkdown(q.join(" ")) }, k++)
        );
        continue;
      }
      if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
        const ordered = /^\s*\d+\./.test(line);
        const items = [];
        while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
          items.push(lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, ""));
          i++;
        }
        out.push(
          ordered ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ol", { className: "list-decimal space-y-1 pl-5 text-slate-200", children: items.map((it, li) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: renderInlineMarkdown(it) }, li)) }, k++) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ul", { className: "list-disc space-y-1 pl-5 text-slate-200", children: items.map((it, li) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("li", { children: renderInlineMarkdown(it) }, li)) }, k++)
        );
        continue;
      }
      if (!line.trim()) {
        i++;
        continue;
      }
      const pLines = [line];
      i++;
      while (i < lines.length && lines[i].trim() && !/^\s*(#{1,6}\s|```|>|\s*[-*+]\s|\s*\d+\.\s|[-*_]{3,})/.test(lines[i])) {
        pLines.push(lines[i]);
        i++;
      }
      out.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "leading-relaxed text-slate-200", children: renderInlineMarkdown(pLines.join(" ")) }, k++));
    }
    return out;
  }, [content]);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "space-y-3 p-4 text-[13px] leading-relaxed", children: blocks });
}
function DelimitedTablePreview({ content, delimiter }) {
  const rows = (0, import_react2.useMemo)(() => {
    const parseLine = (line) => {
      if (delimiter === "	") return line.split("	");
      const cells = [];
      let cur = "";
      let inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQ && line[i + 1] === '"') {
            cur += '"';
            i++;
          } else inQ = !inQ;
        } else if (ch === delimiter && !inQ) {
          cells.push(cur);
          cur = "";
        } else cur += ch;
      }
      cells.push(cur);
      return cells;
    };
    return content.split(/\r?\n/).filter((l) => l.length > 0).slice(0, 500).map(parseLine);
  }, [content, delimiter]);
  if (rows.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "p-4 text-xs text-slate-500", children: "Empty table." });
  const [header, ...body] = rows;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "overflow-auto p-3", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("table", { className: "w-full border-collapse rounded-lg border border-[#2a2d3a] text-left font-mono text-[11px]", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("thead", { className: "sticky top-0 bg-[#1a1d26] text-slate-200", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("tr", { children: header.map((col, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("th", { className: "border-b border-[#2a2d3a] px-2.5 py-1.5 font-semibold", children: col }, i)) }) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("tbody", { children: body.map((r, ri) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("tr", { className: "border-t border-[#222530] odd:bg-[#14161d] hover:bg-[#1d202b]", children: header.map((_, ci) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("td", { className: "px-2.5 py-1 text-slate-300", children: r[ci] ?? "" }, ci)) }, ri)) })
  ] }) });
}
function JsonNode({ name, val, depth }) {
  const [open, setOpen] = (0, import_react2.useState)(depth < 2);
  const isObj = val !== null && typeof val === "object";
  if (!isObj) {
    const cls = typeof val === "string" ? "text-emerald-300" : typeof val === "number" ? "text-amber-300" : typeof val === "boolean" ? "text-sky-300" : "text-slate-500";
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "py-0.5 pl-4 font-mono text-[11px]", children: [
      name !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "text-sky-200", children: [
        name,
        ": "
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: cls, children: JSON.stringify(val) })
    ] });
  }
  const entries = Array.isArray(val) ? val.map((v, i) => [String(i), v]) : Object.entries(val);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "pl-3 font-mono text-[11px]", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("button", { type: "button", onClick: () => setOpen((v) => !v), className: "inline-flex cursor-pointer items-center gap-1 py-0.5 text-slate-300 hover:text-white", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "text-slate-500", children: open ? "\u25BE" : "\u25B8" }),
      name !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "text-sky-200", children: [
        name,
        ":"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "text-slate-500", children: Array.isArray(val) ? `[${entries.length}]` : `{${entries.length}}` })
    ] }),
    open && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "border-l border-[#262936] pl-2", children: entries.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(JsonNode, { name: k, val: v, depth: depth + 1 }, k)) })
  ] });
}
function FileRichPreview({
  kind,
  content,
  imageDataUrl,
  fileName
}) {
  if (kind === "markdown") return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(MarkdownPreview, { content });
  if (kind === "csv" || kind === "tsv") {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(DelimitedTablePreview, { content, delimiter: kind === "tsv" ? "	" : "," });
  }
  if (kind === "svg") {
    const svgSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(content)}`;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "flex h-full items-center justify-center p-6", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("img", { src: svgSrc, alt: fileName, className: "max-h-full max-w-full rounded-lg border border-[#2a2d3a] bg-[#181a22] p-4" }) });
  }
  if (kind === "html") {
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("iframe", { title: fileName, sandbox: "", srcDoc: content, className: "h-full w-full rounded-b-lg bg-white" });
  }
  if (kind === "image") {
    return imageDataUrl ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "flex h-full items-center justify-center p-6", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("img", { src: imageDataUrl, alt: fileName, className: "max-h-full max-w-full rounded-lg border border-[#2a2d3a] object-contain" }) }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "p-4 text-xs text-slate-400", children: "Image preview unavailable for large binary files." });
  }
  if (kind === "json") {
    try {
      const parsed = JSON.parse(content);
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "p-3", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(JsonNode, { val: parsed, depth: 0 }) });
    } catch {
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "p-4 text-xs text-amber-300", children: "Invalid JSON \u2014 switch to Raw view to inspect source." });
    }
  }
  return null;
}

// extensions/plugins/readonly-file-editor-plugin/ui.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var slot = "chat.drawer";
var viewId = "readonly-file-editor";
function UnifiedDiffViewer({ diffText }) {
  const rows = (0, import_react3.useMemo)(() => {
    const rawStr = String(diffText || "");
    const isUnified = /^@@ /m.test(rawStr);
    const raw = rawStr.split("\n");
    const out = [];
    let curOld = 1;
    let curNew = 1;
    for (const line of raw) {
      const hm = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/);
      if (hm) {
        curOld = Number(hm[1]);
        curNew = Number(hm[2]);
        out.push({ kind: "hdr", oldNum: "\u2026", newNum: "\u2026", text: line });
        continue;
      }
      if (line.startsWith("diff --git") || line.startsWith("index ") || line.startsWith("--- ") || line.startsWith("+++ ")) {
        continue;
      }
      if (line.startsWith("-")) {
        const text = isUnified ? line.slice(1) : line.startsWith("- ") ? line.slice(2) : line.slice(1);
        out.push({ kind: "del", oldNum: String(curOld++), newNum: "", text });
      } else if (line.startsWith("+")) {
        const text = isUnified ? line.slice(1) : line.startsWith("+ ") ? line.slice(2) : line.slice(1);
        out.push({ kind: "add", oldNum: "", newNum: String(curNew++), text });
      } else {
        const text = line.startsWith(" ") ? line.slice(1) : line;
        out.push({ kind: "ctx", oldNum: String(curOld++), newNum: String(curNew++), text });
      }
    }
    return out;
  }, [diffText]);
  if (rows.length === 0) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "p-4 text-xs text-slate-500", children: "No diff lines recorded for this edit." });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { "data-diff-viewer": "true", className: "flex-1 overflow-auto bg-[#121318] py-1.5 font-mono text-[11px] leading-relaxed", children: rows.map((r, i) => {
    if (r.kind === "hdr") {
      return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "div",
        {
          style: { backgroundColor: "var(--ostro-surface, #1a2232)", color: "#7dd3fc", borderTop: "1px solid var(--ostro-border, #263044)", borderBottom: "1px solid var(--ostro-border, #263044)", padding: "3px 12px" },
          children: r.text
        },
        i
      );
    }
    const isDel = r.kind === "del";
    const isAdd = r.kind === "add";
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "div",
      {
        style: {
          display: "flex",
          gap: 10,
          padding: "0 12px",
          backgroundColor: isDel ? "rgba(244, 63, 94, 0.16)" : isAdd ? "rgba(16, 185, 129, 0.16)" : "transparent",
          color: isDel ? "#fecdd3" : isAdd ? "#bbf7d0" : "#cbd5e1"
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { width: 32, flexShrink: 0, textAlign: "right", color: isDel ? "#fb7185" : "#475569", userSelect: "none" }, children: r.oldNum }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { width: 32, flexShrink: 0, textAlign: "right", color: isAdd ? "#34d399" : "#475569", userSelect: "none" }, children: r.newNum }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { style: { width: 12, flexShrink: 0, color: isDel ? "#fb7185" : isAdd ? "#34d399" : "#64748b", userSelect: "none" }, children: isDel ? "-" : isAdd ? "+" : " " }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "whitespace-pre font-mono", children: r.text || " " })
        ]
      },
      i
    );
  }) });
}
function ReadOnlyEditorDrawer({
  drawerData,
  executePluginCommand
}) {
  const relPath = String(drawerData?.relativePath || "");
  const extRaw = getFileExt(relPath);
  const previewSupport = getPreviewSupport(
    extRaw,
    Boolean(drawerData?.isDirectory),
    Boolean(drawerData?.imageDataUrl)
  );
  const [viewMode, setViewMode] = (0, import_react3.useState)(previewSupport.defaultMode);
  const [diffViewMode, setDiffViewMode] = (0, import_react3.useState)(drawerData?.showDiff ? "diff" : "full");
  const [expansions, setExpansions] = (0, import_react3.useState)({});
  const highlightRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
    setViewMode(previewSupport.defaultMode);
  }, [drawerData?.resolvedPath, relPath, previewSupport.defaultMode]);
  (0, import_react3.useEffect)(() => {
    setDiffViewMode(drawerData?.showDiff ? "diff" : "full");
    setExpansions({});
  }, [drawerData?.resolvedPath, relPath, drawerData?.showDiff, drawerData?.diff]);
  (0, import_react3.useEffect)(() => {
    if (viewMode === "raw" && highlightRef.current?.scrollIntoView) {
      highlightRef.current.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [drawerData?.resolvedPath, drawerData?.lineRange, viewMode, diffViewMode]);
  if (!drawerData) return null;
  const contentStr = String(drawerData.content || "");
  const lines = (0, import_react3.useMemo)(() => contentStr.split("\n"), [contentStr]);
  const prismLang = EXT_TO_PRISM[extRaw] || "";
  const prismHtmlLines = (0, import_react3.useMemo)(
    () => drawerData.isDirectory || !contentStr ? null : highlightPrismLines(contentStr, prismLang),
    [contentStr, prismLang, drawerData.isDirectory]
  );
  const hasDiff = Boolean(String(drawerData.diff || "").trim());
  const isDiffActive = hasDiff && diffViewMode === "diff";
  const diffInfo = (0, import_react3.useMemo)(
    () => isDiffActive ? parseUnifiedDiff(drawerData.diff || "") : { hunks: [], deletionsBefore: {}, addedLines: {} },
    [drawerData.diff, isDiffActive]
  );
  const range = drawerData.parsedRange || null;
  const plan = (0, import_react3.useMemo)(
    () => isDiffActive && diffInfo.hunks.length > 0 && contentStr ? buildContextPlan(lines.length, diffInfo, range, expansions) : [{ type: "lines", start: 1, end: lines.length }],
    [isDiffActive, diffInfo, contentStr, lines.length, range, expansions]
  );
  const expandGap = (gapKey, dir, amount) => {
    setExpansions((prev) => {
      const cur = prev[gapKey] || {};
      return {
        ...prev,
        [gapKey]: {
          before: dir === "before" || dir === "all" ? (cur.before || 0) + amount : cur.before,
          after: dir === "after" || dir === "all" ? (cur.after || 0) + amount : cur.after
        }
      };
    });
  };
  const segments = (0, import_react3.useMemo)(
    () => buildBreadcrumbs(
      String(drawerData.resolvedPath || ""),
      String(drawerData.workspacePath || ""),
      relPath || ".",
      String(drawerData.workspaceName || ""),
      Boolean(drawerData.isDirectory)
    ),
    [drawerData.resolvedPath, drawerData.workspacePath, relPath, drawerData.workspaceName, drawerData.isDirectory]
  );
  const openChildEntry = (entry) => {
    void executePluginCommand?.("readonly-editor.openFile", {
      workspacePath: drawerData.workspacePath || "",
      relativePath: entry.relativePath,
      mode: entry.isDirectory ? "explore" : "analyze"
    });
  };
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "flex h-full flex-col text-xs text-slate-200 select-text", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      BreadcrumbTreePopup,
      {
        segments,
        workspacePath: drawerData.workspacePath || "",
        activeRelativePath: relPath || ".",
        previewKind: previewSupport.kind,
        viewMode,
        onChangeViewMode: setViewMode,
        hasDiff,
        diffViewMode,
        onChangeDiffViewMode: setDiffViewMode,
        executePluginCommand
      }
    ),
    drawerData.error ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "m-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-rose-300", children: drawerData.error }) : drawerData.isDirectory ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "flex-1 overflow-auto p-2 space-y-0.5", children: (drawerData.entries || []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { className: "p-3 text-slate-500", children: "Empty directory." }) : (drawerData.entries || []).map((entry) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "button",
      {
        type: "button",
        onClick: () => openChildEntry(entry),
        className: "flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left font-mono text-[11px] text-slate-200 hover:bg-[#1e2029]",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "truncate", children: (entry.isDirectory ? "\u{1F4C1} " : "\u{1F4C4} ") + entry.name }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "text-[9px] uppercase text-slate-500", children: entry.isDirectory ? "dir" : "file" })
        ]
      },
      entry.relativePath
    )) }) : isDiffActive && (diffInfo.hunks.length === 0 || !contentStr) ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(UnifiedDiffViewer, { diffText: String(drawerData.diff || "") }) : previewSupport.kind !== "none" && viewMode === "preview" && !isDiffActive ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "flex-1 overflow-auto bg-[#121318]", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      FileRichPreview,
      {
        kind: previewSupport.kind,
        content: contentStr,
        imageDataUrl: drawerData.imageDataUrl,
        fileName: relPath.split("/").pop() || "file"
      }
    ) }) : previewSupport.kind === "image" && viewMode === "raw" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "flex-1 overflow-auto bg-[#121318] p-4 font-mono text-[11px] text-slate-300", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "rounded-lg border border-[#2a2d3a] bg-[#161820] p-3 space-y-1.5", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "text-slate-500", children: "Path: " }),
        drawerData.resolvedPath || relPath
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "text-slate-500", children: "Type: " }),
        extRaw.toUpperCase(),
        " Image"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "text-slate-500", children: "Size: " }),
        drawerData.byteSize ?? 0,
        " bytes"
      ] })
    ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
      "div",
      {
        "data-diff-viewer": isDiffActive ? "true" : void 0,
        className: "flex-1 overflow-auto bg-[#121318] py-1.5 font-mono text-[11px] leading-relaxed",
        children: plan.map((item, pi) => {
          if (item.type === "gap") {
            const showStepped = item.remaining > 10;
            return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
              "div",
              {
                style: {
                  margin: "2px 0",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  borderTop: "1px solid var(--ostro-border, #232530)",
                  borderBottom: "1px solid var(--ostro-border, #232530)",
                  backgroundColor: "var(--ostro-surface, #181a22)",
                  padding: "4px 12px",
                  fontSize: 10,
                  color: "var(--ostro-muted, #94a3b8)"
                },
                children: [
                  item.canBefore && showStepped && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      type: "button",
                      onClick: () => expandGap(item.key, "before", 10),
                      style: {
                        cursor: "pointer",
                        borderRadius: 4,
                        border: "1px solid var(--ostro-border, #2f3240)",
                        backgroundColor: "var(--ostro-elevated, #22242e)",
                        padding: "2px 8px",
                        color: "#7dd3fc"
                      },
                      children: "\u25B2 +10 before"
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                    "button",
                    {
                      type: "button",
                      onClick: () => expandGap(item.key, "all", item.remaining),
                      style: {
                        cursor: "pointer",
                        borderRadius: 4,
                        border: "1px solid var(--ostro-border, #2f3240)",
                        backgroundColor: "var(--ostro-surface, #1d1f27)",
                        padding: "2px 8px",
                        color: "var(--ostro-muted, #cbd5e1)"
                      },
                      children: [
                        "+",
                        item.remaining,
                        " more ",
                        item.remaining === 1 ? "line" : "lines"
                      ]
                    }
                  ),
                  item.canAfter && showStepped && /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                    "button",
                    {
                      type: "button",
                      onClick: () => expandGap(item.key, "after", 10),
                      style: {
                        cursor: "pointer",
                        borderRadius: 4,
                        border: "1px solid var(--ostro-border, #2f3240)",
                        backgroundColor: "var(--ostro-elevated, #22242e)",
                        padding: "2px 8px",
                        color: "#7dd3fc"
                      },
                      children: "\u25BC +10 after"
                    }
                  )
                ]
              },
              `gap-${item.key}-${pi}`
            );
          }
          const rowEls = [];
          for (let lineNum = item.start; lineNum <= item.end; lineNum++) {
            const idx = lineNum - 1;
            const line = lines[idx] !== void 0 ? lines[idx] : "";
            const isAdded = isDiffActive && Boolean(diffInfo.addedLines[lineNum]);
            const inRange = Boolean(range && lineNum >= range.start && lineNum <= range.end);
            const isFirstTarget = Boolean(range && lineNum === range.start || isAdded && !diffInfo.addedLines[lineNum - 1]);
            const htmlLine = prismHtmlLines && prismHtmlLines[idx] !== void 0 ? prismHtmlLines[idx] : null;
            const dels = isDiffActive ? diffInfo.deletionsBefore[lineNum] || [] : [];
            rowEls.push(
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_react3.default.Fragment, { children: [
                dels.map((d, di) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "div",
                  {
                    style: {
                      display: "flex",
                      gap: 12,
                      padding: "0 12px",
                      backgroundColor: "rgba(244, 63, 94, 0.16)",
                      color: "#fecdd3"
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "w-9 shrink-0 select-none text-right text-rose-400", children: d.oldLine }),
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "whitespace-pre font-mono", children: d.text || " " })
                    ]
                  },
                  `del-${lineNum}-${di}`
                )),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
                  "div",
                  {
                    ref: isFirstTarget ? highlightRef : void 0,
                    style: {
                      display: "flex",
                      gap: 12,
                      padding: "0 12px",
                      backgroundColor: isAdded ? "rgba(16, 185, 129, 0.16)" : inRange ? "rgba(56, 189, 248, 0.15)" : "transparent"
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                        "span",
                        {
                          className: `w-9 shrink-0 select-none text-right ${isAdded ? "text-emerald-400" : "text-slate-500"}`,
                          children: lineNum
                        }
                      ),
                      htmlLine !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                        "code",
                        {
                          className: `language-${prismLang} whitespace-pre`,
                          dangerouslySetInnerHTML: { __html: htmlLine || " " }
                        }
                      ) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "whitespace-pre text-slate-300", children: line || " " })
                    ]
                  }
                )
              ] }, lineNum)
            );
          }
          return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(import_react3.default.Fragment, { children: rowEls }, `blk-${item.start}-${item.end}`);
        })
      }
    )
  ] });
}
