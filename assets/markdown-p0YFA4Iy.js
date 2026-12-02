function u(o,s={}){const c=s.separator??"-",n=c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");let e=o.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}]+/gu,c).replace(new RegExp(`^${n}+|${n}+$`,"g"),"");return s.lowercase!==!1&&(e=e.toLowerCase()),s.maxLength&&s.maxLength>0&&e.length>s.maxLength&&(e=e.slice(0,s.maxLength).replace(new RegExp(`${n}+$`,"g"),"")),e}function l(o){const s=[],c=new Map;let n=!1;for(const e of o.split(/\r?\n/)){if(/^\s*(```|~~~)/.test(e)){n=!n;continue}if(n)continue;const i=e.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);if(i){const t=i[2].replace(/[*_`~[\]]/g,"").trim(),r=u(t)||"section",a=c.get(r)??0;c.set(r,a+1),s.push({level:i[1].length,text:t,slug:a===0?r:`${r}-${a}`})}}return s}function m(o){const s=new DOMParser().parseFromString(o,"text/html"),c=n=>{if(n.nodeType===Node.TEXT_NODE)return(n.textContent??"").replace(/\s+/g," ");if(n.nodeType!==Node.ELEMENT_NODE)return"";const e=n,i=e.tagName.toLowerCase(),t=()=>Array.from(e.childNodes).map(c).join("");switch(i){case"h1":return`
# ${t().trim()}

`;case"h2":return`
## ${t().trim()}

`;case"h3":return`
### ${t().trim()}

`;case"h4":return`
#### ${t().trim()}

`;case"h5":return`
##### ${t().trim()}

`;case"h6":return`
###### ${t().trim()}

`;case"p":return`${t().trim()}

`;case"br":return`  
`;case"hr":return`
---

`;case"strong":case"b":return`**${t().trim()}**`;case"em":case"i":return`*${t().trim()}*`;case"del":case"s":return`~~${t().trim()}~~`;case"code":return e.parentElement?.tagName.toLowerCase()==="pre"?e.textContent??"":`\`${(e.textContent??"").trim()}\``;case"pre":return`
\`\`\`
${(e.textContent??"").trimEnd()}
\`\`\`

`;case"blockquote":return`
`+t().trim().split(`
`).map(r=>`> ${r}`).join(`
`)+`

`;case"a":{const r=e.getAttribute("href")??"",a=t().trim()||r;return r?`[${a}](${r})`:a}case"img":{const r=e.getAttribute("alt")??"",a=e.getAttribute("src")??"";return a?`![${r}](${a})`:""}case"ul":return`
`+Array.from(e.children).map(r=>`- ${c(r).trim()}`).join(`
`)+`

`;case"ol":return`
`+Array.from(e.children).map((r,a)=>`${a+1}. ${c(r).trim()}`).join(`
`)+`

`;case"script":case"style":return"";default:return t()}};return c(s.body).replace(/\n{3,}/g,`

`).trim()}export{l as e,m as h,u as s};
