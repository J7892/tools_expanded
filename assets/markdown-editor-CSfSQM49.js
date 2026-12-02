import{r as a,j as e,C as s,B as d,a as c,d as m}from"./index-D0jWj4bO.js";import{O as b}from"./marked.esm-B3wrdnkC.js";import{p as h}from"./purify.es-jrdnDmh2.js";import{D as p}from"./download-DU1pmsWW.js";const _=`# LocalKit Markdown

Write **Markdown** privately in your browser — rendered via \`marked\` and sanitized with \`DOMPurify\`.

- Remote image URLs are blocked by CSP (\`img-src 'self' blob: data:\`)
- Export to \`.md\` or standalone \`.html\`

| Feature | Status |
| --- | --- |
| Offline preview | Ready |
| Telemetry | None |

> "Everything stays on your device."
`;function j({initialFiles:i,initialPreset:x}){const[o,n]=a.useState(_),[r,f]=a.useState(x?.layout??"split");a.useEffect(()=>{const t=i?.[0];t&&t.text().then(n)},[i]);const l=a.useMemo(()=>{const t=b.parse(o,{async:!1,gfm:!0,breaks:!1});return h.sanitize(t,{FORBID_TAGS:["script","iframe","object","embed","form"],ALLOW_UNKNOWN_PROTOCOLS:!1})},[o]),u=()=>{const t=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Document</title>
<style>body{font-family:system-ui,sans-serif;max-width:740px;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#0f172a}pre,code{font-family:ui-monospace,monospace;background:#f1f5f9;border-radius:4px}code{padding:2px 5px}pre{padding:12px;overflow:auto}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cbd5e1;padding:6px 10px;text-align:left}blockquote{border-left:3px solid #cbd5e1;margin:0;padding-left:1rem;color:#475569}</style>
</head>
<body>${l}</body>
</html>`;m(t,"document.html","text/html;charset=utf-8")};return e.jsxs("div",{className:"space-y-4",children:[e.jsxs(s,{className:"flex flex-wrap items-center gap-2 p-3",children:[["split","edit","preview"].map(t=>e.jsx(d,{size:"sm",variant:r===t?"primary":"secondary",onClick:()=>f(t),className:"capitalize",children:t},t)),e.jsxs("div",{className:"ml-auto flex flex-wrap gap-2",children:[e.jsx(c,{text:o,label:"Copy MD"}),e.jsx(c,{text:l,label:"Copy HTML"}),e.jsxs(d,{size:"sm",onClick:()=>m(o,"document.md","text/markdown"),children:[e.jsx(p,{className:"size-3.5"}),".md"]}),e.jsxs(d,{size:"sm",variant:"primary",onClick:u,children:[e.jsx(p,{className:"size-3.5"}),".html"]})]})]}),e.jsxs("div",{className:r==="split"?"grid gap-4 lg:grid-cols-2":"",children:[r!=="preview"&&e.jsxs(s,{className:"flex flex-col overflow-hidden",children:[e.jsx("div",{className:"border-b border-border px-3.5 py-2 text-xs font-medium text-muted",children:"Markdown Source"}),e.jsx("textarea",{value:o,onChange:t=>n(t.target.value),spellCheck:!1,className:"min-h-[460px] w-full flex-1 resize-y bg-transparent p-4 font-mono text-xs leading-relaxed text-fg focus:outline-none"})]}),r!=="edit"&&e.jsxs(s,{className:"flex flex-col overflow-hidden",children:[e.jsx("div",{className:"border-b border-border px-3.5 py-2 text-xs font-medium text-muted",children:"Sanitized Preview"}),e.jsx("article",{className:"min-h-[460px] space-y-3 overflow-auto p-5 text-sm leading-relaxed text-fg [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:text-lg [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_code]:rounded [&_code]:bg-surface-2 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-surface-2 [&_pre]:p-3 [&_blockquote]:border-l-2 [&_blockquote]:border-border-strong [&_blockquote]:pl-3 [&_blockquote]:text-muted [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:bg-surface-2/60 [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-1.5 [&_a]:text-accent [&_a]:underline",dangerouslySetInnerHTML:{__html:l}})]})]})]})}export{j as default};
