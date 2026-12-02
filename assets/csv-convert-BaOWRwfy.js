import{r as d,j as r,C as m,B as p,a as h,d as g}from"./index-D0jWj4bO.js";import{p as b,s as j}from"./csv-CoMt09bM.js";import{D as v}from"./download-DU1pmsWW.js";function x(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function w(e){if(e.headers.length===0)return"";const c=l=>l.replace(/\|/g,"\\|").replace(/\r?\n/g," "),a=`| ${e.headers.map(c).join(" | ")} |`,t=`| ${e.headers.map(()=>"---").join(" | ")} |`,n=e.rows.map(l=>`| ${l.map(o=>c(o??"")).join(" | ")} |`);return[a,t,...n].join(`
`)}function y(e){if(e.headers.length===0)return"";const c=e.headers.map(t=>`      <th>${x(t)}</th>`).join(`
`),a=e.rows.map(t=>`    <tr>
${t.map(n=>`      <td>${x(n??"")}</td>`).join(`
`)}
    </tr>`).join(`
`);return`<table>
  <thead>
    <tr>
${c}
    </tr>
  </thead>
  <tbody>
${a}
  </tbody>
</table>`}function $(e,c="my_table"){if(e.headers.length===0)return"";const a=c.replace(/[^a-zA-Z0-9_]/g,"_")||"my_table",t=e.headers.map(l=>`"${l.replace(/"/g,'""')}"`).join(", "),n=l=>{const o=l.trim();return o===""||o.toLowerCase()==="null"?"NULL":o==="true"||o==="false"?o.toUpperCase():/^-?\d+(\.\d+)?$/.test(o)?o:`'${l.replace(/'/g,"''")}'`};return e.rows.map(l=>`INSERT INTO "${a}" (${t}) VALUES (${l.map(n).join(", ")});`).join(`
`)}function N(e){if(e.headers.length===0)return"";const c=a=>{const t=a.trim();return t===""?"null":t==="true"||t==="false"||/^-?\d+(\.\d+)?$/.test(t)?t:/[:#\n\r"{}[\],&*?|<>=!%@`]|^\s|\s$/.test(a)?JSON.stringify(a):a};return e.rows.map(a=>e.headers.map((t,n)=>`${n===0?"- ":"  "}${t}: ${c(a[n]??"")}`).join(`
`)).join(`
`)}const C=`id,product,price,in_stock
101,Mechanical Keyboard,149.99,true
102,"USB-C Hub, 7-in-1",49.50,true
103,Noise Cancelling Headphones,279.00,false`;function q({initialFiles:e,initialPreset:c}){const[a,t]=d.useState(C),[n,l]=d.useState(c?.format??"markdown"),[o,f]=d.useState("products");d.useEffect(()=>{const s=e?.[0];s&&s.text().then(t)},[e]);const i=d.useMemo(()=>{const s=b(a);switch(n){case"markdown":return w(s);case"html":return y(s);case"sql":return $(s,o);case"yaml":return N(s);case"tsv":return j(s.headers,s.rows,"	")}},[a,n,o]),u={markdown:"md",sql:"sql",html:"html",yaml:"yaml",tsv:"tsv"};return r.jsxs("div",{className:"space-y-4",children:[r.jsxs(m,{className:"flex flex-wrap items-center gap-2 p-3",children:[[{id:"markdown",label:"Markdown"},{id:"sql",label:"SQL INSERT"},{id:"html",label:"HTML Table"},{id:"yaml",label:"YAML"},{id:"tsv",label:"TSV"}].map(s=>r.jsx(p,{size:"sm",variant:n===s.id?"primary":"secondary",onClick:()=>l(s.id),children:s.label},s.id)),n==="sql"&&r.jsxs("label",{className:"ml-2 flex items-center gap-1.5 text-xs text-muted",children:[r.jsx("span",{children:"Table:"}),r.jsx("input",{value:o,onChange:s=>f(s.target.value),className:"h-8 w-32 rounded border border-border bg-bg px-2 font-mono text-xs text-fg"})]}),r.jsxs("div",{className:"ml-auto flex gap-2",children:[r.jsx(h,{text:i}),r.jsxs(p,{size:"sm",disabled:!i,onClick:()=>g(i,`converted.${u[n]}`),children:[r.jsx(v,{className:"size-3.5"}),".",u[n]]})]})]}),r.jsxs("div",{className:"grid gap-4 lg:grid-cols-2",children:[r.jsxs(m,{className:"flex flex-col overflow-hidden",children:[r.jsx("div",{className:"border-b border-border px-3.5 py-2 text-xs font-medium text-muted",children:"Input CSV / TSV"}),r.jsx("textarea",{value:a,onChange:s=>t(s.target.value),spellCheck:!1,className:"min-h-[360px] w-full flex-1 resize-y bg-transparent p-3.5 font-mono text-xs text-fg focus:outline-none"})]}),r.jsxs(m,{className:"flex flex-col overflow-hidden",children:[r.jsxs("div",{className:"border-b border-border px-3.5 py-2 text-xs font-medium text-muted uppercase",children:[n," Output"]}),r.jsx("textarea",{readOnly:!0,value:i,spellCheck:!1,className:"min-h-[360px] w-full flex-1 resize-y bg-surface-2/30 p-3.5 font-mono text-xs text-fg focus:outline-none"})]})]})]})}export{q as default};
