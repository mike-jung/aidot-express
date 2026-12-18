import{n as Ee,a as Gt,b as Jt}from"./useNotify-D4FOT2WM.js";import{u as Yt}from"./useFormat-CltI90o7.js";import{j as W,E as ke,d as c,e as p,g as e,i as E,t as i,F as O,r as X,a4 as Z,h as ee,v as te,c as b,aw as me,A as q,N as Je,H as ne,a0 as ce,f as D,l as Ce,y as xt,S as rt,p as He,x as Re,q as Le,w as Fe,Q as Zt,k as Ve,o as $t,K as ft,X as Xt,M as Qt,J as _t,a as Ct,aC as ea,n as ta,a8 as aa,an as _e,_ as sa,u as ra}from"./index-BgWohq9X.js";import{u as Ke}from"./screenProjects-CD63ZWtj.js";import{_ as xe}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{d as Ge,b as na}from"./useConfirm-BHLaB9YY.js";import{v as Oe,c as St,a as De,b as oa,d as Ue,e as at,f as At,n as Xe,g as ia,i as la,h as Ye,r as da,j as ca,k as ua,l as mt,p as be,m as pa,o as fa,q as se,s as Pt,t as nt,u as ma,w as Tt,x as va,y as ba,z as ot,A as Et,B as Nt,C as ha,D as ga,E as qe,F as ya,G as wa,H as Rt,I as ka,J as xa,W as $a,K as _a,L as Ca,M as Qe,N as Sa}from"./previewRuntimes-fY-M4giy.js";import{C as Aa}from"./ClientOptions-BXpNv8nT.js";import{n as it,t as Lt,a as jt,c as It,g as Vt,b as Mt,d as Pa}from"./commonGen-D18F4xE6.js";import{_ as vt}from"./CodeEditor-CPL6QeEl.js";import"./toasts-rmOdsmHz.js";const Ta={brand:"#164ba8",background:"#f3f6fb",surface:"#ffffff",text:"#142848",radius:12};function ze(a){const s={...Ta};for(const t of["brand","background","surface","text"]){const r=a==null?void 0:a[t];typeof r=="string"&&/^#[a-f0-9]{6}$/i.test(r)&&(s[t]=r)}return Number.isInteger(a==null?void 0:a.radius)&&(s.radius=Math.max(0,Math.min(32,a.radius))),s}function Ze(a){const[s,t,r]=a.slice(1).match(/../g).map(d=>parseInt(d,16)/255).map(d=>d<=.04045?d/12.92:((d+.055)/1.055)**2.4);return s*.2126+t*.7152+r*.0722}function bt(a,s){const t=[Ze(a),Ze(s)].sort((r,d)=>r-d);return(t[1]+.05)/(t[0]+.05)}function Dt(a){if(!(a!=null&&a.brand))return"";const{brand:s,background:t,surface:r,text:d,radius:n}=ze(a),u=Ze(s)>.179?"#000":"#fff";return`
/* 프로젝트 테마 · 버튼과 화면, 카드에 같은 기준을 적용합니다. */
:root, [data-bs-theme="light"] {
  --bs-primary: ${s};
  --bs-body-color: ${d};
  --bs-body-bg: ${r};
  --bs-border-radius: ${n}px;
}
body, .app-main, main { background-color: ${t} !important; color: ${d}; }
.card, .list-group-item { background-color: ${r}; color: ${d}; border-radius: ${n}px; }
.btn-primary {
  --bs-btn-bg: ${s};
  --bs-btn-border-color: ${s};
  --bs-btn-color: ${u};
  --bs-btn-hover-bg: color-mix(in srgb, ${s} 88%, ${u==="#fff"?"black":"white"});
  --bs-btn-hover-color: ${u};
  --bs-btn-hover-border-color: ${s};
}
`}const Ea={class:"theme-grid"},Na={class:"tools"},Ra={class:"bar"},La=["onClick"],ja={class:"bar"},Ia=["onUpdate:modelValue"],Va={class:"bar"},Ma={role:"status"},Da=["disabled"],Ua=["disabled"],Oa={__name:"DesignerTheme",props:{project:Object},setup(a){const s=a,t=Ke(),r=W(ze()),d=W(""),n=(o,v)=>me.value==="ko"?o:v,u=[["#164ba8","#f3f6fb","#ffffff","#142848"],["#6237a9","#f6f2fb","#ffffff","#301f4b"],["#76bffa","#0e192c","#182946","#f4f7fc"]],f=["brand","background","surface","text"],y=q(()=>me.value==="ko"?["강조","화면","카드","글자"]:["Accent","Page","Panel","Text"]);ke(()=>{var o;return[s.project.id,(o=s.project.config)==null?void 0:o.theme]},()=>{var o;r.value=ze((o=s.project.config)==null?void 0:o.theme)},{immediate:!0});const m=q(()=>Math.min(bt(r.value.text,r.value.background),bt(r.value.text,r.value.surface)));async function l(o=!1){var v;try{await t.savePatch(s.project.id,{config:{...s.project.config,theme:o?{brand:null,background:null,surface:null,text:null,radius:null}:{...(v=s.project.config)==null?void 0:v.theme,...ze(r.value)}}}),o&&(r.value=ze()),d.value=n("저장했습니다.","Saved.")}catch(g){d.value=g.message}}return(o,v)=>(c(),p("details",{class:"theme",onInput:v[3]||(v[3]=g=>d.value="")},[e("summary",null,[E(i(n("프로젝트 테마","Project theme")),1),(c(),p(O,null,X(f,g=>e("i",{key:g,style:Z({background:r.value[g]})},null,4)),64))]),e("div",Ea,[e("div",Na,[e("div",Ra,[(c(),p(O,null,X(u,(g,h)=>e("button",{key:h,class:"btn btn-outline-secondary btn-sm",type:"button",onClick:k=>{f.forEach((P,w)=>r.value[P]=g[w]),d.value=""}},i([n("블루","Blue"),n("바이올렛","Violet"),n("야간","Night")][h]),9,La)),64))]),e("div",ja,[(c(),p(O,null,X(f,(g,h)=>e("label",{key:g},[E(i(y.value[h])+" ",1),ee(e("input",{type:"color","onUpdate:modelValue":k=>r.value[g]=k},null,8,Ia),[[te,r.value[g]]])])),64)),e("label",null,[E(i(n("모서리","Radius"))+" ",1),ee(e("input",{type:"range",min:"0",max:"32","onUpdate:modelValue":v[0]||(v[0]=g=>r.value.radius=g)},null,512),[[te,r.value.radius,void 0,{number:!0}]]),E(" "+i(r.value.radius)+"px",1)])]),e("div",Va,[e("span",Ma,i(m.value<4.5?n("글자와 배경의 명암 차이를 늘려 보세요.","Increase text contrast."):d.value),1),e("button",{type:"button",class:"btn btn-primary btn-sm",disabled:b(t).saving,onClick:v[1]||(v[1]=g=>l())},i(n("테마 적용","Apply theme")),9,Da),e("button",{type:"button",class:"btn btn-light btn-sm",disabled:b(t).saving,onClick:v[2]||(v[2]=g=>l(!0))},i(n("기본값 복원","Restore defaults")),9,Ua)])]),e("div",{class:"sample",style:Z({background:r.value.background,color:r.value.text})},[e("div",{style:Z({background:r.value.surface,borderRadius:r.value.radius+"px"})},[e("strong",null,i(a.project.name),1),e("span",{style:Z({background:r.value.brand,color:b(Ze)(r.value.brand)>.179?"black":"white",borderRadius:r.value.radius+"px"})},i(n("등록","Add")),5)],4)],4)])],32))}},Wa=xe(Oa,[["__scopeId","data-v-533230fb"]]),za={class:"row g-3"},Ba=["onClick","onKeyup"],Fa={class:"schematic"},qa={viewBox:"0 0 120 70",xmlns:"http://www.w3.org/2000/svg",preserveAspectRatio:"xMidYMid meet"},Ha=["fill"],Ka=["fill"],Ga=["fill"],Ja=["fill"],Ya={class:"pick-body"},Za={class:"d-flex align-items-center mb-1"},Xa={class:"fw-semibold"},Qa={key:0,class:"badge bg-primary ms-auto"},es={key:1,class:"badge bg-light text-secondary ms-auto small"},ts={class:"small text-secondary mb-0"},as={__name:"LayoutPicker",props:{modelValue:{type:String,default:"sidebar-left"}},emits:["update:modelValue"],setup(a,{expose:s,emit:t}){const r=a,d=t,{t:n}=Ce(),u=[{kind:"sidebar-left",labelKey:"lay_sidebarLeft",descKey:"lay_sidebarLeftD",category:"admin"},{kind:"sidebar-dark",labelKey:"lay_sidebarDark",descKey:"lay_sidebarDarkD",category:"admin"},{kind:"top-nav",labelKey:"lay_topNav",descKey:"lay_topNavD",category:"web"},{kind:"sidebar-right",labelKey:"lay_sidebarRight",descKey:"lay_sidebarRightD",category:"admin"},{kind:"sidebar-both",labelKey:"lay_sidebarBoth",descKey:"lay_sidebarBothD",category:"admin"},{kind:"top-and-side",labelKey:"lay_topAndSide",descKey:"lay_topAndSideD",category:"admin"},{kind:"hero-landing",labelKey:"lay_heroLanding",descKey:"lay_heroLandingD",category:"web"},{kind:"split-panel",labelKey:"lay_splitPanel",descKey:"lay_splitPanelD",category:"app"},{kind:"card-grid",labelKey:"lay_cardGrid",descKey:"lay_cardGridD",category:"app"}];function f(m){m!==r.modelValue&&d("update:modelValue",m)}const y=q(()=>u.find(m=>m.kind===r.modelValue)||u[0]);return s({currentPreset:y,presets:u}),(m,l)=>(c(),p("div",za,[(c(),p(O,null,X(u,o=>e("div",{key:o.kind,class:"col-md-4 col-sm-6"},[e("div",{class:ne(["pick-card h-100",{selected:a.modelValue===o.kind}]),onClick:v=>f(o.kind),tabindex:"0",role:"button",onKeyup:Je(v=>f(o.kind),["enter"])},[e("div",Fa,[(c(),p("svg",qa,[l[8]||(l[8]=e("rect",{width:"120",height:"70",fill:"#f8fafc",rx:"3"},null,-1)),o.kind==="sidebar-left"||o.kind==="sidebar-dark"?(c(),p(O,{key:0},[e("rect",{x:"0",y:"0",width:"30",height:"70",fill:o.kind==="sidebar-dark"?"#1e2a3a":"#e2e8f0",rx:"3"},null,8,Ha),e("rect",{x:"5",y:"8",width:"20",height:"3",rx:"1",fill:o.kind==="sidebar-dark"?"#64748b":"#94a3b8"},null,8,Ka),e("rect",{x:"5",y:"14",width:"20",height:"3",rx:"1",fill:o.kind==="sidebar-dark"?"#64748b":"#94a3b8"},null,8,Ga),e("rect",{x:"5",y:"20",width:"20",height:"3",rx:"1",fill:o.kind==="sidebar-dark"?"#64748b":"#94a3b8"},null,8,Ja),l[0]||(l[0]=ce('<rect x="30" y="0" width="90" height="10" fill="#ffffff" data-v-b3652270></rect><line x1="30" y1="10" x2="120" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="36" y="3" width="30" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="36" y="16" width="78" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="36" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="77" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',6))],64)):o.kind==="top-nav"?(c(),p(O,{key:1},[l[1]||(l[1]=ce('<rect x="0" y="0" width="120" height="12" fill="#ffffff" data-v-b3652270></rect><line x1="0" y1="12" x2="120" y2="12" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="4" width="24" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="50" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="66" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="82" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="98" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="6" y="18" width="108" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="42" width="52" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="62" y="42" width="52" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',10))],64)):o.kind==="sidebar-right"?(c(),p(O,{key:2},[l[2]||(l[2]=ce('<rect x="0" y="0" width="90" height="10" fill="#ffffff" data-v-b3652270></rect><line x1="0" y1="10" x2="90" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="3" width="30" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="90" y="0" width="30" height="70" fill="#e2e8f0" rx="3" data-v-b3652270></rect><rect x="95" y="8" width="20" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="95" y="14" width="20" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="95" y="20" width="20" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="6" y="16" width="78" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="47" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',10))],64)):o.kind==="sidebar-both"?(c(),p(O,{key:3},[l[3]||(l[3]=ce('<rect x="0" y="0" width="24" height="70" fill="#1e2a3a" rx="3" data-v-b3652270></rect><rect x="4" y="8" width="16" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="14" width="16" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="20" width="16" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="96" y="0" width="24" height="70" fill="#f1f5f9" rx="3" data-v-b3652270></rect><rect x="100" y="8" width="16" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="100" y="14" width="16" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="24" y="0" width="72" height="10" fill="#ffffff" data-v-b3652270></rect><line x1="24" y1="10" x2="96" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="28" y="3" width="22" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="28" y="16" width="64" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="28" y="42" width="64" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',12))],64)):o.kind==="top-and-side"?(c(),p(O,{key:4},[l[4]||(l[4]=ce('<rect x="0" y="0" width="120" height="10" fill="#1e2a3a" data-v-b3652270></rect><rect x="6" y="3" width="22" height="4" rx="1" fill="#fff" data-v-b3652270></rect><rect x="50" y="4" width="10" height="2" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="64" y="4" width="10" height="2" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="78" y="4" width="10" height="2" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="0" y="10" width="28" height="60" fill="#e2e8f0" data-v-b3652270></rect><rect x="4" y="16" width="20" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="22" width="20" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="28" width="20" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="32" y="14" width="84" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="32" y="38" width="84" height="28" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',11))],64)):o.kind==="hero-landing"?(c(),p(O,{key:5},[l[5]||(l[5]=ce('<rect x="0" y="0" width="120" height="10" fill="#ffffff" data-v-b3652270></rect><rect x="6" y="3" width="18" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="80" y="5" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="92" y="5" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="104" y="4" width="12" height="4" rx="1" fill="#0d6efd" data-v-b3652270></rect><rect x="0" y="10" width="120" height="32" fill="#f1f5f9" data-v-b3652270></rect><rect x="20" y="18" width="80" height="5" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="30" y="26" width="60" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="42" y="33" width="18" height="5" rx="2" fill="#0d6efd" data-v-b3652270></rect><rect x="62" y="33" width="18" height="5" rx="2" fill="#fff" stroke="#0d6efd" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="46" width="34" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="43" y="46" width="34" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="80" y="46" width="34" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',13))],64)):o.kind==="split-panel"?(c(),p(O,{key:6},[l[6]||(l[6]=ce('<rect x="0" y="0" width="120" height="10" fill="#ffffff" data-v-b3652270></rect><rect x="6" y="3" width="24" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><line x1="0" y1="10" x2="120" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="16" width="52" height="50" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="10" y="20" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="10" y="26" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="10" y="32" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="10" y="38" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="62" y="16" width="52" height="50" rx="2" fill="#eff6ff" stroke="#bfdbfe" stroke-width="0.5" data-v-b3652270></rect><rect x="66" y="22" width="30" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="66" y="30" width="44" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="66" y="35" width="44" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="66" y="40" width="44" height="2" rx="1" fill="#64748b" data-v-b3652270></rect>',13))],64)):o.kind==="card-grid"?(c(),p(O,{key:7},[l[7]||(l[7]=ce('<rect x="0" y="0" width="120" height="10" fill="#ffffff" data-v-b3652270></rect><rect x="6" y="3" width="24" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><line x1="0" y1="10" x2="120" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="16" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="43" y="16" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="80" y="16" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="42" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="43" y="42" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="80" y="42" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="10" y="20" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="47" y="20" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="84" y="20" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="10" y="46" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="47" y="46" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="84" y="46" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect>',15))],64)):D("",!0)]))]),e("div",Ya,[e("div",Za,[e("span",Xa,i(b(n)("designer."+o.labelKey)),1),a.modelValue===o.kind?(c(),p("span",Qa,[...l[9]||(l[9]=[e("i",{class:"bi bi-check-lg"},null,-1)])])):(c(),p("span",es,i(o.category),1))]),e("p",ts,i(b(n)("designer."+o.descKey)),1)])],42,Ba)])),64))]))}},ss=xe(as,[["__scopeId","data-v-b3652270"]]),rs={class:"accordion",id:"layoutCustomizerAccordion"},ns={class:"accordion-item"},os={class:"accordion-header"},is={class:"accordion-button",type:"button","data-bs-toggle":"collapse","data-bs-target":"#cAccTitle","aria-expanded":"true"},ls={id:"cAccTitle",class:"accordion-collapse collapse show"},ds={class:"accordion-body"},cs={class:"row g-3"},us={class:"col-md-6"},ps={class:"form-label small"},fs=["placeholder"],ms={class:"col-md-6"},vs={class:"form-label small"},bs={class:"text-secondary"},hs={class:"col-md-4"},gs={class:"form-label small"},ys={class:"input-group input-group-sm"},ws={class:"col-md-4"},ks={class:"form-label small"},xs={class:"input-group input-group-sm"},$s={class:"col-md-4"},_s={class:"form-label small"},Cs={key:0,class:"accordion-item"},Ss={class:"accordion-header"},As={class:"accordion-button collapsed",type:"button","data-bs-toggle":"collapse","data-bs-target":"#cAccSidebar"},Ps={id:"cAccSidebar",class:"accordion-collapse collapse"},Ts={class:"accordion-body"},Es={key:0,class:"row g-3 mb-3"},Ns={class:"col-md-3"},Rs={class:"form-label small"},Ls={class:"input-group input-group-sm"},js={class:"col-md-3"},Is={class:"form-label small"},Vs={class:"input-group input-group-sm"},Ms={class:"col-md-3"},Ds={class:"form-label small"},Us={class:"input-group input-group-sm"},Os={class:"col-md-3"},Ws={class:"form-label small"},zs={key:1,class:"text-secondary small mb-3"},Bs={class:"d-flex justify-content-between align-items-center mb-2"},Fs={class:"form-label small mb-0"},qs={key:2,class:"text-secondary small py-2"},Hs={key:3,class:"menu-item-list"},Ks=["onUpdate:modelValue"],Gs=["value"],Js=["onUpdate:modelValue","placeholder"],Ys=["onUpdate:modelValue"],Zs={class:"btn-group"},Xs=["onClick","disabled","title"],Qs=["onClick","disabled","title"],er=["onClick","title"],tr={class:"accordion-item"},ar={class:"accordion-header"},sr={class:"accordion-button collapsed",type:"button","data-bs-toggle":"collapse","data-bs-target":"#cAccMain"},rr={id:"cAccMain",class:"accordion-collapse collapse"},nr={class:"accordion-body"},or={class:"row g-3"},ir={class:"col-md-6"},lr={class:"form-label small"},dr={class:"input-group input-group-sm"},cr={class:"col-md-6"},ur={class:"form-label small"},pr={__name:"LayoutCustomizer",props:{layout:{type:Object,required:!0}},emits:["update:layout"],setup(a,{emit:s}){const{t}=Ce(),r=a,d=s,n=q({get:()=>r.layout,set:P=>d("update:layout",P)}),u=new Set(["sidebar-left","sidebar-dark","sidebar-right","sidebar-both","top-nav","top-and-side"]),f=new Set(["sidebar-left","sidebar-dark","sidebar-right","sidebar-both"]),y=q(()=>{var P;return u.has((P=r.layout)==null?void 0:P.kind)}),m=q(()=>{var P;return f.has((P=r.layout)==null?void 0:P.kind)}),l=q(()=>{var w;const P=(w=r.layout)==null?void 0:w.kind;return t(P==="top-nav"||P==="top-and-side"?"designer.topNavMenu":"designer.sidebarMenu")}),o=q(()=>{var w;const P=(w=r.layout)==null?void 0:w.kind;return P==="top-nav"||P==="top-and-side"?"bi-menu-button-wide":"bi-layout-sidebar"}),v=["bi-house-door","bi-list","bi-grid","bi-person","bi-gear","bi-file-text","bi-bar-chart","bi-cart","bi-bell","bi-envelope","bi-calendar","bi-folder","bi-images","bi-book"];function g(){n.value.sidebar||(n.value.sidebar={items:[]}),Array.isArray(n.value.sidebar.items)||(n.value.sidebar.items=[]),n.value.sidebar.items.push({icon:"bi-house-door",label:t("layoutCustomizer.k21"),path:"/"})}function h(P){n.value.sidebar.items.splice(P,1)}function k(P,w){const M=n.value.sidebar.items,S=P+w;if(S<0||S>=M.length)return;const[C]=M.splice(P,1);M.splice(S,0,C)}return(P,w)=>{var M,S;return c(),p("div",rs,[e("div",ns,[e("h2",os,[e("button",is,[w[17]||(w[17]=e("i",{class:"bi bi-window me-2"},null,-1)),E(i(b(t)("layoutCustomizer.k1")),1)])]),e("div",ls,[e("div",ds,[e("div",cs,[e("div",us,[e("label",ps,i(b(t)("layoutCustomizer.k2")),1),ee(e("input",{class:"form-control form-control-sm","onUpdate:modelValue":w[0]||(w[0]=C=>n.value.title.text=C),placeholder:b(t)("layoutCustomizer.k16")},null,8,fs),[[te,n.value.title.text]])]),e("div",ms,[e("label",vs,[E(i(b(t)("layoutCustomizer.k3"))+" ",1),e("span",bs,i(b(t)("layoutCustomizer.k4")),1)]),ee(e("input",{class:"form-control form-control-sm","onUpdate:modelValue":w[1]||(w[1]=C=>n.value.title.logoUrl=C),placeholder:"https://..."},null,512),[[te,n.value.title.logoUrl]])]),e("div",hs,[e("label",gs,i(b(t)("layoutCustomizer.k5")),1),e("div",ys,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[2]||(w[2]=C=>n.value.title.bgColor=C)},null,512),[[te,n.value.title.bgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[3]||(w[3]=C=>n.value.title.bgColor=C)},null,512),[[te,n.value.title.bgColor]])])]),e("div",ws,[e("label",ks,i(b(t)("layoutCustomizer.k6")),1),e("div",xs,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[4]||(w[4]=C=>n.value.title.fgColor=C)},null,512),[[te,n.value.title.fgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[5]||(w[5]=C=>n.value.title.fgColor=C)},null,512),[[te,n.value.title.fgColor]])])]),e("div",$s,[e("label",_s,i(b(t)("layoutCustomizer.k7")),1),ee(e("input",{type:"number",class:"form-control form-control-sm",min:"40",max:"120","onUpdate:modelValue":w[6]||(w[6]=C=>n.value.title.height=C)},null,512),[[te,n.value.title.height,void 0,{number:!0}]])])])])])]),y.value?(c(),p("div",Cs,[e("h2",Ss,[e("button",As,[e("i",{class:ne(["bi me-2",o.value])},null,2),E(i(l.value),1)])]),e("div",Ps,[e("div",Ts,[m.value?(c(),p("div",Es,[e("div",Ns,[e("label",Rs,i(b(t)("layoutCustomizer.k5")),1),e("div",Ls,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[7]||(w[7]=C=>n.value.sidebar.bgColor=C)},null,512),[[te,n.value.sidebar.bgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[8]||(w[8]=C=>n.value.sidebar.bgColor=C)},null,512),[[te,n.value.sidebar.bgColor]])])]),e("div",js,[e("label",Is,i(b(t)("layoutCustomizer.k6")),1),e("div",Vs,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[9]||(w[9]=C=>n.value.sidebar.fgColor=C)},null,512),[[te,n.value.sidebar.fgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[10]||(w[10]=C=>n.value.sidebar.fgColor=C)},null,512),[[te,n.value.sidebar.fgColor]])])]),e("div",Ms,[e("label",Ds,i(b(t)("layoutCustomizer.k8")),1),e("div",Us,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[11]||(w[11]=C=>n.value.sidebar.activeBg=C)},null,512),[[te,n.value.sidebar.activeBg]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[12]||(w[12]=C=>n.value.sidebar.activeBg=C)},null,512),[[te,n.value.sidebar.activeBg]])])]),e("div",Os,[e("label",Ws,i(b(t)("layoutCustomizer.k9")),1),ee(e("input",{type:"number",class:"form-control form-control-sm",min:"160",max:"320","onUpdate:modelValue":w[13]||(w[13]=C=>n.value.sidebar.width=C)},null,512),[[te,n.value.sidebar.width,void 0,{number:!0}]])])])):(c(),p("div",zs,[w[18]||(w[18]=e("i",{class:"bi bi-info-circle me-1"},null,-1)),E(" "+i(b(t)("layoutCustomizer.k10")),1)])),e("div",Bs,[e("label",Fs,i(b(t)("layoutCustomizer.k11")),1),e("button",{class:"btn btn-sm btn-outline-primary",onClick:g},[w[19]||(w[19]=e("i",{class:"bi bi-plus-lg me-1"},null,-1)),E(i(b(t)("layoutCustomizer.k12")),1)])]),(S=(M=n.value.sidebar)==null?void 0:M.items)!=null&&S.length?(c(),p("div",Hs,[(c(!0),p(O,null,X(n.value.sidebar.items,(C,N)=>(c(),p("div",{key:N,class:"menu-item-row"},[ee(e("select",{"onUpdate:modelValue":j=>C.icon=j,class:"form-select form-select-sm icon-select"},[(c(),p(O,null,X(v,j=>e("option",{key:j,value:j},i(j),9,Gs)),64))],8,Ks),[[xt,C.icon]]),ee(e("input",{"onUpdate:modelValue":j=>C.label=j,class:"form-control form-control-sm",placeholder:b(t)("layoutCustomizer.k17")},null,8,Js),[[te,C.label]]),ee(e("input",{"onUpdate:modelValue":j=>C.path=j,class:"form-control form-control-sm",placeholder:"/path"},null,8,Ys),[[te,C.path]]),e("div",Zs,[e("button",{class:"btn btn-sm btn-outline-secondary",onClick:j=>k(N,-1),disabled:N===0,title:b(t)("layoutCustomizer.k18")},[...w[20]||(w[20]=[e("i",{class:"bi bi-arrow-up"},null,-1)])],8,Xs),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:j=>k(N,1),disabled:N===n.value.sidebar.items.length-1,title:b(t)("layoutCustomizer.k19")},[...w[21]||(w[21]=[e("i",{class:"bi bi-arrow-down"},null,-1)])],8,Qs),e("button",{class:"btn btn-sm btn-outline-danger",onClick:j=>h(N),title:b(t)("layoutCustomizer.k20")},[...w[22]||(w[22]=[e("i",{class:"bi bi-x-lg"},null,-1)])],8,er)])]))),128))])):(c(),p("div",qs,i(b(t)("layoutCustomizer.k13")),1))])])])):D("",!0),e("div",tr,[e("h2",ar,[e("button",sr,[w[23]||(w[23]=e("i",{class:"bi bi-columns me-2"},null,-1)),E(i(b(t)("layoutCustomizer.k14")),1)])]),e("div",rr,[e("div",nr,[e("div",or,[e("div",ir,[e("label",lr,i(b(t)("layoutCustomizer.k5")),1),e("div",dr,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[14]||(w[14]=C=>n.value.mainArea.bgColor=C)},null,512),[[te,n.value.mainArea.bgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[15]||(w[15]=C=>n.value.mainArea.bgColor=C)},null,512),[[te,n.value.mainArea.bgColor]])])]),e("div",cr,[e("label",ur,i(b(t)("layoutCustomizer.k15")),1),ee(e("input",{type:"number",class:"form-control form-control-sm",min:"0",max:"64","onUpdate:modelValue":w[16]||(w[16]=C=>n.value.mainArea.padding=C)},null,512),[[te,n.value.mainArea.padding,void 0,{number:!0}]])])])])])])])}}},fr=xe(pr,[["__scopeId","data-v-0fdebd42"]]),mr=["src"],vr={class:"mini-title-text"},br={class:"mini-menu-label"},hr={key:0,class:"mini-menu-empty"},gr=["src"],yr={class:"mini-title-text"},wr={class:"mini-topnav"},kr=["src"],xr={class:"mini-title-text"},$r={class:"mini-menu-label"},_r={key:0,class:"mini-menu-empty"},Cr={class:"mini-menu-label"},Sr={key:0,class:"mini-menu-empty"},Ar={class:"mini-center"},Pr={class:"mini-title-text"},Tr={class:"mini-title-text"},Er={class:"mini-topnav"},Nr={class:"mini-menu-label"},Rr={key:0,class:"mini-menu-empty"},Lr={class:"mini-title-text"},jr={class:"mini-topnav"},Ir={class:"mini-title-text"},Vr={class:"mini-split-list"},Mr={class:"mini-title-text"},ht=400,Te=240,Dr={__name:"LayoutPreview",props:{layout:{type:Object,required:!0}},setup(a){const s=a,t=q(()=>{var h;return((h=s.layout)==null?void 0:h.kind)||"sidebar-left"}),r=q(()=>{var h;return((h=s.layout)==null?void 0:h.title)||{}}),d=q(()=>{var h;return((h=s.layout)==null?void 0:h.sidebar)||{}}),n=q(()=>{var h;return((h=s.layout)==null?void 0:h.mainArea)||{}}),u=q(()=>d.value.items||[]),f=q(()=>Te/600),y=q(()=>ht/1e3),m=q(()=>Math.max(18,(r.value.height||60)*f.value)),l=q(()=>Math.max(40,(d.value.width||220)*y.value)),o=q(()=>Math.max(4,(n.value.padding||16)*y.value)),v=q(()=>{const h=t.value;return h==="sidebar-right"?"sidebar-right":h==="sidebar-both"?"sidebar-both":h==="top-and-side"?"top-and-side":h==="hero-landing"?"hero-landing":h==="split-panel"?"split-panel":h==="card-grid"?"card-grid":h==="top-nav"?"top-nav":"sidebar-left"});function g(h,k){return(h||[]).slice(0,k)}return(h,k)=>(c(),p("div",{class:"mini-wrapper",style:Z({width:ht+"px",height:Te+"px"})},[v.value==="sidebar-left"?(c(),p(O,{key:0},[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[r.value.logoUrl?(c(),p("img",{key:0,src:r.value.logoUrl,class:"mini-logo",alt:"logo"},null,8,mr)):D("",!0),e("span",vr,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-body",style:Z({height:Te-m.value+"px"})},[e("div",{class:"mini-sidebar",style:Z({width:l.value+"px",backgroundColor:d.value.bgColor||(t.value==="sidebar-dark"?"#1e2a3a":"#e2e8f0"),color:d.value.fgColor||(t.value==="sidebar-dark"?"#cfd6de":"#334155")})},[(c(!0),p(O,null,X(g(u.value,8),(P,w)=>(c(),p("div",{key:w,class:ne(["mini-menu-item",{active:w===0}]),style:Z({backgroundColor:w===0?d.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ne([P.icon,"mini-menu-icon"])},null,2),e("span",br,i(P.label),1)],6))),128)),u.value.length?D("",!0):(c(),p("div",hr,"(메뉴 없음)"))],4),e("div",{class:"mini-main",style:Z({backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[0]||(k[0]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)],4)],64)):v.value==="top-nav"?(c(),p(O,{key:1},[e("div",{class:"mini-title mini-title--nav",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[r.value.logoUrl?(c(),p("img",{key:0,src:r.value.logoUrl,class:"mini-logo",alt:"logo"},null,8,gr)):D("",!0),e("span",yr,i(r.value.text||"My App"),1),e("div",wr,[(c(!0),p(O,null,X(g(u.value,5),(P,w)=>(c(),p("span",{key:w,class:"mini-topnav-item"},i(P.label),1))),128))])],4),e("div",{class:"mini-main mini-main--full",style:Z({height:Te-m.value+"px",backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[1]||(k[1]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)],64)):v.value==="sidebar-right"?(c(),p(O,{key:2},[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[r.value.logoUrl?(c(),p("img",{key:0,src:r.value.logoUrl,class:"mini-logo",alt:"logo"},null,8,kr)):D("",!0),e("span",xr,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-body",style:Z({height:Te-m.value+"px"})},[e("div",{class:"mini-main",style:Z({backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[2]||(k[2]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4),e("div",{class:"mini-sidebar",style:Z({width:l.value+"px",backgroundColor:d.value.bgColor||"#e2e8f0",color:d.value.fgColor||"#334155"})},[(c(!0),p(O,null,X(g(u.value,8),(P,w)=>(c(),p("div",{key:w,class:ne(["mini-menu-item",{active:w===0}]),style:Z({backgroundColor:w===0?d.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ne([P.icon,"mini-menu-icon"])},null,2),e("span",$r,i(P.label),1)],6))),128)),u.value.length?D("",!0):(c(),p("div",_r,"(메뉴 없음)"))],4)],4)],64)):v.value==="sidebar-both"?(c(),p("div",{key:3,class:"mini-body",style:Z({height:Te+"px"})},[e("div",{class:"mini-sidebar",style:Z({width:l.value+"px",backgroundColor:d.value.bgColor||"#1e2a3a",color:d.value.fgColor||"#cfd6de"})},[(c(!0),p(O,null,X(g(u.value,8),(P,w)=>(c(),p("div",{key:w,class:ne(["mini-menu-item",{active:w===0}]),style:Z({backgroundColor:w===0?d.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ne([P.icon,"mini-menu-icon"])},null,2),e("span",Cr,i(P.label),1)],6))),128)),u.value.length?D("",!0):(c(),p("div",Sr,"(메뉴 없음)"))],4),e("div",Ar,[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Pr,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-main",style:Z({backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[3]||(k[3]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)]),e("div",{class:"mini-sidebar mini-sidebar--aux",style:Z({width:Math.min(l.value,70)+"px",backgroundColor:"#f1f5f9",color:"#64748b"})},[...k[4]||(k[4]=[ce('<div class="mini-menu-item aux-dim" data-v-582ff2b9><div class="mini-menu-placeholder" data-v-582ff2b9></div></div><div class="mini-menu-item aux-dim" data-v-582ff2b9><div class="mini-menu-placeholder" data-v-582ff2b9></div></div><div class="mini-menu-item aux-dim" data-v-582ff2b9><div class="mini-menu-placeholder short" data-v-582ff2b9></div></div>',3)])],4)],4)):v.value==="top-and-side"?(c(),p(O,{key:4},[e("div",{class:"mini-title mini-title--nav",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#1e2a3a",color:r.value.fgColor||"#ffffff"})},[e("span",Tr,i(r.value.text||"My App"),1),e("div",Er,[(c(!0),p(O,null,X(g(u.value,3),(P,w)=>(c(),p("span",{key:w,class:"mini-topnav-item"},i(P.label),1))),128))])],4),e("div",{class:"mini-body",style:Z({height:Te-m.value+"px"})},[e("div",{class:"mini-sidebar",style:Z({width:l.value+"px",backgroundColor:d.value.bgColor||"#e2e8f0",color:d.value.fgColor||"#334155"})},[(c(!0),p(O,null,X(g(u.value.slice(3),6),(P,w)=>(c(),p("div",{key:w,class:ne(["mini-menu-item mini-menu-item--sub",{active:w===0}]),style:Z({backgroundColor:w===0?d.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ne([P.icon,"mini-menu-icon"])},null,2),e("span",Nr,i(P.label),1)],6))),128)),u.value.length<=3?(c(),p("div",Rr,"(서브 메뉴)")):D("",!0)],4),e("div",{class:"mini-main",style:Z({backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[5]||(k[5]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)],4)],64)):v.value==="hero-landing"?(c(),p(O,{key:5},[e("div",{class:"mini-title mini-title--nav mini-title--compact",style:Z({backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Lr,i(r.value.text||"Landing"),1),e("div",jr,[(c(!0),p(O,null,X(g(u.value,4),(P,w)=>(c(),p("span",{key:w,class:"mini-topnav-item"},i(P.label),1))),128)),k[6]||(k[6]=e("span",{class:"mini-topnav-cta"},"시작",-1))])],4),e("div",{class:"mini-hero",style:Z({backgroundColor:n.value.bgColor||"#eef2ff"})},[...k[7]||(k[7]=[ce('<div class="mini-hero-title" data-v-582ff2b9></div><div class="mini-hero-sub" data-v-582ff2b9></div><div class="mini-hero-buttons" data-v-582ff2b9><div class="mini-hero-btn primary" data-v-582ff2b9></div><div class="mini-hero-btn" data-v-582ff2b9></div></div>',3)])],4),k[8]||(k[8]=e("div",{class:"mini-landing-features"},[e("div",{class:"mini-landing-card"}),e("div",{class:"mini-landing-card"}),e("div",{class:"mini-landing-card"})],-1))],64)):v.value==="split-panel"?(c(),p(O,{key:6},[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Ir,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-split",style:Z({height:Te-m.value+"px",backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[e("div",Vr,[(c(),p(O,null,X(5,P=>e("div",{key:P,class:ne(["mini-split-row",{active:P===1}])},null,2)),64))]),k[9]||(k[9]=ce('<div class="mini-split-detail" data-v-582ff2b9><div class="mini-split-detail-title" data-v-582ff2b9></div><div class="mini-split-detail-line" data-v-582ff2b9></div><div class="mini-split-detail-line" data-v-582ff2b9></div><div class="mini-split-detail-line" data-v-582ff2b9></div></div>',1))],4)],64)):v.value==="card-grid"?(c(),p(O,{key:7},[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Mr,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-grid",style:Z({height:Te-m.value+"px",backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[(c(),p(O,null,X(6,P=>e("div",{key:P,class:"mini-grid-card"},[...k[10]||(k[10]=[e("div",{class:"mini-grid-card-dot"},null,-1),e("div",{class:"mini-grid-card-line"},null,-1)])])),64))],4)],64)):D("",!0)],4))}},Ur=xe(Dr,[["__scopeId","data-v-582ff2b9"]]),Or={class:"d-flex justify-content-between align-items-center mb-3"},Wr={class:"text-secondary small mb-0"},zr={class:"text-muted"},Br={class:"save-indicator"},Fr={key:0,class:"text-secondary small"},qr={key:1,class:"text-danger small"},Hr={class:"row g-3"},Kr={class:"col-lg-6"},Gr={class:"mb-2"},Jr={class:"col-lg-6"},Yr={class:"right-sticky"},Zr={class:"mb-2"},Xr={class:"mb-2 mt-4"},Qr=500,en={__name:"LayoutTab",setup(a){var g;const{t:s}=Ce(),t=Ke(),{activeId:r,activeProject:d,saving:n}=rt(t),u=W("idle"),f=W(null);let y=null;function m(h){const k={...h||{}};return k.kind=k.kind||"sidebar-left",k.title={text:"My App",logoUrl:"",bgColor:"#ffffff",fgColor:"#0f172a",height:60,...k.title||{}},k.sidebar={items:[],bgColor:"#1e2a3a",fgColor:"#cfd6de",width:220,activeBg:"#0d6efd",...k.sidebar||{}},Array.isArray(k.sidebar.items)||(k.sidebar.items=[]),k.mainArea={bgColor:"#f5f7fa",padding:16,...k.mainArea||{}},k}const l=W(m((g=d.value)==null?void 0:g.layout));let o=JSON.stringify(l.value);ke(()=>{var h;return(h=d.value)==null?void 0:h.id},()=>{var h;l.value=m((h=d.value)==null?void 0:h.layout),o=JSON.stringify(l.value),u.value="idle",y&&(clearTimeout(y),y=null)}),ke(l,()=>{r.value&&JSON.stringify(l.value)!==o&&(u.value="pending",y&&clearTimeout(y),y=setTimeout(async()=>{if(y=null,JSON.stringify(l.value)===o){u.value="idle";return}u.value="saving";try{await t.savePatch(r.value,{layout:l.value}),o=JSON.stringify(l.value),u.value="saved",f.value&&clearTimeout(f.value),f.value=setTimeout(()=>{u.value="idle",f.value=null},2e3)}catch{u.value="error"}},Qr))},{deep:!0}),He(async()=>{if(y&&(clearTimeout(y),y=null,r.value&&JSON.stringify(l.value)!==o))try{await t.savePatch(r.value,{layout:l.value})}catch{}f.value&&clearTimeout(f.value)});function v(h){l.value={...l.value,kind:h}}return(h,k)=>(c(),p("div",null,[e("div",Or,[e("p",Wr,[E(i(b(s)("designer.layoutHint"))+" ",1),e("span",zr,i(b(s)("designer.autoSaved")),1)]),e("div",Br,[u.value==="pending"?(c(),p("span",Fr,[k[1]||(k[1]=e("i",{class:"bi bi-pencil-square me-1"},null,-1)),E(i(b(s)("designer.editing")),1)])):u.value==="error"?(c(),p("span",qr,[k[2]||(k[2]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(s)("designer.saveFailed")),1)])):D("",!0)])]),e("div",Hr,[e("div",Kr,[e("h6",Gr,[k[3]||(k[3]=e("i",{class:"bi bi-grid-1x2 me-1"},null,-1)),E(i(b(s)("designer.pickStructure")),1)]),Re(ss,{"model-value":l.value.kind,"onUpdate:modelValue":v},null,8,["model-value"])]),e("div",Jr,[e("div",Yr,[e("h6",Zr,[k[4]||(k[4]=e("i",{class:"bi bi-eye me-1"},null,-1)),E(i(b(s)("designer.preview")),1)]),Re(Ur,{layout:l.value},null,8,["layout"]),e("h6",Xr,[k[5]||(k[5]=e("i",{class:"bi bi-sliders me-1"},null,-1)),E(i(b(s)("designer.details")),1)]),Re(fr,{layout:l.value,"onUpdate:layout":k[0]||(k[0]=P=>l.value=P)},null,8,["layout"])])])])]))}},tn=xe(en,[["__scopeId","data-v-d21e1ea0"]]);function an(a){const s=String(a.basePath||a.base_path||"").replace(/\/+$/,"");if(!/^\/api\/(?!admin(?:\/|$)|auth(?:\/|$))[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(s))return null;const t=(a.routes||[]).map(m=>{const l=String(m.path??"").replace(/\/+$/,""),o=l===s||l.startsWith(s+"/")?l:s+(l?"/"+l.replace(/^\//,""):"");return{method:String(m.method||"").toUpperCase(),path:o,handlerName:m.handler||m.handlerName}}),r=(m,l)=>{const o=t.filter(v=>v.method===m&&v.path===l);return o.length===1?o[0]:void 0},d=r("GET",s);if(!d)return null;const n=t.filter(m=>m.method==="GET"&&/^\/:[A-Za-z_]\w*$/.test(m.path.slice(s.length))),u=n.length===1?n[0]:void 0,f=u==null?void 0:u.path.slice(s.length+2);if(f&&!Oe(f))return null;const y=u&&(r("PUT",u.path)||r("PATCH",u.path));return{id:a.id,base:s,key:f,list:d,detail:u,create:r("POST",s),edit:y}}async function sn(a,s){const t=an(a);return t?(await Promise.all([t.create,t.edit].filter(Boolean).map(async r=>{var o,v;const{method:d,path:n,handlerName:u}=r,f=await Promise.allSettled([s("/api/admin/routes/parameters",{method:d,fullPath:n}),u?s("/api/admin/screen-wizard/analyze",{controllerId:a.name||a.id,handler:u}):null]),y=(((o=f[0].value)==null?void 0:o.parameters)||[]).filter(g=>g.in==="body"),m=f[1].value,l=(m==null?void 0:m.method)===d&&((v=m==null?void 0:m.fullPath)==null?void 0:v.replace(/\/+$/,""))===n?(m.inputs||[]).filter(g=>["body","body-or-query"].includes(g.source)):[];r.fields=At([],[...y,...l],n).filter(g=>g.name!==t.key)})),t):null}const gt={ko:["목록","상세","등록","수정","현재 값","저장"],en:["List","Details","Create","Edit","Current values","Save"]};function rn(a,s,t,r=s==null?void 0:s.key,d="ko"){var N,j,H,R;const[n,u,f,y,m,l]=gt[d]||gt.en;if(!(s!=null&&s.list)||!(t!=null&&t.trim())||/[<>{}\x00-\x1f]|\*\//.test(t)||s.detail&&!Oe(r))return[];const o="/work/"+s.base.slice(5);let v=o;for(let F=2;a.some(U=>{var T;return U.path===v||((T=U.path)==null?void 0:T.startsWith(v+"/"))});F++)v=o+"-"+F;function g(F,U,T=""){return{...St({title:t.trim()+" "+U,path:v+T}),screenKind:F}}const h=g("list",n),k=s.detail&&g("detail",u,"/detail/:"+s.key),P=((j=(N=s.create)==null?void 0:N.fields)==null?void 0:j.length)&&g("form-new",f,"/new"),w=k&&((R=(H=s.edit)==null?void 0:H.fields)==null?void 0:R.length)&&g("form-edit",y,"/edit/:"+s.key);function M(F,U,T,I){const L=De({kind:U});return L.title=T,I&&(L.source=oa("endpoint",{...I,controllerId:s.id}),I.handlerName&&(L.source.handlerName=I.handlerName)),F.rows.push(Ue({widgets:[L]})),L}function S(F,U,T){F.onRowClick=at({action:"navigate",target:U.id,params:T?{[s.key]:"row."+T}:{}})}const C=M(h,"list",h.title,s.list);C.config.maxRows=30,k&&(S(C,k,r),M(k,"detail",k.title,s.detail),w&&S(M(k,"button",y),w,s.key),S(M(k,"button",n),h)),P&&S(M(h,"button",f),P);for(const[F,U]of[[P,s.create],[w,s.edit]]){if(!F)continue;F===w&&M(F,"detail",m,s.detail);const T=M(F,"form",F.title,U),I=U.fields.map(L=>{const x={...L};return F===w&&x.default===""&&delete x.default,x});T.config={fields:I,buttonLabel:l,submitLabel:l,confirmBeforeSubmit:!0},S(M(F,"button",n),h)}return[h,k,P,w].filter(Boolean)}const nn=["disabled"],on={id:"resource-title"},ln=["disabled","aria-label"],dn={class:"content"},cn=["disabled"],un={value:"",disabled:""},pn=["value"],fn={key:0,role:"status",class:"text-secondary"},mn={class:"inputs"},vn={key:0},bn={key:0,class:"text-danger"},hn={key:1,class:"text-danger"},gn={key:0},yn={key:2},wn={key:3,class:"text-warning-emphasis"},kn={key:2,class:"text-danger",role:"alert"},xn=["disabled"],$n={__name:"ResourceScreens",props:{screens:Array,saving:Boolean,save:Function},setup(a){const s=a,t=(S,C)=>me.value==="ko"?S:C,r=W(null),d=W([]),n=W(""),u=W(""),f=W(""),y=W(null),m=W(!1),l=W(!1),o=W("");let v;function g(){v==null||v.abort()}He(g);async function h(S){var j,H;g();const C=v=new AbortController;m.value=!0,o.value="";const N=async(R,F={})=>{var T;return(T=(await Ve.get(R,{params:F,signal:C.signal,timeout:9e3})).data)==null?void 0:T.data};try{await S(N,C.signal)}catch(R){C.signal.aborted||(o.value=((H=(j=R.response)==null?void 0:j.data)==null?void 0:H.message)||R.message)}finally{C===v&&(m.value=!1)}}function k(){y.value=null,n.value="",u.value="",d.value=[],r.value.showModal(),h(async(S,C)=>{const N=await S("/api/admin/controllers/paged",{page:1,perPage:200});C.aborted||(d.value=(N||[]).filter(j=>!/^\/api\/(admin|auth)(\/|$)/i.test(j.base_path||j.basePath||"")))})}function P(){var C;y.value=null;const S=d.value.find(N=>N.id===n.value);u.value=((C=S==null?void 0:S.name)==null?void 0:C.replace(/Controller$/,""))||"",h(async(N,j)=>{if(!S)return;const H=await N("/api/admin/controllers/"+encodeURIComponent(S.id));if(j.aborted)return;const R=await sn({...S,...H},N);j.aborted||(R||(o.value=t("GET 목록 경로가 있는 업무 컨트롤러를 선택하세요.","Choose a resource controller with a GET collection route.")),f.value=(R==null?void 0:R.key)||"",y.value=R)})}const w=q(()=>rn(s.screens,y.value,u.value,f.value.trim(),me.value));async function M(){var S,C;if(!(!w.value.length||s.saving||m.value||l.value)){l.value=!0;try{await s.save([...s.screens,...w.value]),r.value.close()}catch(N){o.value=((C=(S=N.response)==null?void 0:S.data)==null?void 0:C.message)||N.message}finally{l.value=!1}}}return(S,C)=>(c(),p(O,null,[e("button",{type:"button",class:"btn btn-sm btn-outline-primary me-2",disabled:a.saving,onClick:k},[C[5]||(C[5]=e("i",{class:"bi bi-collection me-1"},null,-1)),E(i(t("업무 화면 묶음","Resource screens")),1)],8,nn),(c(),Le(Zt,{to:"body"},[e("dialog",{ref_key:"dialog",ref:r,"aria-labelledby":"resource-title",onCancel:C[4]||(C[4]=Fe(()=>{},["prevent"])),onClose:g},[e("form",{onSubmit:Fe(M,["prevent"])},[e("header",null,[e("strong",on,i(t("업무 화면 묶음","Resource screens")),1),e("button",{type:"button",class:"btn-close",disabled:l.value,"aria-label":t("닫기","Close"),onClick:C[0]||(C[0]=N=>r.value.close())},null,8,ln)]),e("div",dn,[e("label",null,[E(i(t("컨트롤러","Controller"))+" ",1),ee(e("select",{class:"form-select","onUpdate:modelValue":C[1]||(C[1]=N=>n.value=N),disabled:l.value,onChange:P},[e("option",un,i(t("연결할 컨트롤러 선택","Choose a controller")),1),(c(!0),p(O,null,X(d.value,N=>(c(),p("option",{key:N.id,value:N.id},i(N.name)+" · "+i(N.base_path||N.basePath),9,pn))),128))],40,cn),[[xt,n.value]])]),m.value?(c(),p("div",fn,i(t("API 구성 확인 중…","Reading API metadata…")),1)):y.value?(c(),p(O,{key:1},[e("div",mn,[e("label",null,[E(i(t("업무 이름","Resource name")),1),ee(e("input",{class:"form-control","onUpdate:modelValue":C[2]||(C[2]=N=>u.value=N),maxlength:"48",required:""},null,512),[[te,u.value]])]),y.value.detail?(c(),p("label",vn,[E(i(t("목록의 고유값 필드","Unique field in list")),1),ee(e("input",{class:"form-control","onUpdate:modelValue":C[3]||(C[3]=N=>f.value=N),maxlength:"80",required:""},null,512),[[te,f.value]])])):D("",!0)]),y.value.detail&&!b(Oe)(f.value.trim())?(c(),p("div",bn,i(t("목록 응답의 필드명을 확인하세요.","Check the row identifier.")),1)):u.value.trim()&&!w.value.length?(c(),p("div",hn,i(t("업무 이름에서 특수 기호를 빼 주세요.","Remove special characters from the name.")),1)):D("",!0),(c(!0),p(O,null,X(w.value,N=>(c(),p("article",{key:N.screenKind},[e("strong",null,i(N.title),1),(c(!0),p(O,null,X(N.rows.flatMap(j=>j.widgets).filter(j=>j.source),j=>{var H;return c(),p("div",{key:j.id},[e("code",null,i(j.source.method)+" "+i(j.source.path),1),(H=j.config.fields)!=null&&H.length?(c(),p("small",gn,i(j.config.fields.map(R=>R.label).join(" · ")),1)):D("",!0)])}),128))]))),128)),y.value.detail&&w.value.length?(c(),p("small",yn,i(t("선택한 행","Selected row"))+" · "+i(f.value)+" → :"+i(y.value.key),1)):D("",!0),y.value.create&&!y.value.create.fields.length||y.value.edit&&!y.value.edit.fields.length?(c(),p("small",wn,i(t("입력란을 찾지 못한 폼은 제외했습니다. 연결된 서비스와 SQL을 확인하세요.","Forms without fields were skipped. Check the service and SQL.")),1)):D("",!0)],64)):D("",!0),o.value?(c(),p("div",kn,i(o.value),1)):D("",!0)]),e("footer",null,[e("small",null,i(t("화면만 추가합니다. 업무 데이터는 바뀌지 않습니다.","Only screen definitions are saved.")),1),e("button",{type:"submit",class:"btn btn-primary",disabled:l.value||m.value||a.saving||!w.value.length},i(w.value.length?t(w.value.length+"개 화면 추가","Add "+w.value.length+" screens"):t("화면 추가","Add screens")),9,xn)])],32)],544)]))],64))}},_n=xe($n,[["__scopeId","data-v-277159cb"]]),lt=a=>((a==null?void 0:a.rows)||[]).flatMap(s=>s.widgets||[]).filter(s=>la(s.kind));function Ut(a){return a.flatMap(s=>lt(s).filter(t=>{var r;return((r=t.onRowClick)==null?void 0:r.action)==="navigate"}).map(t=>({screen:s,widget:t,target:a.find(r=>r.id===t.onRowClick.target),issues:ia(t,a,s.id)})))}function Cn(a,s,t){var y;const r=JSON.parse(JSON.stringify(a));r.id=Xe("screen"),r.title+=t,r.header&&(r.header.title=r.title);let d=1;const n=a.path.replace(/^\/([^/:{]+)/,"/$1-copy"),u=n===a.path?"/copy"+n:n;for(r.path=u;s.some(m=>m.path===r.path);)r.path=u.replace(/-copy(?=\/|$)|^\/copy(?=\/|$)/,m=>m+"-"+ ++d);const f=new Map;for(const m of r.rows||[]){m.id=Xe("row");for(const l of m.widgets)f.set(l.id,Xe("wdg")),l.id=f.get(l.id)}for(const m of r.rows||[])for(const l of m.widgets)for(const o of["targetWidgetId","refreshTargetWidgetId"])f.has((y=l.config)==null?void 0:y[o])&&(l.config[o]=f.get(l.config[o]));return r}function Sn(a,s,t,r,d={},n=""){var g;const u=a.find(h=>h.id===s),f=a.find(h=>h.id===r);if(!u||s===r||r&&!f)throw Error("Invalid destination");const y=!t,m=y?De({kind:"button"}):lt(u).find(h=>h.id===t);if(!m||y&&!f)throw Error("Invalid trigger");const l={};for(const h of f?Ye(f):[]){const k=(g=d[h.name])==null?void 0:g.trim();if(!(!h.required&&!k)){if(m.kind==="button"&&!Ye(u).some(P=>P.name===k)||!Oe(h.name)||!Oe(k))throw Error("Invalid row field");l[h.name]="row."+k}}const o=f?at({action:"navigate",target:r,params:l}):at(),v=y?[...u.rows,Ue({widgets:[{...m,title:n.trim()||f.title,onRowClick:o}]})]:u.rows.map(h=>({...h,widgets:h.widgets.map(k=>k.id===t?{...k,onRowClick:o}:k)}));return a.map(h=>h===u?{...u,rows:v}:h)}const An={class:"flow"},Pn={class:"summary"},Tn=["aria-expanded"],En={key:1},Nn=["onClick"],Rn=["onClick"],Ln={key:1,class:"text-danger"},jn=["onClick"],In={class:"config"},Vn=["value"],Mn=["value"],Dn=["value"],Un={value:""},On=["value"],Wn=["value"],zn={value:""},Bn=["value"],Fn={key:0,class:"mb-0"},qn={key:1,class:"parameters"},Hn={key:0},Kn=["placeholder"],Gn=["onUpdate:modelValue"],Jn={id:"flow-fields"},Yn=["value"],Zn={class:"actions"},Xn={role:"status"},Qn=["disabled"],eo=["disabled"],to={__name:"ScreenFlow",props:{screens:Array,saving:Boolean,save:Function},emits:["edit"],setup(a,{emit:s}){const t=a,r=s,d=(U,T)=>me.value==="ko"?U:T,n=W(""),u=W(""),f=W(""),y=W({}),m=W(""),l=W(!1),o=W(""),v=q(()=>t.screens.find(U=>U.id===n.value)),g=q(()=>lt(v.value)),h=q(()=>g.value.find(U=>U.id===u.value)),k=q(()=>!h.value||h.value.kind==="button"),P=q(()=>t.screens.filter(U=>U!==v.value)),w=q(()=>P.value.find(U=>U.id===f.value)),M=q(()=>w.value?Ye(w.value):[]),S=q(()=>v.value?Ye(v.value).map(U=>U.name):[]),C=q(()=>M.value.some(U=>(U.required||!!y.value[U.name])&&(k.value&&!S.value.includes(y.value[U.name])||!Oe(y.value[U.name])))),N=q(()=>Ut(t.screens));function j(U,T){var I;n.value=U,H(T??((I=g.value.find(L=>L.kind!=="button"))==null?void 0:I.id)??"")}function H(U){var I;u.value=U;const T=(I=h.value)==null?void 0:I.onRowClick;R((T==null?void 0:T.target)||"")}function R(U){var I;f.value=U,m.value="";const T=(I=h.value)==null?void 0:I.onRowClick;y.value=Object.fromEntries(M.value.map(L=>{var x,$;return[L.name,(T==null?void 0:T.target)===U&&(($=(x=T.params)==null?void 0:x[L.name])!=null&&$.startsWith("row."))?T.params[L.name].slice(4):!L.required&&k.value&&!S.value.includes(L.name)?"":L.name]}))}ke(()=>t.screens,U=>{var T;(!v.value||u.value&&!h.value)&&j(((T=U[0])==null?void 0:T.id)||""),w.value||(f.value="")},{immediate:!0});async function F(U=!1){try{const T=Sn(t.screens,n.value,u.value,U?"":f.value,y.value,m.value),I=u.value||T.find(L=>L.id===n.value).rows.at(-1).widgets[0].id;await t.save(T),H(I),o.value=U?d("연결을 해제했습니다.","Link removed."):d("저장했습니다. 미리보기에서 확인하세요.","Saved. Try the preview.")}catch(T){o.value=T.message}}return(U,T)=>{var I,L;return c(),p("section",An,[e("div",Pn,[e("strong",null,[T[8]||(T[8]=e("i",{class:"bi bi-diagram-3"},null,-1)),E(" "+i(d("화면 연결","Screen links"))+" · "+i(N.value.length),1)]),a.screens.length>1?(c(),p("button",{key:0,type:"button",class:"btn btn-sm btn-outline-primary","aria-expanded":l.value,onClick:T[0]||(T[0]=x=>{l.value=!l.value,o.value=""})},i(l.value?d("접기","Collapse"):d("연결 편집","Edit links")),9,Tn)):(c(),p("small",En,i(d("화면을 하나 더 만들면 서로 연결할 수 있습니다.","Add a second screen to connect them.")),1))]),(c(!0),p(O,null,X(N.value,x=>(c(),p("div",{key:x.screen.id+x.widget.id,class:"link-row"},[e("button",{type:"button",onClick:$=>r("edit",x.screen)},i(x.screen.title),9,Nn),e("span",null,i(x.widget.title||x.widget.kind),1),T[9]||(T[9]=E(" → ",-1)),x.target?(c(),p("button",{key:0,type:"button",onClick:$=>r("edit",x.target)},i(x.target.title),9,Rn)):D("",!0),x.issues.length?(c(),p("small",Ln,i(x.issues[0].message),1)):D("",!0),e("button",{type:"button",class:"ms-auto",onClick:$=>{l.value=!0,j(x.screen.id,x.widget.id),o.value=""}},i(d("수정","Edit")),9,jn)]))),128)),l.value&&a.screens.length>1?(c(),p("div",{key:0,class:"link-editor",onInput:T[7]||(T[7]=x=>o.value="")},[e("div",In,[e("label",null,[E(i(d("출발 화면","From"))+" ",1),e("select",{class:"form-select form-select-sm",value:n.value,onChange:T[1]||(T[1]=x=>j(x.target.value))},[(c(!0),p(O,null,X(a.screens,x=>(c(),p("option",{value:x.id,key:x.id},i(x.title)+" · "+i(x.path),9,Mn))),128))],40,Vn)]),e("label",null,[E(i(d("누를 항목","Trigger"))+" ",1),e("select",{class:"form-select form-select-sm",value:u.value,onChange:T[2]||(T[2]=x=>H(x.target.value))},[e("option",Un,i(d("＋ 이동 버튼 추가","＋ New navigation button")),1),(c(!0),p(O,null,X(g.value,(x,$)=>(c(),p("option",{key:x.id,value:x.id},i($+1)+". "+i(x.title||x.kind)+" · "+i(x.kind==="button"?d("버튼","Button"):d("행 선택","Row click")),9,On))),128))],40,Dn)]),e("label",null,[E(i(d("도착 화면","To"))+" ",1),e("select",{class:"form-select form-select-sm",value:f.value,onChange:T[3]||(T[3]=x=>R(x.target.value))},[e("option",zn,i(d("화면 선택","Choose destination")),1),(c(!0),p(O,null,X(P.value,x=>(c(),p("option",{key:x.id,value:x.id},i(x.title)+" · "+i(x.path),9,Bn))),128))],40,Wn)])]),k.value&&C.value?(c(),p("p",Fn,i(d("행의 값이 필요한 화면입니다. 목록에서 행 선택을 사용하세요.","Select a list row to pass its value.")),1)):w.value?(c(),p("div",qn,[u.value?D("",!0):(c(),p("label",Hn,[E(i(d("버튼 이름","Button label"))+" ",1),ee(e("input",{class:"form-control form-control-sm","onUpdate:modelValue":T[4]||(T[4]=x=>m.value=x),placeholder:w.value.title},null,8,Kn),[[te,m.value]])])),!k.value||S.value.length?(c(),p(O,{key:1},[(c(!0),p(O,null,X(M.value,x=>(c(),p("label",{key:x.name},[E(i(x.name)+i(x.required?" *":"")+" ← row. ",1),ee(e("input",{"onUpdate:modelValue":$=>y.value[x.name]=$,class:"form-control form-control-sm",list:"flow-fields"},null,8,Gn),[[te,y.value[x.name],void 0,{trim:!0}]])]))),128)),e("datalist",Jn,[(c(!0),p(O,null,X(k.value?S.value:b(da)(h.value),x=>(c(),p("option",{key:x,value:x},null,8,Yn))),128))])],64)):D("",!0)])):D("",!0),e("div",Zn,[e("span",Xn,i(o.value),1),(L=(I=h.value)==null?void 0:I.onRowClick)!=null&&L.target?(c(),p("button",{key:0,type:"button",class:"btn btn-sm btn-outline-secondary ms-auto",disabled:a.saving,onClick:T[5]||(T[5]=x=>F(!0))},i(d("연결 해제","Unlink")),9,Qn)):D("",!0),e("button",{type:"button",class:"btn btn-sm btn-primary",disabled:a.saving||!w.value||C.value,onClick:T[6]||(T[6]=x=>F())},i(d("연결 저장","Save link")),9,eo)])],32)):D("",!0)])}}},ao=xe(to,[["__scopeId","data-v-fa6d20c6"]]),so={class:"modal-content"},ro={class:"modal-header"},no={class:"modal-title"},oo={key:0,class:"text-muted fs-6"},io={key:0,class:"modal-body"},lo={class:"text-muted small mb-3"},co={class:"row g-3"},uo=["onClick","onMouseenter"],po={class:"kind-icon"},fo={viewBox:"0 0 80 60",xmlns:"http://www.w3.org/2000/svg"},mo=["x1","x2"],vo=["y1","y2"],bo={class:"kind-body"},ho={class:"kind-label"},go={class:"kind-desc"},yo={key:1,class:"modal-body"},wo={class:"mb-3"},ko={class:"form-label"},xo=["placeholder"],$o={class:"form-text"},_o={class:"mb-3"},Co={class:"form-label"},So={class:"form-text"},Ao={key:0,class:"form-text text-primary d-flex align-items-start gap-1 mt-1"},Po=["innerHTML"],To={key:1,class:"alert alert-warning py-2 px-2 small mt-2 mb-0"},Eo=["innerHTML"],No={class:"alert alert-info small mb-0 py-2"},Ro={key:0,class:"text-danger small mt-2"},Lo={class:"modal-footer"},jo={__name:"ScreenCreateModal",emits:["close","created"],setup(a,{emit:s}){const{t}=Ce(),r=s,d=[{kind:"fileTransfer",label:me.value==="ko"?"파일 전송":"File transfer",description:me.value==="ko"?"이미지 미리보기 · 업로드 · 내려받기":"Preview, upload and download images",category:"form",icon:"fileTransfer"},{kind:"list",label:t("screenCreate.k1"),description:t("screenCreate.k2"),category:"data",icon:"list"},{kind:"detail",label:t("screenCreate.k3"),description:t("screenCreate.k4"),category:"data",icon:"detail"},{kind:"form-new",label:t("screenCreate.k5"),description:t("screenCreate.k6"),category:"form",icon:"form-new"},{kind:"form-edit",label:t("screenCreate.k7"),description:t("screenCreate.k8"),category:"form",icon:"form-edit"},{kind:"dashboard",label:t("screenCreate.k9"),description:t("screenCreate.k10"),category:"summary",icon:"dashboard"},{kind:"kanban",label:t("screenCreate.k11"),description:t("screenCreate.k12"),category:"summary",icon:"kanban"},{kind:"calendar",label:t("screenCreate.k13"),description:t("screenCreate.k14"),category:"summary",icon:"calendar"},{kind:"chart",label:t("screenCreate.k15"),description:t("screenCreate.k16"),category:"summary",icon:"chart"},{kind:"report",label:t("screenCreate.k17"),description:t("screenCreate.k18"),category:"summary",icon:"report"},{kind:"empty",label:t("screenCreate.k19"),description:t("screenCreate.k20"),category:"blank",icon:"empty"}],n=W(1),u=W("list"),f=q(()=>d.find(x=>x.kind===u.value)||d[0]),y=W(""),m=W(""),l=W(!1),o=W(null),v=W(null),g={학생:"student",사용자:"user",회원:"member",관리자:"admin",상품:"product",주문:"order",결제:"payment",배송:"shipping",게시판:"board",게시글:"post",댓글:"comment",공지:"notice",공지사항:"notice",문의:"inquiry",알림:"notification",고객:"customer",직원:"employee",부서:"department",팀:"team",회사:"company",교사:"teacher",강사:"instructor",과목:"subject",수업:"lesson",카테고리:"category",태그:"tag",파일:"file",이미지:"image",정산:"settlement",재고:"inventory",매출:"sales",통화:"currency",보고서:"report",리포트:"report",책:"book",도서:"book",간식:"snack",학교:"school",선생님:"teacher",친구:"friend",반:"class",숙제:"homework",점수:"score",시험:"exam",급식:"meal",동아리:"club",환자:"patient",진료:"care",진료과:"department",처방:"prescription",병동:"ward",의사:"doctor",간호사:"nurse",예약:"reservation",목록:"list",리스트:"list",상세:"detail",조회:"view",보기:"view",확인:"view",추가:"add",등록:"register",생성:"create",신규:"new",수정:"edit",편집:"edit",변경:"change",삭제:"delete",제거:"remove",검색:"search",필터:"filter",정렬:"sort",가져오기:"import",내보내기:"export",업로드:"upload",다운로드:"download",로그인:"login",로그아웃:"logout",가입:"signup",회원가입:"signup",인증:"auth",권한:"permission",대시보드:"dashboard",홈:"home",메뉴:"menu",네비:"nav",설정:"settings",환경설정:"settings",프로필:"profile",계정:"account",비밀번호:"password",통계:"stats",차트:"chart",그래프:"graph",분석:"analytics",리뷰:"review",평가:"rating",캘린더:"calendar",일정:"schedule",관리:"manage",페이지:"page",화면:"screen",탭:"tab",및:"and",또는:"or",모든:"all",전체:"all",나의:"my",내:"my"},h=["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"],k=["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","yi","i"],P=["","g","kk","gs","n","nj","nh","d","l","lg","lm","lb","ls","lt","lp","lh","m","b","bs","s","ss","ng","j","ch","k","t","p","h"];function w(x){const $=x.charCodeAt(0);if($<44032||$>55203)return null;const A=$-44032,_=Math.floor(A/588),K=Math.floor(A%588/28),G=A%28;return h[_]+k[K]+P[G]}function M(x){const $=x.charCodeAt(0);return $>=44032&&$<=55203}function S(x){return x?g[x]?g[x]:[...x].some(M)?[...x].map(A=>M(A)?w(A):A).join("-"):x:""}function C(x){const $=String(x||"").trim();return $?$.split(/\s+/).map(S).join("-").toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-+|-+$/g,"").slice(0,60):""}const N=new Set(["detail","form-edit"]),j=q(()=>N.has(u.value)),H=q(()=>/:[A-Za-z_]\w*/.test(m.value||""));function R(x,$){const A=C(x);return A?N.has($)?`/${A}/:id`:`/${A}`:""}function F(){l.value||(m.value=R(y.value,u.value))}function U(){l.value=!0}function T(x){u.value=x,l.value||(m.value=R(y.value,x)),n.value=2,ft(()=>{var $;return($=v.value)==null?void 0:$.focus()})}function I(){n.value=1,o.value=null}function L(){const x=y.value.trim();if(!x){o.value=t("designer.titleRequired");return}let $=m.value.trim()||"/untitled";$.startsWith("/")||($="/"+$);const A=ca(u.value,{title:x,path:$});r("created",A),r("close")}return $t(async()=>{var x;await ft(),(x=v.value)==null||x.focus()}),(x,$)=>(c(),p("div",{class:"modal-backdrop-custom",onMousedown:$[4]||($[4]=Fe(()=>{},["self","prevent"])),tabindex:"-1"},[e("div",{class:"modal-dialog modal-dialog-centered",style:Z({maxWidth:n.value===1?"900px":"560px"})},[e("div",so,[e("div",ro,[e("h5",no,[$[5]||($[5]=e("i",{class:"bi bi-plus-square me-2"},null,-1)),E(" "+i(b(t)("screenCreate.title"))+" ",1),n.value===2?(c(),p("span",oo,"— "+i(f.value.label),1)):D("",!0)]),e("button",{type:"button",class:"btn-close",onClick:$[0]||($[0]=A=>r("close"))})]),n.value===1?(c(),p("div",io,[e("p",lo,i(b(t)("screenCreate.pickKind")),1),e("div",co,[(c(),p(O,null,X(d,A=>e("div",{key:A.kind,class:"col-md-4 col-sm-6"},[e("button",{class:ne(["kind-card",{selected:u.value===A.kind}]),onClick:_=>T(A.kind),onMouseenter:_=>u.value=A.kind},[e("div",po,[(c(),p("svg",fo,[$[23]||($[23]=e("rect",{width:"80",height:"60",fill:"#f8fafc",rx:"3"},null,-1)),A.icon==="list"?(c(),p(O,{key:0},[$[6]||($[6]=ce('<rect x="6" y="8" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="6" y="20" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="6" y="32" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="6" y="44" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="10" y="12" width="16" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="10" y="24" width="24" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="10" y="36" width="20" height="2" fill="#94a3b8" data-v-fa07042a></rect>',7))],64)):A.icon==="detail"?(c(),p(O,{key:1},[$[7]||($[7]=ce('<rect x="6" y="6" width="68" height="48" rx="3" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="12" y="14" width="16" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="32" y="14" width="36" height="3" fill="#0f172a" data-v-fa07042a></rect><rect x="12" y="22" width="12" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="32" y="22" width="30" height="3" fill="#0f172a" data-v-fa07042a></rect><rect x="12" y="30" width="14" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="32" y="30" width="26" height="3" fill="#0f172a" data-v-fa07042a></rect><rect x="12" y="38" width="18" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="32" y="38" width="32" height="3" fill="#0f172a" data-v-fa07042a></rect>',9))],64)):A.icon==="form-new"?(c(),p(O,{key:2},[$[8]||($[8]=ce('<rect x="10" y="8" width="60" height="8" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="10" y="20" width="60" height="8" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="10" y="32" width="60" height="8" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="46" y="46" width="24" height="9" rx="2" fill="#198754" data-v-fa07042a></rect><rect x="52" y="49" width="12" height="3" fill="#fff" data-v-fa07042a></rect>',5))],64)):A.icon==="form-edit"?(c(),p(O,{key:3},[$[9]||($[9]=ce('<rect x="10" y="8" width="60" height="8" rx="2" fill="#eff6ff" stroke="#bfdbfe" data-v-fa07042a></rect><rect x="14" y="11" width="20" height="2" fill="#0f172a" data-v-fa07042a></rect><rect x="10" y="20" width="60" height="8" rx="2" fill="#eff6ff" stroke="#bfdbfe" data-v-fa07042a></rect><rect x="14" y="23" width="30" height="2" fill="#0f172a" data-v-fa07042a></rect><rect x="10" y="32" width="60" height="8" rx="2" fill="#eff6ff" stroke="#bfdbfe" data-v-fa07042a></rect><rect x="14" y="35" width="24" height="2" fill="#0f172a" data-v-fa07042a></rect><rect x="46" y="46" width="24" height="9" rx="2" fill="#0d6efd" data-v-fa07042a></rect><rect x="53" y="49" width="10" height="3" fill="#fff" data-v-fa07042a></rect>',8))],64)):A.icon==="dashboard"?(c(),p(O,{key:4},[$[10]||($[10]=ce('<rect x="4" y="6" width="17" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="23" y="6" width="17" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="42" y="6" width="17" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="61" y="6" width="15" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="8" y="14" width="8" height="6" fill="#0d6efd" data-v-fa07042a></rect><rect x="27" y="14" width="8" height="6" fill="#198754" data-v-fa07042a></rect><rect x="46" y="14" width="8" height="6" fill="#ffc107" data-v-fa07042a></rect><rect x="65" y="14" width="7" height="6" fill="#dc3545" data-v-fa07042a></rect><rect x="4" y="30" width="72" height="24" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><polyline points="10,50 20,42 30,46 40,36 50,40 60,32 70,38" stroke="#0d6efd" stroke-width="1.5" fill="none" data-v-fa07042a></polyline>',10))],64)):A.icon==="kanban"?(c(),p(O,{key:5},[$[11]||($[11]=ce('<rect x="4" y="6" width="22" height="48" rx="2" fill="#f1f5f9" data-v-fa07042a></rect><rect x="29" y="6" width="22" height="48" rx="2" fill="#f1f5f9" data-v-fa07042a></rect><rect x="54" y="6" width="22" height="48" rx="2" fill="#f1f5f9" data-v-fa07042a></rect><rect x="7" y="12" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="7" y="22" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="32" y="12" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="32" y="22" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="32" y="32" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="57" y="12" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect>',9))],64)):A.icon==="fileTransfer"?(c(),p(O,{key:6},[$[12]||($[12]=ce('<rect x="9" y="6" width="42" height="48" rx="5" fill="#e4edff" stroke="#5277ce" data-v-fa07042a></rect><path d="M18 38l9-11 9 10 6-7 7 10H18Z" fill="#81a4ee" data-v-fa07042a></path><circle cx="22" cy="19" r="4" fill="#5277ce" data-v-fa07042a></circle><circle cx="54" cy="38" r="17" fill="#2859bb" data-v-fa07042a></circle><path d="M54 47V30m-7 7 7-7 7 7" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" data-v-fa07042a></path>',5))],64)):A.icon==="calendar"?(c(),p(O,{key:7},[$[13]||($[13]=e("rect",{x:"4",y:"6",width:"72",height:"48",rx:"3",fill:"#fff",stroke:"#cbd5e1"},null,-1)),$[14]||($[14]=e("rect",{x:"4",y:"6",width:"72",height:"10",fill:"#f1f5f9"},null,-1)),(c(),p(O,null,X(6,_=>e("line",{key:"vl"+_,x1:4+_*12,y1:"6",x2:4+_*12,y2:"54",stroke:"#e2e8f0","stroke-width":"0.5"},null,8,mo)),64)),(c(),p(O,null,X(3,_=>e("line",{key:"hl"+_,x1:"4",y1:16+_*10,x2:"76",y2:16+_*10,stroke:"#e2e8f0","stroke-width":"0.5"},null,8,vo)),64)),$[15]||($[15]=e("circle",{cx:"28",cy:"30",r:"2",fill:"#0d6efd"},null,-1)),$[16]||($[16]=e("circle",{cx:"52",cy:"40",r:"2",fill:"#198754"},null,-1)),$[17]||($[17]=e("circle",{cx:"16",cy:"50",r:"2",fill:"#ffc107"},null,-1))],64)):A.icon==="chart"?(c(),p(O,{key:8},[$[18]||($[18]=ce('<rect x="4" y="6" width="72" height="48" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><line x1="10" y1="46" x2="70" y2="46" stroke="#94a3b8" data-v-fa07042a></line><line x1="10" y1="12" x2="10" y2="46" stroke="#94a3b8" data-v-fa07042a></line><rect x="14" y="30" width="8" height="16" fill="#0d6efd" data-v-fa07042a></rect><rect x="26" y="20" width="8" height="26" fill="#198754" data-v-fa07042a></rect><rect x="38" y="26" width="8" height="20" fill="#ffc107" data-v-fa07042a></rect><rect x="50" y="14" width="8" height="32" fill="#dc3545" data-v-fa07042a></rect><rect x="62" y="22" width="8" height="24" fill="#6610f2" data-v-fa07042a></rect>',8))],64)):A.icon==="report"?(c(),p(O,{key:9},[$[19]||($[19]=ce('<rect x="4" y="6" width="72" height="48" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="10" y="10" width="40" height="4" fill="#0f172a" data-v-fa07042a></rect><rect x="10" y="17" width="24" height="2" fill="#94a3b8" data-v-fa07042a></rect><line x1="10" y1="23" x2="70" y2="23" stroke="#e2e8f0" data-v-fa07042a></line><rect x="10" y="26" width="60" height="4" fill="#f1f5f9" data-v-fa07042a></rect><rect x="10" y="32" width="60" height="3" rx="0.5" fill="#e2e8f0" data-v-fa07042a></rect><rect x="10" y="37" width="60" height="3" rx="0.5" fill="#f1f5f9" data-v-fa07042a></rect><rect x="10" y="42" width="60" height="3" rx="0.5" fill="#e2e8f0" data-v-fa07042a></rect><rect x="10" y="47" width="60" height="3" rx="0.5" fill="#f1f5f9" data-v-fa07042a></rect>',9))],64)):A.icon==="empty"?(c(),p(O,{key:10},[$[20]||($[20]=e("rect",{x:"8",y:"10",width:"64",height:"40",rx:"3",fill:"none",stroke:"#cbd5e1","stroke-width":"1.5","stroke-dasharray":"3 2"},null,-1)),$[21]||($[21]=e("circle",{cx:"40",cy:"30",r:"4",fill:"#cbd5e1"},null,-1)),$[22]||($[22]=e("rect",{x:"36",y:"28",width:"8",height:"4",fill:"#cbd5e1"},null,-1))],64)):D("",!0)]))]),e("div",bo,[e("div",ho,i(A.label),1),e("div",go,i(A.description),1)])],42,uo)])),64))])])):(c(),p("div",yo,[e("div",wo,[e("label",ko,[E(i(b(t)("screenCreate.screenTitle"))+" ",1),$[24]||($[24]=e("span",{class:"text-danger"},"*",-1))]),ee(e("input",{ref_key:"nameInput",ref:v,"onUpdate:modelValue":$[1]||($[1]=A=>y.value=A),onInput:F,type:"text",class:"form-control",placeholder:b(t)("screenCreate.titlePlaceholder"),maxlength:"100",onKeyup:Je(L,["enter"])},null,40,xo),[[te,y.value]]),e("div",$o,i(b(t)("screenCreate.titleHint")),1)]),e("div",_o,[e("label",Co,i(b(t)("screenCreate.pathLabel")),1),ee(e("input",{"onUpdate:modelValue":$[2]||($[2]=A=>m.value=A),onInput:U,type:"text",class:"form-control",placeholder:"/dashboard",maxlength:"100"},null,544),[[te,m.value]]),e("div",So,i(b(t)("screenCreate.pathHint")),1),j.value?(c(),p("div",Ao,[$[25]||($[25]=e("i",{class:"bi bi-info-circle mt-1"},null,-1)),e("span",{innerHTML:b(t)("screenCreate.idParamHint")},null,8,Po)])):D("",!0),j.value&&!H.value?(c(),p("div",To,[$[26]||($[26]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),e("span",{innerHTML:b(t)("screenCreate.noIdWarn")},null,8,Eo)])):D("",!0)]),e("div",No,[$[27]||($[27]=e("i",{class:"bi bi-info-circle me-1"},null,-1)),E(" "+i(b(t)("screenCreate.createdAs",{label:f.value.label}))+" "+i(b(t)("designer.wizardHint")),1)]),o.value?(c(),p("div",Ro,[$[28]||($[28]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(o.value),1)])):D("",!0)])),e("div",Lo,[n.value===2?(c(),p("button",{key:0,class:"btn btn-link me-auto",onClick:I},[$[29]||($[29]=e("i",{class:"bi bi-arrow-left me-1"},null,-1)),E(i(b(t)("screenCreate.pickAgain")),1)])):D("",!0),e("button",{class:"btn btn-secondary",onClick:$[3]||($[3]=A=>r("close"))},i(b(t)("common.cancel")),1),n.value===2?(c(),p("button",{key:1,class:"btn btn-primary",onClick:L},[$[30]||($[30]=e("i",{class:"bi bi-check2 me-1"},null,-1)),E(i(b(t)("screenCreate.create")),1)])):D("",!0)])])],4)],32))}},Io=xe(jo,[["__scopeId","data-v-fa07042a"]]),Vo={class:"wizard-modal"},Mo={class:"wizard-header"},Do={class:"mb-0"},Uo={class:"wizard-steps"},Oo={class:"step-num"},Wo={class:"step-label"},zo={class:"wizard-body"},Bo={key:0,class:"step-pane"},Fo={class:"step-title"},qo={class:"input-group input-group-sm mb-2"},Ho=["placeholder"],Ko={key:0,class:"alert alert-danger small"},Go={key:1,class:"text-center py-4 text-secondary small"},Jo={key:2,class:"ctrl-list"},Yo={key:0,class:"empty-state"},Zo={class:"fw-semibold mb-1"},Xo={class:"text-secondary small mb-3"},Qo={class:"text-secondary small mt-3"},ei=["checked","onChange"],ti={class:"flex-grow-1"},ai={class:"fw-semibold"},si={class:"text-secondary small"},ri={key:0,class:"text-secondary small text-center py-3"},ni={key:1,class:"step-pane"},oi={class:"step-title"},ii={class:"small text-secondary mb-2"},li={key:0,class:"text-secondary small text-center py-3"},di=["checked","onChange"],ci={class:"route-path"},ui={class:"text-secondary small ms-auto"},pi={key:1,class:"alert alert-warning small mt-3"},fi={key:2,class:"step-pane"},mi={class:"step-title"},vi={class:"route-summary mb-3"},bi={class:"ms-2"},hi={key:0,class:"text-center py-3 text-secondary small"},gi={key:1},yi={key:0,class:"text-secondary small mb-3"},wi={class:"form-label small mb-1"},ki={key:0,class:"text-danger"},xi={class:"text-secondary ms-1"},$i=["onUpdate:modelValue","placeholder"],_i=["onUpdate:modelValue","placeholder"],Ci={key:2,class:"form-text"},Si={key:1,class:"deps-summary"},Ai={class:"section-label mt-3"},Pi={class:"small text-secondary"},Ti={key:0,class:"ms-2"},Ei={key:3,class:"step-pane"},Ni={class:"step-title"},Ri={class:"route-summary mb-3"},Li={class:"ms-2"},ji={key:0,class:"text-center py-4"},Ii=["disabled"],Vi={key:0,class:"spinner-border spinner-border-sm me-1"},Mi={key:1,class:"bi bi-play-fill me-1"},Di={class:"small text-secondary mt-2"},Ui={key:1},Oi={key:0,class:"alert alert-danger small"},Wi={class:"fw-semibold"},zi={class:"mt-1"},Bi={key:1},Fi={class:"alert alert-success small py-2"},qi={key:0},Hi={key:0,class:"mb-3"},Ki={class:"section-label"},Gi={class:"output-fields"},Ji={class:"text-secondary"},Yi={key:0,class:"text-secondary ms-1"},Zi={class:"mb-3"},Xi={class:"small text-secondary",style:{cursor:"pointer"}},Qi={class:"sample-json"},el={class:"wizard-footer"},tl=["disabled"],al=["disabled"],sl={key:0,class:"spinner-border spinner-border-sm me-1"},rl={__name:"ScreenWizardModal",props:{show:{type:Boolean,default:!1}},emits:["close","create"],setup(a,{emit:s}){const{t}=Ce(),r=a,d=s,n=W(1),u=W([]),f=W(!1),y=W(null),m=W(""),l=W(null),o=W(null),v=W(!1),g=W(null),h=W({});function k(){const A=new Date,_=(ie,J=2)=>String(ie).padStart(J,"0"),K=`${A.getFullYear()}${_(A.getMonth()+1)}${_(A.getDate())}-${_(A.getHours())}${_(A.getMinutes())}${_(A.getSeconds())}`,G=Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`req-${K}-${G}`}const P=W(!1),w=W(null),M=W(!1),S=q(()=>{const A=m.value.trim().toLowerCase();return A?u.value.filter(_=>[_.name,_.base_path,_.basePath,_.description].filter(Boolean).join(" ").toLowerCase().includes(A)):u.value}),C=q(()=>o.value?["POST","PUT","PATCH","DELETE"].includes((o.value.method||"GET").toUpperCase()):!1),N=q(()=>n.value===1?!!l.value:n.value===2?!!o.value:n.value===3?!!g.value:n.value===4?!!w.value&&w.value.ok:!1);function j(A){const _=(A||"GET").toUpperCase();return{GET:"bg-success",POST:"bg-warning text-dark",PUT:"bg-info text-dark",PATCH:"bg-info text-dark",DELETE:"bg-danger"}[_]||"bg-secondary"}function H(A){const _=A.type||"string",K=A.source||"";return K==="path"?t("designer.valueIn").replace("{type}",_):K==="query"?t("designer.valueQuery").replace("{type}",_):t("designer.valuePlain").replace("{type}",_)}function R(){n.value=1,l.value=null,o.value=null,g.value=null,h.value={},w.value=null,M.value=!1}function F(){R(),d("close")}async function U(){var A,_,K;f.value=!0,y.value=null;try{const G=await Ve.get("/api/admin/controllers/paged",{params:{page:1,perPage:200}});u.value=((A=G.data)==null?void 0:A.data)||[]}catch(G){y.value=((K=(_=G.response)==null?void 0:_.data)==null?void 0:K.message)||G.message}finally{f.value=!1}}async function T(A){var _,K,G,ie;w.value=null,g.value=null,l.value=A,o.value=null;try{const J=await Ve.get(`/api/admin/controllers/${encodeURIComponent(A.id)}`);if(((_=l.value)==null?void 0:_.id)!==A.id)return;const oe=((K=J.data)==null?void 0:K.data)||{};Array.isArray(oe.routes)&&(oe.routes=oe.routes.map(re=>({...re,handler:re.handler||re.handlerName||null}))),l.value={...A,...oe}}catch(J){y.value=`${t("designer.ctrlDetailFailed")}: ${((ie=(G=J.response)==null?void 0:G.data)==null?void 0:ie.message)||J.message}`}}function I(A){w.value=null,g.value=null,o.value=A}async function L(){var _,K,G,ie;if(!l.value||!o.value)return;const A=o.value;v.value=!0,g.value=null;try{const oe=(_=(await Ve.get("/api/admin/screen-wizard/analyze",{params:{controllerId:l.value.name||l.value.id,handler:o.value.handler}})).data)==null?void 0:_.data;if(!oe||A!==o.value)return;if(oe.inputs||(oe.inputs=[]),C.value&&oe.fullPath)try{const ve=await Ve.get("/api/admin/routes/parameters",{params:{method:oe.method,fullPath:oe.fullPath},timeout:6e3});if(A!==o.value)return;const ae=(((G=(K=ve.data)==null?void 0:K.data)==null?void 0:G.parameters)||[]).filter(de=>de.in==="body");oe.inputs=At(oe.inputs,ae,oe.fullPath)}catch{}g.value=oe;const re={};for(const ve of((ie=g.value)==null?void 0:ie.inputs)||[])ve.default!=null&&(re[ve.name]=ve.default);re.requestCode=k(),g.value&&!g.value.inputs.some(ve=>ve.name==="requestCode")&&g.value.inputs.unshift({name:"requestCode",type:"string",source:"auto",required:!1,default:re.requestCode,desc:t("screenWizard.k10")}),h.value=re}catch(J){Ee(t("designer.analyzeFailed"),J)}finally{v.value=!1}}async function x(){var A,_,K,G;if(!(C.value&&!await Ge({title:t("designer.runRouteTitle").replace("{m}",o.value.method),message:t("designer.runRouteMsg").replace(/\{m\}/g,o.value.method),detail:t("designer.runRouteDetail"),confirmText:t("screenWizard.k11"),variant:"danger",icon:"bi-exclamation-triangle"}))){P.value=!0,w.value=null;try{const ie={};for(const oe of((A=g.value)==null?void 0:A.inputs)||[]){let re=h.value[oe.name];re===""||re==null||(oe.type==="number"&&(re=Number(re)),oe.type==="boolean"&&(re=re===!0||re==="true"),ie[oe.name]=re)}const J=await Ve.post("/api/admin/screen-wizard/probe",{controllerId:l.value.name||l.value.id,handler:o.value.handler,params:ie});w.value=((_=J.data)==null?void 0:_.data)||null}catch(ie){w.value={ok:!1,error:((G=(K=ie.response)==null?void 0:K.data)==null?void 0:G.message)||ie.message,outputFields:[]}}finally{P.value=!1}}}function $(A=!1){const _=g.value,K=w.value;if(!_)return;const G=(_.method||"GET").toUpperCase(),ie=G==="POST"||G==="PUT"||G==="PATCH"||G==="DELETE";if(!(K!=null&&K.ok)&&!(A===!0&&ie))return;let J=_.suggestedWidget||"text";(K==null?void 0:K.shape)==="pagedRows"||(K==null?void 0:K.shape)==="rowsArray"?J="list":(K==null?void 0:K.shape)==="object"&&(J="detail");const oe=_.handler.replace(/([A-Z])/g," $1").replace(/^./,Q=>Q.toUpperCase()).trim(),re=`${_.controllerName.replace(/Controller$/i,"")} ${oe}`.trim(),ve=`/${_.handler.toLowerCase()}`.replace(/[^a-z0-9\-/]/g,"-"),ae=(K==null?void 0:K.listPath)||null,de=(_.inputs||[]).filter(Q=>Q.name!=="requestCode"),z=de.filter(Q=>Q.source==="path"),he=de.filter(Q=>Q.source!=="path"),ge=l.value.name||l.value.id,je=St({title:re,path:ve}),Me=(_.fullPath||"").replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,"{$1}");if(ie){const Q=De({kind:"formDialog"});Q.title=re,Q.source={type:"endpoint",method:G,path:Me,controllerId:ge,handlerName:_.handler};const $e=G==="DELETE"?"danger":G==="POST"?"success":"primary",ye=t(G==="POST"?"designer.actCreate":G==="DELETE"?"designer.actDelete":"designer.actUpdate");Q.config={buttonLabel:ye,buttonVariant:$e,dialogTitle:`${re} — ${ye}`,fields:de.map(Se=>({name:Se.name,label:Se.name,type:Se.type||"string",required:!!Se.required,default:Se.default!=null?Se.default:"",placeholder:H(Se)})),confirmBeforeSubmit:G==="DELETE",refreshTargetWidgetId:null},je.rows=[Ue({widths:[12],widgets:[Q]})]}else if(z.length>0||he.length>0&&J==="detail"){const Q=De({kind:J});Q.title=re+" 결과",Q.source={type:"endpoint",method:G,path:Me,resultKey:ae,controllerId:ge,handlerName:_.handler},J==="list"?Q.config={maxRows:20}:J==="stat"&&(Q.config={format:"number",color:"primary"});const $e=De({kind:"queryForm"});$e.title=re+" 조회",$e.source={type:"endpoint",method:G,path:Me,resultKey:ae,controllerId:ge,handlerName:_.handler},$e.config={endpointHint:`${G} ${Me}`,fields:de.map(ye=>({name:ye.name,label:ye.name,type:ye.type||"string",required:!!ye.required,default:ye.default!=null?ye.default:"",placeholder:H(ye)})),submitLabel:"조회",targetWidgetId:Q.id},je.rows=[Ue({widths:[12],widgets:[$e]}),Ue({widths:[12],widgets:[Q]})]}else{const Q=De({kind:J});Q.title=re,Q.source={type:"endpoint",method:G,path:_.fullPath,resultKey:ae,controllerId:ge,handlerName:_.handler},J==="list"?Q.config={maxRows:20}:J==="stat"&&(Q.config={format:"number",color:"primary"}),je.rows=[Ue({widths:[12],widgets:[Q]})]}d("create",je),F()}return ke(()=>r.show,A=>{A&&(R(),u.value.length||U())}),(A,_)=>{var G,ie,J,oe,re,ve,ae,de;const K=Xt("router-link");return a.show?(c(),p("div",{key:0,class:"wizard-backdrop",onMousedown:_[7]||(_[7]=Fe(()=>{},["self","prevent"]))},[e("div",Vo,[e("div",Mo,[e("h5",Do,[_[8]||(_[8]=e("i",{class:"bi bi-magic me-2"},null,-1)),E(i(b(t)("wizard.title")),1)]),e("button",{class:"btn btn-sm btn-link text-secondary",onClick:F},[..._[9]||(_[9]=[e("i",{class:"bi bi-x-lg"},null,-1)])])]),e("div",Uo,[(c(),p(O,null,X(4,z=>e("div",{key:z,class:ne(["step-item",{active:n.value===z,done:n.value>z}])},[e("span",Oo,i(z),1),e("span",Wo,i([b(t)("screenWizard.k2"),b(t)("screenWizard.k5"),b(t)("screenWizard.k6"),b(t)("screenWizard.k7")][z-1]),1)],2)),64))]),e("div",zo,[n.value===1?(c(),p("div",Bo,[e("div",Fo,i(b(t)("wizard.step1")),1),e("div",qo,[_[10]||(_[10]=e("span",{class:"input-group-text"},[e("i",{class:"bi bi-search"})],-1)),ee(e("input",{"onUpdate:modelValue":_[0]||(_[0]=z=>m.value=z),class:"form-control",placeholder:b(t)("wiz2.searchByNameOrPath")},null,8,Ho),[[te,m.value]])]),y.value?(c(),p("div",Ko,i(y.value),1)):D("",!0),f.value?(c(),p("div",Go,[_[11]||(_[11]=e("span",{class:"spinner-border spinner-border-sm me-1"},null,-1)),E(i(b(t)("wizard.loading")),1)])):(c(),p("div",Jo,[u.value.length?(c(),p(O,{key:1},[(c(!0),p(O,null,X(S.value,z=>{var he,ge;return c(),p("label",{key:z.id,class:ne(["ctrl-item",{selected:((he=l.value)==null?void 0:he.id)===z.id}])},[e("input",{type:"radio",checked:((ge=l.value)==null?void 0:ge.id)===z.id,onChange:je=>T(z)},null,40,ei),e("div",ti,[e("div",ai,i(z.name),1),e("div",si,[e("code",null,i(z.base_path||z.basePath||"-"),1)])])],2)}),128)),S.value.length?D("",!0):(c(),p("div",ri,[_[15]||(_[15]=e("i",{class:"bi bi-search me-1"},null,-1)),E('"'+i(m.value)+'" 로 검색한 결과가 없습니다 ',1)]))],64)):(c(),p("div",Yo,[_[14]||(_[14]=e("div",{class:"empty-icon"},[e("i",{class:"bi bi-collection"})],-1)),e("div",Zo,i(b(t)("wizard.noControllers")),1),e("div",Xo,[E(i(b(t)("wizard.intro")),1),_[12]||(_[12]=e("br",null,null,-1)),E(" "+i(b(t)("screenWizard.k1"))+" ",1),e("strong",null,i(b(t)("screenWizard.k2")),1),E(" "+i(b(t)("screenWizard.k3")),1)]),Re(K,{to:{name:"controllers"},class:"btn btn-sm btn-primary",onClick:_[1]||(_[1]=z=>d("close"))},{default:Qt(()=>[_[13]||(_[13]=e("i",{class:"bi bi-arrow-right me-1"},null,-1)),E(i(b(t)("wizard.goControllers")),1)]),_:1}),e("div",Qo,i(b(t)("screenWizard.k4")),1)]))]))])):n.value===2?(c(),p("div",ni,[e("div",oi,i(b(t)("wizard.step2")),1),e("div",ii,[e("strong",null,i((G=l.value)==null?void 0:G.name),1),E(" "+i(b(t)("wiz2.routesOf")),1)]),(J=(ie=l.value)==null?void 0:ie.routes)!=null&&J.length?D("",!0):(c(),p("div",li,i(b(t)("wizard.noRoutesFor")),1)),(c(!0),p(O,null,X(((oe=l.value)==null?void 0:oe.routes)||[],z=>{var he,ge;return c(),p("label",{key:z.handler,class:ne(["route-item",{selected:((he=o.value)==null?void 0:he.handler)===z.handler}])},[e("input",{type:"radio",checked:((ge=o.value)==null?void 0:ge.handler)===z.handler,onChange:je=>I(z)},null,40,di),e("span",{class:ne(["badge route-method-badge",j(z.method)])},i((z.method||"GET").toUpperCase()),3),e("code",ci,i(z.path||"/"),1),e("span",ui,i(z.handler),1)],2)}),128)),o.value&&C.value?(c(),p("div",pi,[_[16]||(_[16]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),e("strong",null,i(o.value.method),1),E(" 라우트를 선택했습니다. 이 타입은 서버 데이터를 변경할 수 있으며, "+i(b(t)("wiz2.next"))+" 단계에서 실제 호출 시 경고 대화상자가 표시됩니다. ",1)])):D("",!0)])):n.value===3?(c(),p("div",fi,[e("div",mi,i(b(t)("wizard.step3")),1),e("div",vi,[e("span",{class:ne(["badge",j(o.value.method)])},i(o.value.method),3),e("code",bi,i(((re=g.value)==null?void 0:re.fullPath)||(((ve=l.value)==null?void 0:ve.base_path)||((ae=l.value)==null?void 0:ae.basePath)||"")+o.value.path),1)]),v.value?(c(),p("div",hi,[_[17]||(_[17]=e("span",{class:"spinner-border spinner-border-sm me-1"},null,-1)),E(i(b(t)("wiz2.analyzing")),1)])):g.value?(c(),p("div",gi,[g.value.inputs.length?D("",!0):(c(),p("div",yi,i(b(t)("wizard.noInputParams")),1)),(c(!0),p(O,null,X(g.value.inputs,z=>(c(),p("div",{key:z.name,class:"input-field mb-2"},[e("label",wi,[e("strong",null,i(z.name),1),z.required?(c(),p("span",ki,"*")):D("",!0),e("span",xi,"("+i(z.type)+", "+i(z.source)+")",1)]),z.type==="number"?ee((c(),p("input",{key:0,type:"number",class:"form-control form-control-sm","onUpdate:modelValue":he=>h.value[z.name]=he,placeholder:String(z.default??"")},null,8,$i)),[[te,h.value[z.name]]]):ee((c(),p("input",{key:1,type:"text",class:"form-control form-control-sm","onUpdate:modelValue":he=>h.value[z.name]=he,placeholder:z.desc||String(z.default??"")},null,8,_i)),[[te,h.value[z.name]]]),z.desc?(c(),p("div",Ci,i(z.desc),1)):D("",!0)]))),128)),g.value.dependencies?(c(),p("div",Si,[e("div",Ai,i(b(t)("wiz2.reference")),1),e("div",Pi,[_[18]||(_[18]=E(" Services: ",-1)),e("strong",null,i(g.value.dependencies.services.length),1),_[19]||(_[19]=E(" · SQL files: ",-1)),e("strong",null,i(g.value.dependencies.sqls.length),1),g.value.dependencies.services.length?(c(),p("span",Ti," ("+i(g.value.dependencies.services.map(z=>z.name).join(", "))+") ",1)):D("",!0)])])):D("",!0)])):D("",!0)])):n.value===4?(c(),p("div",Ei,[e("div",Ni,i(b(t)("wizard.step4")),1),e("div",Ri,[e("span",{class:ne(["badge",j(o.value.method)])},i(o.value.method),3),e("code",Li,i((de=g.value)==null?void 0:de.fullPath),1)]),w.value?(c(),p("div",Ui,[w.value.ok?(c(),p("div",Bi,[e("div",Fi,[_[23]||(_[23]=e("i",{class:"bi bi-check-circle me-1"},null,-1)),E(" "+i(b(t)("wiz2.responseOk"))+" ",1),e("code",null,i(w.value.shape),1),w.value.listPath?(c(),p("span",qi,[_[22]||(_[22]=E(", listPath: ",-1)),e("code",null,i(w.value.listPath),1)])):D("",!0)]),w.value.outputFields.length?(c(),p("div",Hi,[e("div",Ki,"추출된 Output 필드 ("+i(w.value.outputFields.length)+"개)",1),e("div",Gi,[(c(!0),p(O,null,X(w.value.outputFields,z=>(c(),p("div",{key:z.name,class:"field-tag"},[e("strong",null,i(z.name),1),e("span",Ji,": "+i(z.type),1),z.sample!=null?(c(),p("span",Yi," ≈ "+i(typeof z.sample=="string"&&z.sample.length>24?z.sample.slice(0,24)+"...":z.sample),1)):D("",!0)]))),128))])])):D("",!0),e("details",Zi,[e("summary",Xi,i(b(t)("wiz2.viewRawJson")),1),e("pre",Qi,[e("code",null,i(JSON.stringify(w.value.sample,null,2).slice(0,2e3)),1)])]),e("button",{class:"btn btn-success w-100",onClick:$},[_[24]||(_[24]=e("i",{class:"bi bi-magic me-1"},null,-1)),E(" "+i(b(t)("wiz2.buildFromThis"))+" (widget: ",1),e("strong",null,i(g.value.suggestedWidget),1),_[25]||(_[25]=E(") ",-1))])])):(c(),p("div",Oi,[e("div",Wi,[_[20]||(_[20]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(t)("wiz2.runFailed")),1)]),e("div",zi,i(w.value.error),1),e("button",{class:"btn btn-sm btn-outline-secondary mt-2",onClick:_[2]||(_[2]=z=>w.value=null)},[_[21]||(_[21]=e("i",{class:"bi bi-arrow-counterclockwise me-1"},null,-1)),E(i(b(t)("wiz2.retry")),1)])]))])):(c(),p("div",ji,[e("button",{class:ne(["btn btn-primary",{"btn-warning text-dark":C.value}]),disabled:P.value,onClick:x},[P.value?(c(),p("span",Vi)):(c(),p("i",Mi)),E(" "+i(C.value?"⚠️ "+o.value.method+b(t)("screenWizard.k8"):b(t)("screenWizard.k9")),1)],10,Ii),e("div",Di,i(b(t)("wizard.step4Hint")),1)]))])):D("",!0)]),e("div",el,[n.value>1?(c(),p("button",{key:0,class:"btn btn-outline-secondary btn-sm",onClick:_[3]||(_[3]=z=>n.value=n.value-1)},[_[26]||(_[26]=e("i",{class:"bi bi-arrow-left me-1"},null,-1)),E(i(b(t)("wiz2.prev")),1)])):D("",!0),_[30]||(_[30]=e("span",{class:"ms-auto"},null,-1)),n.value===3&&C.value&&g.value?(c(),p("button",{key:1,type:"button",class:"btn btn-primary btn-sm build-form",onClick:_[4]||(_[4]=z=>$(!0))},i(b(me)==="ko"?"호출 없이 입력 화면 만들기":"Build form without sending"),1)):D("",!0),n.value<4&&n.value!==3?(c(),p("button",{key:2,class:"btn btn-primary btn-sm",disabled:!N.value,onClick:_[5]||(_[5]=z=>n.value=n.value+1)},[E(i(b(t)("wiz2.next"))+" ",1),_[27]||(_[27]=e("i",{class:"bi bi-arrow-right ms-1"},null,-1))],8,tl)):D("",!0),n.value===3&&!g.value?(c(),p("button",{key:3,class:"btn btn-primary btn-sm",disabled:!o.value||v.value,onClick:L},[v.value?(c(),p("span",sl)):D("",!0),E(" "+i(b(t)("wiz2.analyze"))+" ",1),_[28]||(_[28]=e("i",{class:"bi bi-search ms-1"},null,-1))],8,al)):n.value===3&&g.value?(c(),p("button",{key:4,class:ne(["btn btn-sm",C.value?"btn-outline-secondary":"btn-primary"]),onClick:_[6]||(_[6]=z=>n.value=4)},[E(i(C.value?b(me)==="ko"?"호출 시험으로":"Test request":b(t)("wiz2.next"))+" ",1),_[29]||(_[29]=e("i",{class:"bi bi-arrow-right ms-1"},null,-1))],2)):D("",!0)])])],32)):D("",!0)}}},nl=xe(rl,[["__scopeId","data-v-f99ed337"]]),ol={class:"d-flex justify-content-between align-items-center mb-3"},il={class:"mb-1"},ll={class:"badge bg-secondary ms-2"},dl={class:"text-secondary small mb-0"},cl=["disabled"],ul=["disabled"],pl={key:1,class:"card"},fl={class:"card-body text-center py-5 text-secondary"},ml={class:"mb-2"},vl={class:"small"},bl={key:2,class:"card"},hl={class:"table-responsive"},gl={class:"table table-hover mb-0"},yl={class:"table-light"},wl={style:{width:"110px"}},kl={style:{width:"240px"}},xl={class:"text-secondary small"},$l={key:0,class:"d-flex gap-1"},_l=["onKeyup"],Cl=["onClick","title"],Sl=["title"],Al=["onClick"],Pl={class:"small"},Tl={class:"small text-secondary"},El={class:"small text-secondary"},Nl=["onClick","title"],Rl=["disabled","onClick","title"],Ll={class:"btn-group me-1"},jl=["onClick","disabled","title"],Il=["onClick","disabled","title"],Vl=["onClick","title"],Ml=["onClick","disabled","title"],Dl={key:0,class:"spinner-border spinner-border-sm"},Ul={key:1,class:"bi bi-trash"},Ol={__name:"ScreensTab",setup(a){const{t:s,catalogLabel:t}=Ce();_t();const r=Ct(),d=Ke(),{activeId:n,activeProject:u,saving:f}=rt(d),y=W(!1),m=W(!1),l=W(null),o=W(null),v=W(""),g=q(()=>{var I;return((I=u.value)==null?void 0:I.screens)||[]});async function h(I){if(!u.value)return;const L=I.path;let x=2;for(;g.value.some(A=>A.path===I.path);)I.path=L+"-"+x++;const $=[...g.value,I];try{await d.savePatch(n.value,{screens:$})}catch(A){Ee("화면 생성 실패",A)}}async function k(I){if(!u.value)return;const L=I.path;let x=2;for(;g.value.some(A=>A.path===I.path);)I.path=L+"-"+x++;const $=[...g.value,I];try{await d.savePatch(n.value,{screens:$}),r.push({name:"screen-studio",params:{id:n.value,screenId:I.id}})}catch(A){Ee("화면 생성 실패",A)}}const P=(I,L)=>me.value==="ko"?I:L,w=I=>d.savePatch(n.value,{screens:I});async function M(I){await h(Cn(I,g.value,P(" 복사본"," copy")))}async function S(I){if(Ut(g.value).filter($=>{var A;return((A=$.target)==null?void 0:A.id)===I.id}).length){Ee(P("화면 연결 확인","Linked screens"),new Error(P("먼저 연결 편집에서 이 화면으로 오는 연결을 해제하세요.","Unlink references to this screen before deleting it.")));return}if(!await na(I.title,{title:s("screensTab.k21")}))return;l.value=I.id;const x=g.value.filter($=>$.id!==I.id);try{await d.savePatch(n.value,{screens:x})}catch($){Ee("삭제 실패",$)}finally{l.value=null}}function C(I){o.value=I.id,v.value=I.title}function N(){o.value=null,v.value=""}async function j(I){const L=v.value.trim();if(!L){N();return}if(L===I.title){N();return}const x=g.value.map($=>$.id===I.id?{...$,title:L,header:{...$.header||{},title:L}}:$);try{await d.savePatch(n.value,{screens:x})}catch($){Ee("이름 변경 실패",$)}finally{N()}}async function H(I,L){const x=g.value.findIndex(K=>K.id===I.id),$=x+L;if(x<0||$<0||$>=g.value.length)return;const A=[...g.value],[_]=A.splice(x,1);A.splice($,0,_);try{await d.savePatch(n.value,{screens:A})}catch(K){Ee("이동 실패",K)}}function R(I){r.push({name:"screen-studio",params:{id:n.value,screenId:I.id}})}function F(I){return I.kind!=="composite"||!Array.isArray(I.rows)?0:I.rows.reduce((L,x)=>{var $;return L+((($=x.widgets)==null?void 0:$.length)||0)},0)}function U(I){return Array.isArray(I==null?void 0:I.rows)?I.rows.length:0}function T(I){var x;const L=((x=I.header)==null?void 0:x.kind)||"page-title";return t("header",ua(L))}return(I,L)=>(c(),p("div",null,[e("div",ol,[e("div",null,[e("h6",il,[L[5]||(L[5]=e("i",{class:"bi bi-collection me-1"},null,-1)),E(i(b(s)("screensTab.k1"))+" ",1),e("span",ll,i(g.value.length),1)]),e("p",dl,i(b(s)("screensTab.k2")),1)]),Re(_n,{screens:g.value,saving:b(f),save:w},null,8,["screens","saving"]),e("button",{class:"btn btn-outline-primary btn-sm me-2",onClick:L[0]||(L[0]=x=>m.value=!0),disabled:b(f)},[L[6]||(L[6]=e("i",{class:"bi bi-magic me-1"},null,-1)),E(i(b(s)("screensTab.k3")),1)],8,cl),e("button",{class:"btn btn-primary btn-sm",onClick:L[1]||(L[1]=x=>y.value=!0),disabled:b(f)},[L[7]||(L[7]=e("i",{class:"bi bi-plus-lg me-1"},null,-1)),E(i(b(s)("screensTab.k4")),1)],8,ul)]),g.value.length?(c(),Le(ao,{key:0,screens:g.value,saving:b(f),save:w,onEdit:R},null,8,["screens","saving"])):D("",!0),g.value.length===0?(c(),p("div",pl,[e("div",fl,[L[8]||(L[8]=e("i",{class:"bi bi-collection fs-1 d-block mb-3 opacity-50"},null,-1)),e("div",ml,i(b(s)("screensTab.k5")),1),e("div",vl,[E(i(b(s)("screensTab.k6"))+" ",1),e("em",null,i(b(s)("screensTab.k7")),1),E(" "+i(b(s)("screensTab.k8")),1)])])])):(c(),p("div",bl,[e("div",hl,[e("table",gl,[e("thead",yl,[e("tr",null,[L[9]||(L[9]=e("th",{style:{width:"40px"}},"#",-1)),e("th",null,i(b(s)("screensTab.k9")),1),e("th",null,i(b(s)("screensTab.k10")),1),e("th",wl,i(b(s)("screensTab.k11")),1),L[10]||(L[10]=e("th",{style:{width:"90px"}},"Row / Widget",-1)),e("th",kl,i(b(s)("screensTab.k12")),1)])]),e("tbody",null,[(c(!0),p(O,null,X(g.value,(x,$)=>(c(),p("tr",{key:x.id},[e("td",xl,i($+1),1),e("td",null,[o.value===x.id?(c(),p("div",$l,[ee(e("input",{"onUpdate:modelValue":L[2]||(L[2]=A=>v.value=A),class:"form-control form-control-sm",onKeyup:[Je(A=>j(x),["enter"]),Je(N,["escape"])],ref_for:!0,ref:"renameInputEl"},null,40,_l),[[te,v.value]]),e("button",{class:"btn btn-sm btn-success",onClick:A=>j(x),title:b(s)("screensTab.k14")},[...L[11]||(L[11]=[e("i",{class:"bi bi-check-lg"},null,-1)])],8,Cl),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:N,title:b(s)("screensTab.k15")},[...L[12]||(L[12]=[e("i",{class:"bi bi-x-lg"},null,-1)])],8,Sl)])):(c(),p("a",{key:1,href:"#",class:"text-decoration-none",onClick:Fe(A=>R(x),["prevent"])},[e("strong",null,i(x.title),1)],8,Al))]),e("td",Pl,[e("code",null,i(x.path),1)]),e("td",Tl,i(T(x)),1),e("td",El,i(U(x))+" / "+i(F(x)),1),e("td",null,[e("button",{class:"btn btn-sm btn-outline-primary me-1",onClick:A=>R(x),title:b(s)("screensTab.k16")},[L[13]||(L[13]=e("i",{class:"bi bi-pencil-square"},null,-1)),E(" "+i(b(s)("screensTab.k13")),1)],8,Nl),e("button",{type:"button",class:"btn btn-sm btn-outline-secondary me-1",disabled:b(f),onClick:A=>M(x),title:P("화면 복제","Duplicate screen")},[L[14]||(L[14]=e("i",{class:"bi bi-copy"},null,-1)),E(" "+i(P("복제","Copy")),1)],8,Rl),e("div",Ll,[e("button",{class:"btn btn-sm btn-outline-secondary",onClick:A=>H(x,-1),disabled:$===0,title:b(s)("screensTab.k17")},[...L[15]||(L[15]=[e("i",{class:"bi bi-arrow-up"},null,-1)])],8,jl),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:A=>H(x,1),disabled:$===g.value.length-1,title:b(s)("screensTab.k18")},[...L[16]||(L[16]=[e("i",{class:"bi bi-arrow-down"},null,-1)])],8,Il)]),e("button",{class:"btn btn-sm btn-outline-secondary me-1",onClick:A=>C(x),title:b(s)("screensTab.k19")},[...L[17]||(L[17]=[e("i",{class:"bi bi-pencil"},null,-1)])],8,Vl),e("button",{class:"btn btn-sm btn-outline-danger",onClick:A=>S(x),disabled:l.value===x.id,title:b(s)("screensTab.k20")},[l.value===x.id?(c(),p("span",Dl)):(c(),p("i",Ul))],8,Ml)])]))),128))])])])])),y.value?(c(),Le(Io,{key:3,onClose:L[3]||(L[3]=x=>y.value=!1),onCreated:h})):D("",!0),Re(nl,{show:m.value,onClose:L[4]||(L[4]=x=>m.value=!1),onCreate:k},null,8,["show"])]))}};function et(a){const s=a==null?void 0:a.onRowClick;return!s||s.action!=="navigate"||!s.target?"":` :row-clickable="true" @row-click="onRowClick_${a.id}"`}function Wl(a,s=[]){const t=[];let r=!1;for(const d of(a==null?void 0:a.rows)||[])for(const n of d.widgets||[]){const u=n==null?void 0:n.onRowClick;if(!u||u.action!=="navigate"||!u.target)continue;r=!0;const f=s.find(l=>l.id===u.target),y=f?be(We(f)):be(u.target),m=Object.entries(u.params||{}).filter(([,l])=>l).map(([l,o])=>/^row\.([\w$]+)$/.test(o)?`${l}: row.${/^row\.([\w$]+)$/.exec(o)[1]}`:`${l}: ${JSON.stringify(o)}`);t.push(""),t.push(`/** 화면 디자이너: '${n.title||n.kind}' 행 클릭 → ${(f==null?void 0:f.title)||u.target} */`),t.push(`function onRowClick_${n.id}(row) {`),t.push(`  router.push({ name: '${y}'${m.length?`, params: { ${m.join(", ")} }`:""} });`),t.push("}")}return{needsRouter:r,lines:t}}function zl(a,{resourceCollector:s=new Map,screens:t=[]}={}){var y;const r=Wt(a,s);r.rowClick=Wl(a,t),r.lifecycle=Fl(r),r.formFields=new Map;for(const m of(a.rows||[]).flatMap(l=>l.widgets||[]))["formDialog","form","queryForm"].includes(m.kind)&&r.formFields.set(m.id,{name:`formFields${r.formFields.size+1}`,fields:((y=m.config)==null?void 0:y.fields)||[]});const d=Hl(r),n=ql(r,d),u=Bl(r,n,d);return{path:`src/views/${We(a)}.vue`,content:pa({imports:u,setup:n,template:d,style:Zl}),source:"screen",specId:a.id,kind:"composite"}}function Be(a){const s=String((a==null?void 0:a.path)||"/").replace(/\/+$/,"")||"/",t=Array.isArray(a==null?void 0:a.params)?a.params:[];if(!t.length)return(a==null?void 0:a.path)||"/";const r=new Set([...String((a==null?void 0:a.path)||"").matchAll(/(?:^|\/):([A-Za-z_][A-Za-z0-9_]*)\??/g)].map(n=>n[1])),d=t.filter(n=>!r.has(n.name)).map(n=>`:${n.name}${n.required===!1?"?":""}`);return d.length?`${s==="/"?"":s}/${d.join("/")}`:(a==null?void 0:a.path)||"/"}function We(a){if(a.generatedViewName)return a.generatedViewName;const s=mt(be(a.title||""));if(s.toLowerCase()!=="screen")return s+"View";const t=mt(be(String(a.path||"").replace(/:/g,"").split("/").filter(Boolean).join("-")));if(t.toLowerCase()!=="screen")return t+"View";const r=String(a.id||"").replace(/[^\w]/g,"").slice(-6)||"Main";return"Screen"+be(r)+"View"}function Ot(a,s){const t=a.flatMap(d=>(d.rows||[]).flatMap(n=>n.widgets||[])).filter(d=>{var n;return((n=d.source)==null?void 0:n.type)==="endpoint"}),r=d=>["GET","HEAD"].includes(String(d.source.method||"GET").toUpperCase())?/[{:]/.test(d.source.path||"")?2:["list","listPaged"].includes(d.kind)?0:1:3;t.sort((d,n)=>r(d)-r(n)),Wt({rows:[{widgets:t}]},s)}function Wt(a,s){var m;const t=new Map,r=new Map,d=[],n=new Set;let u=0;function f(l,o){let v=ot(l);if(!v)return null;if(o){const h=P=>JSON.stringify([P.method.toUpperCase(),P.endpointPath,P.resultKey||null]),k=[...s.entries()].find(([,P])=>h(P)===h(o));if(k)v=k[0];else if(s.has(v)){const P=be(o.method.toLowerCase())+be(o.endpointPath.replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"")),w=v+P;v=w;let M=2;for(;s.has(v);)v=w+M++}}s.has(v)||s.set(v,{key:v,Pascal:be(v),endpointPath:(o==null?void 0:o.endpointPath)||`/api/${v}s`,method:(o==null?void 0:o.method)||"GET",resultKey:(o==null?void 0:o.resultKey)||null,realtime:!!(o!=null&&o.realtime)&&!!(o!=null&&o.streamPath),streamPath:(o==null?void 0:o.streamPath)||null});const g=s.get(v);return o!=null&&o.realtime&&o.streamPath&&(g.realtime=!0,g.streamPath=o.streamPath),t.set(v,g),v}function y(l){const o={primary:"null",rowsExpr:"[]",loading:"false",error:"''"},v=l.source;if(!v||l.kind==="fileTransfer")return o;if(v.type==="endpoint"){const g=ma(v.path||""),h=f(g,{endpointPath:v.path,method:v.method||"GET",resultKey:v.resultKey||null,realtime:v.realtime,streamPath:v.streamPath});if(!h)return o;const k=!!(v.realtime&&v.streamPath);return{storePrefix:h,primary:`${h}CurrentItem`,rowsExpr:`${h}Rows`,loading:`${h}Loading`,error:`${h}Error`,realtime:k,realtimeConnectedExpr:k?`${h}Store.realtimeConnected`:null}}if(v.type==="storeState"){if(!v.resourceKey||!v.stateName)return o;const g=f(v.resourceKey,null);if(!g)return o;const h=`${g}${be(v.stateName)}`;return{storePrefix:g,primary:h,rowsExpr:`${g}Rows`,loading:`${g}Loading`,error:`${g}Error`}}if(v.type==="storeCompute"){if(!v.resourceKey||!v.stateName)return o;const g=f(v.resourceKey,null);if(!g)return o;const h=`${g}${be(v.stateName)}`,k=`c${++u}`;return d.push(`const ${k} = computed(() => ${Yl(h,v)});`),{storePrefix:g,primary:k,rowsExpr:h,loading:`${g}Loading`,error:`${g}Error`}}return v.type==="customVar"&&v.varName?{primary:v.varName,rowsExpr:v.varName,loading:"false",error:"''"}:o}for(const l of a.rows||[])for(const o of l.widgets||[])((m=o.source)==null?void 0:m.type)==="endpoint"&&r.set(o.id,y(o));for(const l of a.rows||[])for(const o of l.widgets||[])r.has(o.id)||r.set(o.id,y(o));return{spec:a,usedResources:t,widgetBindings:r,computedDecls:d,exposed:n}}function Bl(a,s,t){var u;const r=[],d=["ref","computed","watch","onMounted","onBeforeUnmount"].filter(f=>new RegExp(`\\b${f}\\s*\\(`).test(s));d.length&&r.push(`import { ${d.join(", ")} } from 'vue';`),(u=a.rowClick)!=null&&u.needsRouter&&r.push("import { useRouter } from 'vue-router';"),s.includes("storeToRefs(")&&r.push("import { storeToRefs } from 'pinia';");for(const[f,y]of a.usedResources)r.push(`import { use${y.Pascal}Store } from '@/stores/${f}Store';`);const n=["StatWidget","ListWidget","ListPagedWidget","DetailWidget","TextWidget","MarkdownWidget","QueryFormWidget","FormDialogWidget","VisualWidget","FileTransferWidget"];for(const f of n)new RegExp(`<${f}\\s`).test(t)&&r.push(`import ${f} from '@/components/widgets/${f}.vue';`);return r}function Fl(a){var y;const s=(y=a.spec.params)!=null&&y.length?a.spec.params:fa(a.spec.path),t=m=>(a.spec.rows||[]).flatMap(l=>l.widgets||[]).filter(l=>{var o;return((o=a.widgetBindings.get(l.id))==null?void 0:o.storePrefix)===m}),r=m=>s.some(l=>new RegExp(`(\\{${l.name}\\}|/:${l.name}(?![A-Za-z0-9_]))`).test(m.endpointPath||"")),d=[...a.usedResources].filter(([m])=>t(m).some(l=>!["formDialog","form","button"].includes(l.kind))),n=d.filter(([m,l])=>["GET","HEAD"].includes(l.method.toUpperCase())&&t(m).some(o=>o.kind!=="queryForm")&&(!/[{:]/.test(l.endpointPath)||r(l))),u=d.filter(([,m])=>m.realtime&&["GET","HEAD"].includes(m.method.toUpperCase())).map(([m])=>m),f=(a.spec.rows||[]).some(m=>(m.widgets||[]).some(l=>["formDialog","form"].includes(l.kind)));return{screenParams:s,widgetsFor:t,usesParam:r,autoResources:n,realtimeKeys:u,cleanupKeys:d.map(([m])=>m),refreshAfterSave:f&&n.length>0}}function ql(a,s){var k,P,w,M,S,C,N,j,H;const t=[];a.searchable&&t.push(`const screenSearch = ref('');
function filterRows(rows) {
  const term = screenSearch.value.trim().toLocaleLowerCase();
  if (!Array.isArray(rows)) return [];
  return term ? rows.filter(row => JSON.stringify(row)?.toLocaleLowerCase().includes(term)) : rows;
}
`);for(const R of(a.spec.rows||[]).flatMap(F=>F.widgets||[])){if(R.kind!=="button"||((k=R.onRowClick)==null?void 0:k.action)==="navigate")continue;const F=(P=a.widgetBindings.get(R.id))==null?void 0:P.storePrefix;if(!F)continue;const U=String(((w=R.source)==null?void 0:w.method)||"GET").toUpperCase(),T=U==="GET"?`${F}Store.fetchList()`:`${F}Store.submitForm(${JSON.stringify(U)}, {})`;t.push(`async function runButton_${R.id}() {
  ${U==="DELETE"?"if (!window.confirm('삭제할까요?')) return;":""}
  try {
    await ${T};
    if (${F}Store.error) window.alert(${F}Store.error);
  } catch (error) {
    window.alert(error.message);
  }
}`)}(M=a.rowClick)!=null&&M.needsRouter&&t.push("const router = useRouter();","");const r=[...(a.spec.customFns||[]).map(R=>R.body),...(a.spec.customVars||[]).map(R=>R.expression),...a.computedDecls].join(`
`),d=s+`
`+r,n=["rows","currentItem","loading","error","total","page","perPage","totalPages"];a.usedResources.size&&t.push("// 화면에 필요한 상태만 Store에서 꺼낸다. storeToRefs는 반응성을 유지한다.");for(const[R,F]of a.usedResources){t.push(`const ${R}Store = use${F.Pascal}Store();`);const U=n.filter(T=>new RegExp(`\\b${R}${be(T)}\\b`).test(d));if(U.length){t.push("const {");for(const T of U)t.push(`  ${T}: ${R}${be(T)},`);t.push(`} = storeToRefs(${R}Store);`)}t.push("")}for(const{name:R,fields:F}of a.formFields.values()){t.push("// 폼의 필드 이름은 서버가 받는 파라미터 이름과 맞춘다.");const U=JSON.stringify(F,null,2).replace(/</g,"\\u003c");t.push(`const ${R} = ${U};`,"")}if((S=a.spec.customFns)!=null&&S.length){t.push(""),t.push("// 디자이너에서 추가한 사용자 함수");for(const R of a.spec.customFns){const F=(R.params||[]).join(", "),U=(R.body||"return null;").split(`
`).map(T=>"  "+T).join(`
`);t.push(`function ${R.name}(${F}) {`),t.push(U),t.push("}")}}if((C=a.spec.customVars)!=null&&C.length){t.push(""),t.push("// 다른 상태에서 계산한 화면 값");for(const R of a.spec.customVars)t.push(`const ${R.name} = computed(() => (${R.expression||"null"}));`)}if(a.computedDecls.length){t.push(""),t.push("// 위젯에서 사용하는 계산 값");for(const R of a.computedDecls)t.push(R)}const{screenParams:u,widgetsFor:f,usesParam:y,autoResources:m,realtimeKeys:l,cleanupKeys:o,refreshAfterSave:v}=a.lifecycle,g=m.some(([,R])=>y(R));if(u.length&&(g||/\bprops\b/.test(d))){t.push("// router의 props: true 설정으로 경로 파라미터를 전달받는다."),t.push("const props = defineProps({");for(const R of u)t.push(`  ${R.name}: {`),t.push("    type: [String, Number],"),t.push("    default: null,"),t.push("  },");t.push("});","")}const h=[];for(const[R,F]of m)if(u.length&&y(F)){const U=u.map(T=>`${T.name}: props.${T.name}`).join(", ");t.push("// 같은 상세 화면에서 id만 바뀌는 경우에도 다시 조회한다."),t.push("watch("),t.push(`  () => [${u.map(T=>`props.${T.name}`).join(", ")}],`),t.push("  () => {"),t.push(`    ${R}Store.fetchOne({ ${U} });`),t.push("  },"),t.push("  { immediate: true },"),t.push(");","")}else{const U=f(R).every(L=>["detail","queryForm"].includes(L.kind)),T=f(R).find(L=>L.kind==="listPaged"),I=T?`{ perPage: ${Math.max(1,Number((N=T.config)==null?void 0:N.perPage)||10)} }`:"";h.push(`  ${R}Store.${U?"fetchOne":"fetchList"}(${I});`)}for(const R of l)h.push(`  ${R}Store.subscribeRealtime();`);if(h.length&&(t.push("// 화면이 열리면 조회한다. 조회 오류는 Store의 error 상태에 표시된다."),t.push("onMounted(() => {",...h,"});","")),o.length){t.push("// 화면을 떠나면 진행 중인 조회와 실시간 구독을 정리한다."),t.push("onBeforeUnmount(() => {");for(const R of o)t.push(`  ${R}Store.cancelReads();`);for(const R of l)t.push(`  ${R}Store.unsubscribeRealtime();`);t.push("});","")}if(v){if(t.push("// 저장이 성공한 뒤 현재 화면의 데이터를 갱신한다."),t.push("function refreshData() {"),m.length===1)t.push(`  return ${m[0][0]}Store.refresh();`);else{t.push("  return Promise.all([");for(const[R]of m)t.push(`    ${R}Store.refresh(),`);t.push("  ]);")}t.push("}","")}return(H=(j=a.rowClick)==null?void 0:j.lines)!=null&&H.length&&t.push(...a.rowClick.lines),t.join(`
`).replace(/\n{3,}/g,`

`).trim()}function Hl(a){var r,d,n;const{spec:s}=a;a.searchable=(r=s.rows)==null?void 0:r.some(u=>u.widgets.some(f=>f.kind==="search"));const t=[];if(t.push('<div class="container-fluid py-3">'),s.header&&s.header.kind!=="none"){const u=se(s.header.title||s.title||""),f=se(s.header.subtitle||"");t.push('  <div class="mb-3 pb-2 border-bottom">'),t.push(`    <h2 class="h4 mb-1 fw-semibold">${u}</h2>`),f&&t.push(`    <div class="text-muted small">${f}</div>`),t.push("  </div>")}if(!((d=s.rows)!=null&&d.length))return t.push('  <div class="text-muted text-center py-4">(빈 화면)</div>'),t.push("</div>"),t.join(`
`);for(const u of s.rows){const f=u.style||{},y=f.gap!=null&&f.gap!==16,m=y?"row mb-3":"row g-3 mb-3",l=[];y&&l.push(Pt(f.gap)),f.padding&&l.push(`padding: ${f.padding}px`),f.bgColor&&l.push(`background-color: ${f.bgColor}`);const o=l.length?` style="${l.join("; ")}"`:"";t.push(`  <div class="${m}"${o}>`);for(let v=0;v<u.widgets.length;v++){const g=u.widgets[v],h=nt(u,v),k=a.widgetBindings.get(g.id)||{primary:"null",rowsExpr:"[]",loading:"false",error:"''"},P=Gl(g);t.push(`    <div class="${h}"${P}>`);const w=Jl(g,a.searchable?{...k,rowsExpr:`filterRows(${k.rowsExpr})`}:k,a.usedResources.keys().next().value||null,a.lifecycle.refreshAfterSave,(n=a.formFields.get(g.id))==null?void 0:n.name,a);t.push(...Kl(w).split(`
`).map(M=>"      "+M)),t.push("    </div>")}t.push("  </div>")}return t.push("</div>"),t.join(`
`)}function Kl(a){const s=/^<([A-Z][A-Za-z0-9]*)\s+([\s\S]*?)\s*\/>$/.exec(a);if(!s||a.length<100)return a;const t=s[2].match(/[^\s=]+(?:=(?:"[^"]*"|'[^']*'))?/g)||[];return[`<${s[1]}`,...t.map(r=>"  "+r),"/>"].join(`
`)}function Gl(a){const s=a.style||{},t=[];return s.height&&s.height!=="auto"&&t.push(`min-height: ${s.height}px`),t.length?` style="${t.join("; ")}"`:""}function Jl(a,s,t,r,d,n){var m,l,o;if(a.kind==="fileTransfer")return Tt(a);const u=se(a.title||""),f=a.config||{},y=va(a,{rows:s.rowsExpr,value:s.primary,click:et(a),state:` :error="${s.error}" :loading="${s.loading}"`});if(y)return y;switch(a.kind){case"search":return ba(a);case"stat":return`<StatWidget label="${u}" :value="${s.primary}" format="${se(f.format||"number")}" color="${se(f.color||"primary")}" />`;case"list":{const v=s.realtime?` :realtime="true" :realtime-connected="${s.realtimeConnectedExpr}"`:"";return`<ListWidget title="${u}" :rows="${s.rowsExpr}" :loading="${s.loading}" :error="${s.error}" :max-rows="${Number(f.maxRows)||5}"${v}${et(a)} />`}case"listPaged":{const v=Number(f.perPage)||10,g=/^[A-Za-z_$][\w$]*Rows$/.test(String(s.rowsExpr))?String(s.rowsExpr).replace(/Rows$/,""):null,h=s.storePrefix||g||t;return h?`<ListPagedWidget title="${u}" :rows="${s.rowsExpr}" :loading="${s.loading}" :error="${s.error}" :page="${h}Page" :per-page="${h}PerPage" :total-pages="${h}TotalPages" :total="${h}Total" :default-per-page="${v}" @change-page="(p) => ${h}Store.fetchList({ page: p, perPage: ${h}PerPage })"${et(a)} />`:`<ListPagedWidget title="${u}" :rows="${s.rowsExpr}" :default-per-page="${v}" />`}case"detail":return`<DetailWidget title="${u}" :record="${s.primary}" :loading="${s.loading}" :error="${s.error}" />`;case"text":return`<TextWidget label="${u}" :value="${s.primary}" format="${se(f.format||"auto")}" />`;case"queryForm":{const v=s.storePrefix||t,g=d||se(JSON.stringify(f.fields||[])),h=se(f.submitLabel||"조회"),k=f.endpointHint?` endpoint-hint="${se(f.endpointHint)}"`:"",P=v?` @submit="(params) => ${v}Store.fetchOne(params)"`:"";return`<QueryFormWidget title="${u}" :fields="${g}" submit-label="${h}"${k} ${P} />`}case"form":case"formDialog":{const v=s.storePrefix||t,g=d||se(JSON.stringify(f.fields||[])),h=se(f.buttonLabel||"실행"),k=se(f.buttonVariant||"primary"),P=se(f.dialogTitle||a.title||h),w=!!f.confirmBeforeSubmit,M=se(((m=a.source)==null?void 0:m.method)||"POST"),S=((l=a.source)==null?void 0:l.path)||"",C=new Set(Array.from(S.matchAll(/(?:\/:|\{)(\w+)/g),T=>T[1])),N=n.lifecycle.screenParams.filter(({name:T})=>C.has(T)).map(({name:T})=>`${T}: props.${T}`),j=N.length?`{ ...params, ${N.join(", ")} }`:"params",H=/^(PUT|PATCH)$/i.test(M)&&S&&n.spec.rows.flatMap(T=>T.widgets).find(T=>{var I;return T.kind==="detail"&&((I=T.source)==null?void 0:I.path)===S&&/^(GET)$/i.test(T.source.method||"GET")}),R=H&&((o=n.widgetBindings.get(H.id))==null?void 0:o.primary),F=R?` :initial-record="${R}"`:"",U=v?` :submit-action="(params) => ${v}Store.submitForm('${M}', ${j})"`:"";return`<FormDialogWidget${a.kind==="form"?" inline":""} title="${u}" button-label="${h}" button-variant="${k}" dialog-title="${P}" :fields="${g}" :confirm-before-submit="${w}" method="${M}"${F}${U}${r?' @success="refreshData"':""} />`}case"button":{const v=se(a.title||f.label||"버튼").replaceAll("{","&#123;"),g=se(f.variant||"primary"),h=a.onRowClick,k=n.lifecycle.screenParams.length?"props":"{}",P=(h==null?void 0:h.action)==="navigate"&&h.target?` @click="onRowClick_${a.id}(${k})"`:s.storePrefix?` @click="runButton_${a.id}"`:"";return`<button type="button" class="btn btn-${g}"${P}>${v}</button>`}default:return`<!-- unknown widget kind: ${a.kind} -->`}}function Yl(a,s){const t=s.op||"count",r=s.field,d=s.value,n=a+".value",u=y=>String(y).replace(/[^a-zA-Z0-9_$]/g,""),f=y=>{const m=String(y??"");return m==="true"?"true":m==="false"?"false":m!==""&&!isNaN(Number(m))?String(Number(m)):JSON.stringify(m)};switch(t){case"count":return`(${n} || []).length`;case"sum":return r?`(${n} || []).reduce((a, r) => a + Number(r?.${u(r)} || 0), 0)`:"0";case"avg":return r?`((${n} || []).length === 0 ? 0 : (${n} || []).reduce((a, r) => a + Number(r?.${u(r)} || 0), 0) / (${n} || []).length)`:"0";case"min":return r?`Math.min(...((${n} || []).map((r) => Number(r?.${u(r)} || 0))))`:"0";case"max":return r?`Math.max(...((${n} || []).map((r) => Number(r?.${u(r)} || 0))))`:"0";case"filterCount":return r?`(${n} || []).filter((r) => r?.${u(r)} === ${f(d)}).length`:`(${n} || []).length`;case"pluck":return r?`((${n} || {})?.${u(r)})`:n;case"custom":return s.fnName?`${s.fnName}(${n})`:"null";default:return"null"}}const Zl="",Xl=Object.freeze({"@eonasdan/tempus-dominus":"6.10.4","@fortawesome/fontawesome-free":"7.3.1",axios:"1.20.0",bootstrap:"5.3.8","bootstrap-icons":"1.13.1","chart.js":"4.5.1","chartjs-plugin-annotation":"3.1.0",moment:"2.31.0",pinia:"4.0.3",vue:"3.5.43","vue-chartjs":"5.3.4","vue-router":"5.3.1"}),Ql=Object.freeze({"@vitejs/plugin-vue":"6.0.9",vite:"8.3.0"}),fe=(a,s)=>({path:a,content:s,source:"scaffold"}),yt=a=>String(a).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]);function ed(a,s){var d;const t=((d=a.config)==null?void 0:d.cssFramework)==="metronic",r=String(a.name||"generated-app").toLowerCase().replace(/[^a-z0-9._-]+/g,"-").replace(/^[._-]+|[._-]+$/g,"").slice(0,80)||"generated-app";return[fe("package.json",JSON.stringify({name:r,version:"0.1.0",private:!0,type:"module",engines:{node:">=22.19.0"},scripts:{dev:"vite",build:"vite build",preview:"vite preview"},dependencies:Xl,devDependencies:Ql},null,2)+`
`),fe("index.html",`<!DOCTYPE html>
<html lang="${String(s||"ko").startsWith("en")?"en":"ko"}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${yt(a.name||"App")}</title>
${t?`  <!-- Copy your licensed Metronic assets to public/assets, as in WT-frontend. -->
  <link rel="stylesheet" href="%BASE_URL%assets/plugins/global/plugins.bundle.css" />
  <link rel="stylesheet" href="%BASE_URL%assets/css/style.bundle.css" />`:""}
</head>
<body${t?' id="kt_app_body" class="app-default"':""}>
  <div id="app"></div>
  <script type="module" src="/src/main.js"><\/script>
</body>
</html>
`),fe("vite.config.js",`import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET || '${it(a)?"https://127.0.0.1:7901":"http://localhost:7901"}';
  const apiBase = env.VITE_API_BASE_URL || '/api';
  const proxyPath = apiBase.startsWith('/') && !apiBase.startsWith('//') ? apiBase : '/api';
  return {
    base: env.VITE_APP_BASE || '/',
    plugins: [vue()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      // 개발 중 API 요청을 서버로 전달한다. HTTPS 인증서 검증은 유지한다.
      proxy: {
${Et(a)}${Lt(a)}        [proxyPath]: {
          target,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
`),fe("jsconfig.json",JSON.stringify({compilerOptions:{baseUrl:".",paths:{"@/*":["./src/*"]}},exclude:["node_modules","dist"]},null,2)+`
`),fe(".gitignore",`node_modules/
dist/
.env.local
.env.*.local
*.log
`),fe(".env",wt(a)),fe(".env.example",wt(a)),fe("src/main.js",`import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './assets/main.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import { useAuthStore } from '@/stores/auth';

// 모든 화면이 같은 Pinia와 Router 인스턴스를 사용한다.
const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

async function start() {
  // 인증을 사용하는 프로젝트는 쿠키로 로그인 상태를 먼저 복원한다.
  if (import.meta.env.VITE_AUTH_ENABLED === 'true') {
    await useAuthStore(pinia).bootstrap();
  }

  await router.isReady();
  app.mount('#app');
}

start();
`),fe("src/App.vue",`<template>
  <AppLayout>
    <RouterView />
  </AppLayout>
</template>

<script setup>
import { RouterView } from 'vue-router';
import AppLayout from '@/components/AppLayout.vue';
<\/script>
`),fe("src/assets/base.css",`:root { font-family: "Segoe UI", "Malgun Gothic", sans-serif; color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0; min-width: 320px; }
button, input, select, textarea { font: inherit; }
button:focus-visible, a:focus-visible { outline: 3px solid #93b4fa; outline-offset: 3px; }
`),fe("src/assets/main.css",`@import './base.css';

#app { min-height: 100dvh; width: 100%; }
main, .composite-view, .row > * { min-width: 0; }
.composite-view { width: 100%; }
.table-responsive { overscroll-behavior-x: contain; }
@media (max-width: 767px) {
  [data-layout-kind] > .d-flex.flex-grow-1 { flex-direction: column; }
  [data-layout-kind] > .d-flex.flex-grow-1 > aside { width: 100% !important; border-right: 0 !important; }
  [data-layout-kind] main { padding: 12px !important; }
}
/* Metronic's drawer normally needs its theme runtime. Keep mobile navigation
   usable with Vue and CSS, without a second Bootstrap/DOM runtime. */
@media (max-width: 991.98px) {
  #kt_app_wrapper { margin-left: 0 !important; margin-right: 0 !important; padding-left: 0 !important; padding-right: 0 !important; display: flex !important; flex-direction: column !important; }
  #kt_app_sidebar { display: flex !important; position: static !important; transform: none !important; width: 100% !important; height: auto !important; margin: 0 !important; }
  #kt_app_sidebar .app-sidebar-logo { display: none !important; }
  #kt_app_sidebar_menu_wrapper { margin: 8px 0 !important; }
  #kt_app_main { width: 100%; min-width: 0; margin: 0 !important; }
  #kt_app_header { left: 0 !important; right: 0 !important; width: auto !important; }
  #kt_app_content .app-container { padding: 12px !important; }
}
`),fe("public/assets/README.md",`# Static assets

Keep images, fonts and theme bundles here, matching WT-frontend.
They are served from /assets (or the configured VITE_APP_BASE).

For Metronic, copy your licensed WT-frontend public/assets contents here.
Required CSS: plugins/global/plugins.bundle.css and css/style.bundle.css.
The generator uses Vue for navigation and dialog state; do not add duplicate
Bootstrap, jQuery, charts or unused CDN scripts to index.html.
`),fe("src/views/WelcomeView.vue",`<script setup>
// The initial route when the project has no parameter-free screen.
<\/script>

<template><section class="card"><div class="card-body"><h1 class="h5">${yt(a.name||"App")}</h1><p class="text-secondary mb-0">${String(s||"").startsWith("en")?"Choose a screen from the menu.":"메뉴에서 화면을 선택해 주세요."}</p></div></section></template>
`),ad(a,s)]}function wt(a){var d;let s=it(a)?"https://127.0.0.1:7901":"http://localhost:7901",t="/api";const r=String(((d=a.config)==null?void 0:d.apiBaseUrl)||"").trim();if(r)if(/^https?:\/\//i.test(r)){const n=new URL(r);if(n.username||n.password||n.search||n.hash)throw new Error("API URL must not include credentials, query or fragment");s=n.origin,n.pathname!=="/"&&n.pathname!=="/api"&&n.pathname!=="/api/"&&(t=n.origin+n.pathname.replace(/\/$/,""))}else if(/^\/(?!\/)[^\r\n#'"`]*$/.test(r))t=r.replace(/\/$/,"")||"/api";else throw new Error("Use an HTTP(S) server URL or an absolute API path");return`# Public client configuration only; never put secrets in VITE_* variables.
VITE_API_BASE_URL=${t}
VITE_API_PROXY_TARGET=${s}
VITE_API_TIMEOUT=15000
VITE_AUTH_ENABLED=false
VITE_APP_BASE=/
# HTTPS private CA, if required for the Vite proxy: set NODE_EXTRA_CA_CERTS before npm run dev.
${jt(a)}`}function td(a=[]){const s=a.map(t=>`    {
      path: ${JSON.stringify(Be(t))},
      name: ${JSON.stringify(be(We(t)))},
      props: true,
      component: () => import('../views/${We(t)}.vue'),
    },`);if(!a.some(t=>Be(t)==="/")){const t=a.find(r=>!Be(r).includes(":"));s.unshift(t?`    { path: '/', redirect: ${JSON.stringify(Be(t))} },`:`    {
      path: '/',
      name: 'Welcome',
      component: () => import('../views/WelcomeView.vue'),
    },`)}return fe("src/router/index.js",`import { createRouter, createWebHistory } from 'vue-router';

// 화면은 처음 이동할 때 불러오고, 경로 파라미터는 props로 전달한다.
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
${s.join(`
`)}
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
});

export default router;
`)}function ad(a,s){const r=String(s||"").startsWith("en")?`# ${a.name||"Generated project"}

Vue 3 + Vite, preserving the WT-frontend teaching structure. All Vue components
use JavaScript with script setup. Run with Node.js 22.19+ (Node 24 recommended).

\`npm install\` → \`npm run dev\`; production build: \`npm run build\`.
Commit the generated package-lock.json and use \`npm ci\` for subsequent installs.

- src/main.js and src/App.vue: application entry and RouterView.
- src/router/index.js: all routes, with lazy imports from src/views.
- src/api/axios.js: shared Axios instance, configuration, errors and authentication.
- src/stores: ref + defineStore setup stores; views use storeToRefs.
- src/views: generated screens. src/components: layouts and reusable widgets.
- src/assets/base.css and main.css: base and responsive application styles.
- public/assets: static images, fonts and optional licensed Metronic bundles.

Edit .env: VITE_API_PROXY_TARGET points to your API server. Development uses /api
through the Vite proxy; production must proxy /api as well, or set
VITE_API_BASE_URL to an explicit API origin and configure server CORS.
Set VITE_AUTH_ENABLED=true when using the application's /api/auth endpoints.
Do not put secrets in VITE_* variables. For a private HTTPS certificate, trust its
CA with NODE_EXTRA_CA_CERTS before running Vite; TLS verification stays enabled.

Stores preserve query/page state, cancel superseded reads and expose errors.
Writes reject on failure; a form closes only after the write succeeds.
Axios responses keep the normal res.data shape; unwrapResponse(res) extracts the
aidot-express envelope. /api is not duplicated when endpoint paths already have it.

Metronic selection: copy your licensed public/assets from WT-frontend into this
project before running it. No commercial theme binaries are redistributed here.
The supplied chart/date/icon packages remain available for your lesson code.

Reading the code: View → Store → api/axios.js → server.
The Axios module shares server settings, authentication and response helpers.
Stores own data/loading/error state; views bind that state and call actions.
A one-off request can also import the same api instance directly in a view.
Read actions handle errors in the store, so lifecycle calls need no void prefix.
Write actions reject on failure, so forms must await them before closing.
`:`# ${a.name||"생성된 프로젝트"}

WT-frontend의 강의용 기본 구조를 유지한 Vue3 + Vite 프로젝트입니다.
JavaScript와 script setup을 사용합니다. Node.js 22.19 이상에서 실행하세요.

\`npm install\` → \`npm run dev\`; 배포 빌드는 \`npm run build\`입니다.
처음 설치 후 생긴 package-lock.json을 보관하고 이후에는 \`npm ci\`를 사용하세요.

- src/main.js · src/App.vue: 앱 생성, Pinia/Router 등록, RouterView
- src/router/index.js: 화면 라우트와 views의 지연 로딩
- src/api/axios.js: 공통 Axios 인스턴스, 서버 주소, 오류·인증 처리
- src/stores: ref + defineStore 방식; 화면에서는 storeToRefs로 상태 사용
- src/views: 화면 파일; src/components: 공통 레이아웃과 위젯
- src/assets/base.css · main.css: 기본 스타일과 반응형 화면
- public/assets: 이미지·폰트·선택한 Metronic 테마

.env의 VITE_API_PROXY_TARGET에 서버 주소를 넣으세요. 개발 중 /api 요청은
Vite가 프록시합니다. 배포 시에도 /api를 서버로 프록시하거나
VITE_API_BASE_URL에 실제 API 주소를 넣고 서버의 CORS를 설정하세요.
일반 사용자 /api/auth 인증을 사용하면 VITE_AUTH_ENABLED=true로 설정합니다.
VITE_*에는 비밀 값을 넣지 마세요. 자체 HTTPS 인증서는 Vite 실행 전에
NODE_EXTRA_CA_CERTS로 신뢰할 CA를 지정합니다.

조회는 검색조건·페이지를 유지하고 이전 요청을 취소해 응답 역전을 막습니다.
저장은 실패 시 오류를 전달하며 대화상자는 성공한 뒤에 닫힙니다.
Axios의 res.data 형식은 그대로 유지하고, unwrapResponse(res)로 서버의
data를 꺼냅니다. /api가 중복되는 경로도 공통 모듈에서 처리합니다.

Metronic을 선택했다면 사용 권한이 있는 WT-frontend의 public/assets를
이 프로젝트의 public/assets로 복사하세요. 상용 테마 파일은 포함하지 않습니다.
참조 프로젝트의 차트·날짜·아이콘 패키지도 강의 코드에서 사용할 수 있습니다.

코드를 읽는 순서: View → Store → api/axios.js → 서버.
공통 Axios 모듈은 서버 주소·인증·응답 처리를, Store는 데이터·로딩·오류 상태를,
View는 화면 표시와 사용자 동작을 담당합니다. 한 화면에서만 쓰는 일회성 요청은
View에서도 같은 api 인스턴스를 가져와 호출할 수 있습니다.
조회 함수는 Store에서 오류를 처리하므로 생명주기 호출에 void가 필요하지 않습니다.
저장 함수는 실패를 호출자에게 전달하므로 폼에서는 await로 성공 여부를 확인합니다.
`;return fe("README.md",r+It(a,s)+Nt(a))}const dt=new Set(["sidebar-left","sidebar-dark","sidebar-right","sidebar-both","top-and-side"]),ct=new Set(["top-nav","top-and-side","hero-landing"]),ut=new Set(["sidebar-both"]);function sd(a,s="bootstrap"){const t=a||{},r=t.kind||"sidebar-left",d=t.title||{},n=t.sidebar||{},u=t.mainArea||{},f=s==="metronic",y=[];return y.push(rd(r,d,n,u,f)),y.push(ld(d,f,r)),dt.has(r)&&y.push(dd(n,r==="sidebar-dark"||r==="sidebar-both",f)),ct.has(r)&&y.push(cd(n,f,r)),ut.has(r)&&y.push(ud(f)),y.map(m=>({...m,path:m.path.replace("src/layouts/components/","src/components/").replace("src/layouts/","src/components/"),content:m.content.replaceAll("from './components/","from './").replaceAll("<RouterView />","<slot />")}))}function rd(a,s,t,r,d){return d?od(a):nd(a,s,t,r)}function nd(a,s,t,r){const d=Math.max(160,Math.min(320,Number(t.width)||220)),n=r.bgColor||"#f5f7fa",u=Math.max(0,Math.min(48,Number(r.padding)||16)),f=["AppHeader"];dt.has(a)&&f.push("AppSidebar"),ct.has(a)&&f.push("AppTopNav"),ut.has(a)&&f.push("AppAuxPanel");const y=f.map(o=>`import ${o} from './components/${o}.vue';`).join(`
`);let m;switch(a){case"sidebar-left":case"sidebar-dark":{m=`
    <AppHeader />
    <div class="d-flex flex-grow-1">
      <aside class="border-end flex-shrink-0" style="width: ${d}px;">
        <AppSidebar />
      </aside>
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${u}px;">
        <RouterView />
      </main>
    </div>`;break}case"sidebar-right":{m=`
    <AppHeader />
    <div class="d-flex flex-grow-1">
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${u}px;">
        <RouterView />
      </main>
      <aside class="border-start flex-shrink-0" style="width: ${d}px;">
        <AppSidebar />
      </aside>
    </div>`;break}case"sidebar-both":{const o=Math.round(d*.6);m=`
    <AppHeader />
    <div class="d-flex flex-grow-1">
      <aside class="border-end flex-shrink-0" style="width: ${d}px;">
        <AppSidebar />
      </aside>
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${u}px;">
        <RouterView />
      </main>
      <aside class="border-start flex-shrink-0" style="width: ${o}px;">
        <AppAuxPanel />
      </aside>
    </div>`;break}case"top-nav":{m=`
    <AppTopNav />
    <main class="flex-grow-1" style="background-color: ${n}; padding: ${u}px;">
      <RouterView />
    </main>`;break}case"top-and-side":{m=`
    <AppTopNav />
    <div class="d-flex flex-grow-1">
      <aside class="border-end flex-shrink-0" style="width: ${d}px;">
        <AppSidebar />
      </aside>
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${u}px;">
        <RouterView />
      </main>
    </div>`;break}case"hero-landing":{m=`
    <AppTopNav />
    <main class="flex-grow-1" style="background-color: ${n};">
      <RouterView />
    </main>`;break}case"split-panel":{m=`
    <AppHeader />
    <main class="flex-grow-1 d-flex" style="background-color: ${n}; padding: ${u}px;">
      <RouterView />
    </main>`;break}case"card-grid":{m=`
    <AppHeader />
    <main class="flex-grow-1 container-fluid" style="background-color: ${n}; padding: ${u}px;">
      <RouterView />
    </main>`;break}default:m=`
    <AppHeader />
    <div class="d-flex flex-grow-1">
      <aside class="border-end flex-shrink-0" style="width: ${d}px;">
        <AppSidebar />
      </aside>
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${u}px;">
        <RouterView />
      </main>
    </div>`}return{path:"src/layouts/AppLayout.vue",content:`<script setup>
${y}
<\/script>

<template>
  <div class="d-flex flex-column min-vh-100" data-layout-kind="${a}">${m}
  </div>
</template>
`,source:"scaffold"}}function od(a,s,t,r){const d=["AppHeader"];dt.has(a)&&d.push("AppSidebar"),ct.has(a)&&d.push("AppTopNav"),ut.has(a)&&d.push("AppAuxPanel");const n=d.map(l=>`import ${l} from './components/${l}.vue';`).join(`
`),u=id(a);let f;switch(a){case"sidebar-left":case"sidebar-dark":f=`
      <AppHeader />
      <div class="app-wrapper flex-column flex-row-fluid" id="kt_app_wrapper">
        <AppSidebar />
        <div class="app-main flex-column flex-row-fluid" id="kt_app_main">
          <div class="d-flex flex-column flex-column-fluid">
            <div class="app-content flex-column-fluid" id="kt_app_content">
              <div class="app-container container-xxl">
                <RouterView />
              </div>
            </div>
          </div>
        </div>
      </div>`;break;case"sidebar-right":f=`
      <AppHeader />
      <div class="app-wrapper flex-column flex-row-fluid" id="kt_app_wrapper">
        <div class="app-main flex-column flex-row-fluid" id="kt_app_main">
          <div class="d-flex flex-column flex-column-fluid">
            <div class="app-content flex-column-fluid" id="kt_app_content">
              <div class="app-container container-xxl">
                <RouterView />
              </div>
            </div>
          </div>
        </div>
        <AppSidebar />
      </div>`;break;case"sidebar-both":f=`
      <AppHeader />
      <div class="app-wrapper flex-column flex-row-fluid" id="kt_app_wrapper">
        <AppSidebar />
        <div class="app-main flex-column flex-row-fluid" id="kt_app_main">
          <div class="d-flex flex-column flex-column-fluid">
            <div class="app-content flex-column-fluid" id="kt_app_content">
              <div class="app-container container-xxl">
                <RouterView />
              </div>
            </div>
          </div>
        </div>
        <AppAuxPanel />
      </div>`;break;case"top-nav":f=`
      <AppHeader />
      <AppTopNav />
      <div class="app-wrapper flex-column flex-row-fluid" id="kt_app_wrapper">
        <div class="app-main flex-column flex-row-fluid" id="kt_app_main">
          <div class="d-flex flex-column flex-column-fluid">
            <div class="app-content flex-column-fluid" id="kt_app_content">
              <div class="app-container container-xxl">
                <RouterView />
              </div>
            </div>
          </div>
        </div>
      </div>`;break;case"top-and-side":f=`
      <AppHeader />
      <AppTopNav />
      <div class="app-wrapper flex-column flex-row-fluid" id="kt_app_wrapper">
        <AppSidebar />
        <div class="app-main flex-column flex-row-fluid" id="kt_app_main">
          <div class="d-flex flex-column flex-column-fluid">
            <div class="app-content flex-column-fluid" id="kt_app_content">
              <div class="app-container container-xxl">
                <RouterView />
              </div>
            </div>
          </div>
        </div>
      </div>`;break;case"hero-landing":f=`
      <AppTopNav />
      <div class="flex-column-fluid" id="kt_app_content">
        <RouterView />
      </div>`;break;case"split-panel":f=`
      <AppHeader />
      <div class="app-wrapper flex-column flex-row-fluid" id="kt_app_wrapper">
        <div class="app-main flex-column flex-row-fluid" id="kt_app_main">
          <div class="d-flex flex-column-fluid">
            <div class="app-content flex-column-fluid d-flex" id="kt_app_content">
              <div class="app-container container-xxl d-flex">
                <RouterView />
              </div>
            </div>
          </div>
        </div>
      </div>`;break;case"card-grid":f=`
      <AppHeader />
      <div class="app-wrapper flex-column flex-row-fluid" id="kt_app_wrapper">
        <div class="app-main flex-column flex-row-fluid" id="kt_app_main">
          <div class="d-flex flex-column flex-column-fluid">
            <div class="app-content flex-column-fluid" id="kt_app_content">
              <div class="app-container container-fluid">
                <RouterView />
              </div>
            </div>
          </div>
        </div>
      </div>`;break;default:f=`
      <AppHeader />
      <div class="app-wrapper flex-column flex-row-fluid" id="kt_app_wrapper">
        <AppSidebar />
        <div class="app-main flex-column flex-row-fluid" id="kt_app_main">
          <div class="d-flex flex-column flex-column-fluid">
            <div class="app-content flex-column-fluid" id="kt_app_content">
              <div class="app-container container-xxl">
                <RouterView />
              </div>
            </div>
          </div>
        </div>
      </div>`}const y=Object.entries(u).map(([l,o])=>`[${JSON.stringify(l)}, ${JSON.stringify(o)}]`).join(", ");return{path:"src/layouts/AppLayout.vue",content:`<script setup>
// Metronic 은 body 의 data-kt-app-* attribute 조합으로 layout 모양을 결정합니다.
// demo38 의 body 를 참고하여 mount 시점에 적절한 속성을 설정합니다.
import { onMounted, onBeforeUnmount } from 'vue';
${n}

const BODY_ATTRS = [${y}];
const prevAttrs = new Map();

onMounted(() => {
  const body = document.body;
  for (const [k, v] of BODY_ATTRS) {
    prevAttrs.set(k, body.getAttribute(k));
    body.setAttribute(k, v);
  }
  body.classList.add('app-default');
});

onBeforeUnmount(() => {
  const body = document.body;
  for (const [k, prev] of prevAttrs.entries()) {
    if (prev === null) body.removeAttribute(k);
    else body.setAttribute(k, prev);
  }
  body.classList.remove('app-default');
});
<\/script>

<template>
  <div class="d-flex flex-column flex-root app-root" id="kt_app_root" data-layout-kind="${a}">
    <div class="app-page flex-column flex-column-fluid" id="kt_app_page">${f}
    </div>
  </div>
</template>
`,source:"scaffold"}}function id(a){const s={"data-kt-app-layout":"dark-sidebar","data-kt-app-header-fixed":"true","data-kt-app-header-fixed-mobile":"true","data-kt-app-sidebar-enabled":"true","data-kt-app-sidebar-fixed":"true","data-kt-app-sidebar-hoverable":"true","data-kt-app-sidebar-push-header":"true","data-kt-app-sidebar-push-toolbar":"true","data-kt-app-sidebar-push-footer":"true","data-kt-app-toolbar-enabled":"true"};switch(a){case"sidebar-left":return{...s,"data-kt-app-layout":"light-sidebar"};case"sidebar-dark":return{...s,"data-kt-app-layout":"dark-sidebar"};case"sidebar-right":return{...s,"data-kt-app-layout":"light-sidebar","data-kt-app-sidebar-position":"end"};case"sidebar-both":return{...s,"data-kt-app-layout":"dark-sidebar","data-kt-app-aside-enabled":"true"};case"top-nav":return{"data-kt-app-layout":"dark-header","data-kt-app-header-fixed":"true","data-kt-app-sidebar-enabled":"false","data-kt-app-toolbar-enabled":"true"};case"top-and-side":return{...s,"data-kt-app-layout":"dark-header"};case"hero-landing":return{"data-kt-app-layout":"blank","data-kt-app-sidebar-enabled":"false","data-kt-app-header-fixed":"false"};case"split-panel":return{...s,"data-kt-app-layout":"light-sidebar","data-kt-app-sidebar-enabled":"false"};case"card-grid":return{...s,"data-kt-app-layout":"light-sidebar","data-kt-app-sidebar-enabled":"false"};default:return s}}function ld(a,s,t){const r=a.text||"",d=a.logoUrl||"",n=Math.max(40,Math.min(120,Number(a.height)||60));if(s)return t==="hero-landing"?{path:"src/layouts/components/AppHeader.vue",content:`<script setup><\/script>

<template>
  <div class="landing-header" data-kt-sticky="true" data-kt-sticky-name="landing-header" data-kt-sticky-offset="{default: '200px', lg: '300px'}">
    <div class="container">
      <div class="d-flex align-items-center justify-content-between">
        <div class="d-flex align-items-center flex-equal">
          ${d?`<img alt="logo" src="${se(d)}" class="h-40px" />`:""}
          <span class="h3 m-0 ms-3 fw-bold">${r}</span>
        </div>
      </div>
    </div>
  </div>
</template>
`,source:"scaffold"}:{path:"src/layouts/components/AppHeader.vue",content:`<script setup><\/script>

<template>
  <div class="app-header" id="kt_app_header">
    <div class="app-container container-xxl d-flex align-items-stretch justify-content-between">
      <div class="d-flex align-items-center">
        ${d?`<img src="${se(d)}" alt="logo" class="h-40px me-3" />`:""}
        <h3 class="app-header-title m-0 fw-bold">${r}</h3>
      </div>
    </div>
  </div>
</template>
`,source:"scaffold"};const u=a.bgColor||"#ffffff",f=a.fgColor||"#0f172a";return{path:"src/layouts/components/AppHeader.vue",content:`<script setup><\/script>

<template>
  <header class="d-flex align-items-center border-bottom px-3"
          style="height: ${n}px; background-color: ${u}; color: ${f};">
    ${d?`<img src="${se(d)}" alt="logo" class="me-2" style="max-height: ${n-16}px;" />`:""}
    <h1 class="h5 m-0">${r}</h1>
  </header>
</template>
`,source:"scaffold"}}function dd(a,s,t){const r=Array.isArray(a.items)?a.items:[];if(t){const f=r.map(m=>{const l=se(m.label||""),o=se(m.path||"#"),v=m.icon||"bi-circle";return`        <div class="menu-item">
          <RouterLink to="${o}" class="menu-link">
            <span class="menu-icon">
              <i class="bi ${v}"></i>
            </span>
            <span class="menu-title">${l}</span>
          </RouterLink>
        </div>`}).join(`
`);return{path:"src/layouts/components/AppSidebar.vue",content:`<script setup>
import { RouterLink } from 'vue-router';
<\/script>

<template>
  <div id="kt_app_sidebar"
       class="app-sidebar flex-column"
       data-kt-drawer="true"
       data-kt-drawer-name="app-sidebar"
       data-kt-drawer-activate="{default: true, lg: false}"
       data-kt-drawer-overlay="true"
       data-kt-drawer-width="225px"
       data-kt-drawer-direction="start"
       data-kt-drawer-toggle="#kt_app_sidebar_mobile_toggle">
    <div class="app-sidebar-logo px-6 py-4" id="kt_app_sidebar_logo">
      <RouterLink to="/" class="d-flex align-items-center">
        <span class="fs-3 fw-bold ${s?"text-white":"text-body"}">${se(a.brand||"App")}</span>
      </RouterLink>
    </div>
    <div class="app-sidebar-menu overflow-hidden flex-column-fluid">
      <div id="kt_app_sidebar_menu_wrapper"
           class="app-sidebar-wrapper hover-scroll-overlay-y my-5">
        <div class="menu menu-column menu-rounded menu-sub-indention px-3">
${f||"          <!-- 메뉴 항목 없음 -->"}
        </div>
      </div>
    </div>
  </div>
</template>
`,source:"scaffold"}}const d=s?"bg-dark text-white":"bg-light",n=r.map(f=>{const y=se(f.label||""),m=se(f.path||"#"),l=f.icon||"bi-file-earmark";return`    <li class="nav-item">
      <RouterLink to="${m}" class="nav-link ${s?"text-white-50":""}">
        <i class="bi ${l} me-2"></i>${y}
      </RouterLink>
    </li>`}).join(`
`);return{path:"src/layouts/components/AppSidebar.vue",content:`<script setup>
import { RouterLink } from 'vue-router';
<\/script>

<template>
  <nav class="d-flex flex-column h-100 ${d} p-2">
    <ul class="nav flex-column">
${n||"      <!-- 메뉴 항목 없음 -->"}
    </ul>
  </nav>
</template>
`,source:"scaffold"}}function cd(a,s,t){const r=Array.isArray(a.items)?a.items:[];if(s)return t==="hero-landing"?{path:"src/layouts/components/AppTopNav.vue",content:`<script setup>
import { RouterLink } from 'vue-router';
<\/script>

<template>
  <div class="landing-menu-wrapper d-flex align-items-center flex-equal flex-lg-end" data-kt-drawer="true" data-kt-drawer-name="landing-menu">
    <div class="menu menu-rounded menu-column menu-lg-row menu-title-gray-500 menu-state-title-primary fw-semibold fs-6" id="kt_landing_menu">
${r.map(l=>{const o=se(l.label||"");return`      <div class="menu-item">
        <RouterLink to="${se(l.path||"#")}" class="menu-link nav-link py-3 px-4 px-xxl-6">
          <span class="menu-title">${o}</span>
        </RouterLink>
      </div>`}).join(`
`)||"      <!-- 메뉴 항목 없음 -->"}
    </div>
  </div>
</template>
`,source:"scaffold"}:{path:"src/layouts/components/AppTopNav.vue",content:`<script setup>
import { RouterLink } from 'vue-router';
<\/script>

<template>
  <div class="app-navbar app-container container-xxl">
    <div class="menu menu-rounded menu-column menu-lg-row menu-state-bg
                menu-title-gray-700 menu-state-icon-primary menu-state-bullet-primary
                menu-arrow-gray-400 fw-semibold my-5 my-lg-0 align-items-stretch">
${r.map(y=>{const m=se(y.label||"");return`      <div class="menu-item">
        <RouterLink to="${se(y.path||"#")}" class="menu-link">
          <span class="menu-title">${m}</span>
        </RouterLink>
      </div>`}).join(`
`)||"      <!-- 메뉴 항목 없음 -->"}
    </div>
  </div>
</template>
`,source:"scaffold"};const d=r.map(u=>{const f=se(u.label||"");return`      <li class="nav-item">
        <RouterLink to="${se(u.path||"#")}" class="nav-link">${f}</RouterLink>
      </li>`}).join(`
`);return t==="hero-landing"?{path:"src/layouts/components/AppTopNav.vue",content:`<script setup>
import { RouterLink } from 'vue-router';
<\/script>

<template>
  <nav class="navbar navbar-expand-lg bg-body-tertiary border-bottom sticky-top">
    <div class="container">
      <div class="navbar-nav d-flex flex-row gap-3">
${d||"        <!-- 메뉴 항목 없음 -->"}
      </div>
    </div>
  </nav>
</template>
`,source:"scaffold"}:{path:"src/layouts/components/AppTopNav.vue",content:`<script setup>
import { RouterLink } from 'vue-router';
<\/script>

<template>
  <nav class="border-bottom px-3 py-1 bg-body-tertiary">
    <ul class="nav nav-pills">
${d||"      <!-- 메뉴 항목 없음 -->"}
    </ul>
  </nav>
</template>
`,source:"scaffold"}}function ud(a){return a?{path:"src/layouts/components/AppAuxPanel.vue",content:`<script setup><\/script>

<template>
  <div class="app-aside flex-column" id="kt_app_aside" data-kt-app-aside-enabled="true">
    <div class="app-aside-wrapper p-5">
      <h6 class="text-muted">보조 패널</h6>
      <p class="text-muted small">이 영역에 알림 · 퀵 액션 등을 배치할 수 있습니다.</p>
    </div>
  </div>
</template>
`,source:"scaffold"}:{path:"src/layouts/components/AppAuxPanel.vue",content:`<script setup><\/script>

<template>
  <div class="d-flex flex-column h-100 bg-body-tertiary p-3">
    <h6 class="text-muted mb-2">보조 패널</h6>
    <p class="text-muted small mb-0">이 영역에 알림 · 퀵 액션 등을 배치할 수 있습니다.</p>
  </div>
</template>
`,source:"scaffold"}}const pd={loading:"불러오는 중…",noData:"데이터가 없습니다.",noSelection:"선택된 항목이 없습니다.",yes:"예",no:"아니오",done:"완료되었습니다.",confirmProceed:"계속 진행할까요?",live:"실시간",disconnected:"연결 끊김",refreshed:"갱신됨",moreCount:"{n}개 더",totalCount:"총 {n}건",submitQuery:"조회",submitRun:"실행",valueRequired:" 값을 입력하세요.",close:"닫기",cancel:"취소",first:"맨앞",prev:"이전",next:"다음",last:"맨뒤"},fd={loading:"Loading…",noData:"No data.",noSelection:"Nothing selected.",yes:"Yes",no:"No",done:"Done.",confirmProceed:"Go ahead?",live:"Live",disconnected:"Disconnected",refreshed:"Updated",moreCount:"{n} more",totalCount:"{n} total",submitQuery:"Search",submitRun:"Run",valueRequired:" is required.",close:"Close",cancel:"Cancel",first:"First",prev:"Previous",next:"Next",last:"Last"};function md(a){return String(a||"").startsWith("en")?fd:pd}function vd(a){const s=md(a);return[{path:"src/components/widgets/VisualWidget.vue",content:ha,source:"widget"},{path:"src/components/widgets/StatWidget.vue",content:bd,source:"widget"},{path:"src/components/widgets/ListWidget.vue",content:hd(s),source:"widget"},{path:"src/components/widgets/ListPagedWidget.vue",content:kd(s),source:"widget"},{path:"src/components/widgets/DetailWidget.vue",content:gd(s),source:"widget"},{path:"src/components/widgets/TextWidget.vue",content:yd(s),source:"widget"},{path:"src/components/widgets/MarkdownWidget.vue",content:wd,source:"widget"},{path:"src/components/widgets/QueryFormWidget.vue",content:xd(s),source:"widget"},{path:"src/components/widgets/FormDialogWidget.vue",content:$d(s),source:"widget"}]}const bd=`<script setup>
import { computed } from 'vue';

const props = defineProps({
  label: { type: String, default: '' },
  value: { type: [Number, String], default: null },
  format: { type: String, default: 'number' },   // number | currency | percent | raw
  color: { type: String, default: 'primary' },   // primary | success | warning | danger
});

const displayValue = computed(() => {
  const v = props.value;
  if (v == null) return '—';
  switch (props.format) {
    case 'currency': return '₩' + Number(v).toLocaleString('ko-KR');
    case 'percent':  return (Number(v) * 100).toFixed(1) + '%';
    case 'number':   return Number(v).toLocaleString('ko-KR');
    case 'raw':
    default:         return String(v);
  }
});

const valueColorClass = computed(() => 'text-' + (props.color || 'primary'));
<\/script>

<template>
  <div class="card h-100">
    <div class="card-body">
      <div class="text-uppercase text-muted small fw-semibold mb-1">{{ label }}</div>
      <div class="fs-2 fw-bold" :class="valueColorClass">{{ displayValue }}</div>
    </div>
  </div>
</template>
`,hd=a=>`<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue';

const props = defineProps({
  title: { type: String, default: '' },
  rows: { type: Array, default: () => [] },
  columns: { type: Array, default: null },
  maxRows: { type: Number, default: 5 },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  // 실시간(SSE) 사용 여부 / 현재 연결 상태 — 화면 디자이너에서 [실시간 자동 갱신] 을 켜면 전달된다
  realtime: { type: Boolean, default: false },
  realtimeConnected: { type: Boolean, default: false },
  // ★ v1.9.0 — 화면 디자이너의 '눌렀을 때 → 화면 이동' 설정이 켜지면 true.
  //   꺼져 있으면 행에 아무 속성도 붙지 않아 예전과 똑같이 동작한다.
  rowClickable: { type: Boolean, default: false },
});
const emit = defineEmits(['row-click']);

const effectiveRows = computed(() => (props.rows || []).slice(0, Number(props.maxRows) || 5));
const effectiveColumns = computed(() => {
  if (props.columns && props.columns.length) return props.columns;
  const first = effectiveRows.value[0];
  if (!first || typeof first !== 'object') return [];
  return Object.keys(first)
    .filter((k) => typeof first[k] !== 'object')
    .slice(0, 6)
    .map((k) => ({ name: k, label: k }));
});

const formatCell = (value) => {
  if (value == null) return '—';
  if (typeof value === 'boolean') return value ? '${a.yes}' : '${a.no}';
  if (typeof value === 'number') return value.toLocaleString();
  return String(value);
};

const hiddenCount = computed(() => Math.max(0, (props.rows || []).length - effectiveRows.value.length));

/* 실시간으로 목록이 바뀌면 잠깐 표시해 준다 (사용자가 "방금 갱신됐다" 를 알 수 있게) */
const justUpdated = ref(false);
let flashTimer = null;
watch(() => props.rows, () => {
  if (!props.realtime) return;
  justUpdated.value = true;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => {
    justUpdated.value = false;
  }, 1200);
});

// 화면이 없어지면 표시용 타이머도 해제한다.
onBeforeUnmount(() => {
  clearTimeout(flashTimer);
});
<\/script>

<template>
  <div class="card h-100">
    <div v-if="title || realtime" class="card-header d-flex align-items-center">
      <h3 class="card-title fs-6 fw-bold mb-0">{{ title }}</h3>
      <!-- 실시간 배지: 연결되면 초록, 끊기면 회색. 새 데이터가 오면 잠깐 "갱신됨" -->
      <span v-if="realtime" class="ms-auto d-inline-flex align-items-center small">
        <span class="rt-dot" :class="realtimeConnected ? 'on' : 'off'"></span>
        <span :class="realtimeConnected ? 'text-success' : 'text-muted'">
          {{ realtimeConnected ? '${a.live}' : '${a.disconnected}' }}
        </span>
        <span v-if="justUpdated" class="badge bg-primary ms-2">${a.refreshed}</span>
      </span>
    </div>
    <div class="card-body p-0">
      <div v-if="loading" class="text-center text-muted py-4">
        <div class="spinner-border spinner-border-sm me-2" role="status"></div>${a.loading}
      </div>
      <div v-else-if="error" class="alert alert-danger m-3 mb-0">{{ error }}</div>
      <div v-else-if="!effectiveRows.length" class="text-center text-muted py-4">${a.noData}</div>
      <div v-else class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="text-muted text-uppercase small">
            <tr>
              <th v-for="c in effectiveColumns" :key="c.name" class="fw-semibold">
                {{ c.label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <!-- ★ v1.9.0: 화면 디자이너에서 '눌렀을 때 → 화면 이동' 을 설정하면
                 rowClickable 이 켜지고 아래 핸들러가 붙는다.
                 ⚠ tabindex + keyup.enter — 클릭만 되면 키보드 사용자가 쓸 수 없다. -->
            <tr v-for="(row, i) in effectiveRows" :key="i"
                :class="{ 'rt-clickable': rowClickable }"
                :tabindex="rowClickable ? 0 : undefined"
                :role="rowClickable ? 'button' : undefined"
                @click="rowClickable && emit('row-click', row)"
                @keyup.enter="rowClickable && emit('row-click', row)">
              <td v-for="c in effectiveColumns" :key="c.name">{{ formatCell(row[c.name]) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="hiddenCount > 0" class="text-muted small text-end px-3 py-2 border-top">
        +{{ hiddenCount }}${a.moreCount.replace("{n}","")}
      </div>
    </div>
  </div>
</template>

<style scoped>
.rt-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 5px; }
/* ★ v1.9.0 — 누를 수 있다는 것이 보여야 누른다 */
.rt-clickable { cursor: pointer; }
.rt-clickable:focus-visible { outline: 2px solid var(--bs-primary, #0d6efd); outline-offset: -2px; }
.rt-dot.on { background: #12A150; }
.rt-dot.off { background: #9AA3BC; }
</style>
`,gd=a=>`<script setup>
import { computed } from 'vue';

const props = defineProps({
  title: { type: String, default: '' },
  record: { type: Object, default: null },
  fields: { type: Array, default: null },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
});

const effectiveFields = computed(() => {
  if (props.fields && props.fields.length) return props.fields;
  if (!props.record || typeof props.record !== 'object') return [];
  return Object.keys(props.record)
    .filter((k) => typeof props.record[k] !== 'object' || props.record[k] == null)
    .slice(0, 10)
    .map((k) => ({ name: k, label: k }));
});

const formatCell = (value) => {
  if (value == null) return '—';
  if (typeof value === 'boolean') return value ? '${a.yes}' : '${a.no}';
  if (typeof value === 'number') return value.toLocaleString();
  return String(value);
};
<\/script>

<template>
  <div class="card h-100">
    <div v-if="title" class="card-header">
      <h3 class="card-title fs-6 fw-bold mb-0">{{ title }}</h3>
    </div>
    <div class="card-body">
      <div v-if="loading" class="text-center text-muted py-4">
        <div class="spinner-border spinner-border-sm me-2" role="status"></div>${a.loading}
      </div>
      <div v-else-if="error" class="alert alert-danger mb-0">{{ error }}</div>
      <div v-else-if="!record" class="text-center text-muted py-4">${a.noSelection}</div>
      <dl v-else class="row mb-0 small">
        <template v-for="f in effectiveFields" :key="f.name">
          <dt class="col-sm-4 text-muted fw-normal">{{ f.label }}</dt>
          <dd class="col-sm-8 mb-2">{{ formatCell(record[f.name]) }}</dd>
        </template>
      </dl>
    </div>
  </div>
</template>
`,yd=a=>`<script setup>
import { computed } from 'vue';

const props = defineProps({
  label: { type: String, default: '' },
  value: { type: [Number, String, Boolean], default: null },
  format: { type: String, default: 'auto' },
});

const display = computed(() => {
  const v = props.value;
  if (v == null) return '—';
  if (typeof v === 'boolean') return v ? '${a.yes}' : '${a.no}';
  if (props.format === 'number') return Number(v).toLocaleString('ko-KR');
  return String(v);
});
<\/script>

<template>
  <div class="card h-100">
    <div class="card-body">
      <div v-if="label" class="text-uppercase text-muted small mb-1">{{ label }}</div>
      <div class="fs-5 fw-semibold">{{ display }}</div>
    </div>
  </div>
</template>
`,wd=`<script setup>
const props = defineProps({
  body: { type: String, default: '' },
});
<\/script>

<template>
  <div class="card h-100">
    <div class="card-body">
      <pre class="mb-0" style="white-space: pre-wrap; word-break: break-word;
                                font-family: inherit; font-size: 13px; line-height: 1.6;">{{ body }}</pre>
    </div>
  </div>
</template>
`,kd=a=>`<script setup>
/**
 * ListPagedWidget — 페이지네이션 내장 목록 위젯.
 *   상위 컴포넌트가 store 의 rows / page / perPage / totalPages / total 을 전달.
 *   페이지 버튼 클릭 시 @change-page 이벤트를 emit 해서 상위가 store.fetchList 재호출.
 */
import { computed } from 'vue';

const props = defineProps({
  title: { type: String, default: '' },
  rows: { type: Array, default: () => [] },
  columns: { type: Array, default: null },
  page: { type: Number, default: 1 },
  perPage: { type: Number, default: 10 },
  totalPages: { type: Number, default: 1 },
  total: { type: Number, default: 0 },
  defaultPerPage: { type: Number, default: 10 },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  rowClickable: { type: Boolean, default: false },
});
const emit = defineEmits(['change-page', 'row-click']);

const effectiveColumns = computed(() => {
  if (props.columns && props.columns.length) return props.columns;
  const first = (props.rows || [])[0];
  if (!first || typeof first !== 'object') return [];
  return Object.keys(first)
    .filter((k) => typeof first[k] !== 'object')
    .slice(0, 6)
    .map((k) => ({ name: k, label: k }));
});

const pageWindow = computed(() => {
  const tp = Math.max(1, props.totalPages);
  const size = 10;
  let start = Math.max(1, props.page - Math.floor(size / 2));
  let end = start + size - 1;
  if (end > tp) {
    end = tp;
    start = Math.max(1, end - size + 1);
  }

  const arr = [];
  for (let i = start; i <= end; i++) {
    arr.push(i);
  }

  return arr;
});

const hasPrev = computed(() => props.page > 1);
const hasNext = computed(() => props.page < props.totalPages);

function go(page) {
  if (page < 1 || page > props.totalPages || page === props.page) {
    return;
  }

  emit('change-page', page);
}

// 일반 목록과 페이지 목록 모두 같은 행 선택 이벤트를 제공한다.
function selectRow(row) {
  if (props.rowClickable) {
    emit('row-click', row);
  }
}

const formatCell = (v) => {
  if (v == null) return '—';
  if (typeof v === 'boolean') return v ? '${a.yes}' : '${a.no}';
  if (typeof v === 'number') return v.toLocaleString();
  return String(v);
};
<\/script>

<template>
  <div class="card h-100">
    <div v-if="title" class="card-header d-flex align-items-center">
      <h3 class="card-title fs-6 fw-bold mb-0">{{ title }}</h3>
      <span v-if="total > 0" class="badge bg-secondary ms-2">${a.totalCount.replace("{n}","")}{{ total }}</span>
      <span v-if="totalPages > 1" class="text-muted small ms-auto">{{ page }} / {{ totalPages }}</span>
    </div>
    <div class="card-body p-0">
      <div v-if="loading" class="text-center text-muted py-4">
        <div class="spinner-border spinner-border-sm me-2"></div>${a.loading}
      </div>
      <div v-else-if="error" class="alert alert-danger m-3 mb-0">{{ error }}</div>
      <div v-else-if="!(rows || []).length" class="text-center text-muted py-4">${a.noData}</div>
      <div v-else class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="text-muted text-uppercase small">
            <tr><th v-for="c in effectiveColumns" :key="c.name" class="fw-semibold">{{ c.label }}</th></tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in rows" :key="row.id ?? i"
                :class="{ 'row-clickable': rowClickable }"
                :tabindex="rowClickable ? 0 : undefined"
                :role="rowClickable ? 'button' : undefined"
                @click="selectRow(row)"
                @keyup.enter="selectRow(row)">
              <td v-for="c in effectiveColumns" :key="c.name">{{ formatCell(row[c.name]) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <nav v-if="totalPages > 1" class="d-flex gap-1 justify-content-center p-2 border-top">
        <button class="btn btn-sm btn-outline-secondary" :disabled="!hasPrev" @click="go(1)">«</button>
        <button class="btn btn-sm btn-outline-secondary" :disabled="!hasPrev" @click="go(page - 1)">‹</button>
        <button v-for="p in pageWindow" :key="p"
                class="btn btn-sm"
                :class="p === page ? 'btn-primary' : 'btn-outline-secondary'"
                @click="go(p)">{{ p }}</button>
        <button class="btn btn-sm btn-outline-secondary" :disabled="!hasNext" @click="go(page + 1)">›</button>
        <button class="btn btn-sm btn-outline-secondary" :disabled="!hasNext" @click="go(totalPages)">»</button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.row-clickable { cursor: pointer; }
.row-clickable:focus-visible { outline: 2px solid var(--bs-primary, #0d6efd); outline-offset: -2px; }
</style>
`,xd=a=>`<script setup>
/**
 * QueryFormWidget — 입력값을 입력받아 상위에 @submit 이벤트로 전달.
 *   사용자 코드에서 이 이벤트를 받아 store.fetchOne(params) 를 호출.
 */
import { ref, reactive } from 'vue';

const props = defineProps({
  title: { type: String, default: '' },
  fields: { type: Array, default: () => [] },       // [{ name, label, type, required, default, placeholder }]
  submitLabel: { type: String, default: '${a.submitQuery}' },
  endpointHint: { type: String, default: '' },
});
const emit = defineEmits(['submit']);

const values = reactive({});
for (const f of (props.fields || [])) {
  values[f.name] = f.default != null ? f.default : '';
}
const localError = ref('');

function onSubmit() {
  localError.value = '';
  for (const f of (props.fields || [])) {
    if (f.required && (values[f.name] == null || values[f.name] === '')) {
      localError.value = f.label + '${a.valueRequired}';
      return;
    }
  }
  const out = {};
  for (const f of (props.fields || [])) {
    let v = values[f.name];
    if (v === '' || v == null) {
      continue;
    }

    if (f.type === 'number') {
      v = Number(v);
    } else if (f.type === 'boolean') {
      v = v === true || v === 'true';
    }

    out[f.name] = v;
  }
  emit('submit', out);
}
<\/script>

<template>
  <div class="card h-100">
    <div v-if="title || endpointHint" class="card-header d-flex align-items-center flex-wrap gap-2">
      <h3 v-if="title" class="card-title fs-6 fw-bold mb-0">{{ title }}</h3>
      <code v-if="endpointHint" class="ms-auto text-muted small px-2 py-1 bg-light rounded">{{ endpointHint }}</code>
    </div>
    <div class="card-body">
      <div class="d-flex flex-wrap gap-2 align-items-end">
        <div v-for="f in (fields || [])" :key="f.name" class="d-flex flex-column" style="min-width: 120px; flex: 1;">
          <label class="form-label small mb-1">
            <code class="small px-1 bg-primary bg-opacity-10 text-primary rounded">{{ f.label }}</code>
            <span v-if="f.required" class="text-danger">*</span>
          </label>
          <input v-if="f.type === 'number'" type="number" class="form-control form-control-sm"
                 v-model.number="values[f.name]" :placeholder="f.placeholder || ''"
                 @keyup.enter="onSubmit" />
          <select v-else-if="f.type === 'boolean'" class="form-select form-select-sm" v-model="values[f.name]">
            <option :value="true">true</option>
            <option :value="false">false</option>
          </select>
          <input v-else type="text" class="form-control form-control-sm"
                 v-model="values[f.name]" :placeholder="f.placeholder || ''"
                 @keyup.enter="onSubmit" />
        </div>
        <button class="btn btn-primary btn-sm" style="min-width: 72px;" @click="onSubmit">{{ submitLabel }}</button>
      </div>
      <div v-if="localError" class="alert alert-warning py-1 px-2 mt-2 mb-0 small">{{ localError }}</div>
    </div>
  </div>
</template>
`,$d=a=>`<script setup>
/**
 * FormDialogWidget — 버튼 + 모달 + 폼.
 *   [버튼] 클릭 → 모달 열림 → 사용자 입력 → [제출] → submitAction(params) 비동기 함수.
 *   submitAction에서 store.submitForm(method, params)를 기다리고, 성공 시 @success 이벤트로 refresh 유도.
 */
import { ref, reactive, onBeforeUnmount, useId, watch } from 'vue';
import { errorMessage } from '@/api/axios';

const props = defineProps({
  title: { type: String, default: '' },
  buttonLabel: { type: String, default: '${a.submitRun}' },
  buttonVariant: { type: String, default: 'primary' },
  dialogTitle: { type: String, default: '' },
  fields: { type: Array, default: () => [] },
  inline: Boolean,
  confirmBeforeSubmit: { type: Boolean, default: false },
  method: { type: String, default: 'POST' },
  submitAction: { type: Function, default: null },
  initialRecord: { type: Object, default: null },
});
const emit = defineEmits(['success']);
const titleId = useId();
let closeTimer = null;
let disposed = false;
// 응답을 기다리는 동안 화면을 떠나면 닫힌 대화상자를 다시 갱신하지 않는다.
onBeforeUnmount(() => {
  disposed = true;
  clearTimeout(closeTimer);
});

const open = ref(false);
const values = reactive({});
const submitting = ref(false);
const error = ref('');
const success = ref('');

function reset() {
  for (const f of (props.fields || [])) {
    values[f.name] = (f.default === '' ? null : f.default) ?? props.initialRecord?.[f.name] ?? '';
  }
  error.value = '';
  success.value = '';
}

if (props.inline) reset();
// 늦게 도착한 조회 응답이 편집 중인 입력을 덮어쓰지 않도록 한다.
watch(() => props.initialRecord, (record, previous) => {
  if (!record || (!props.inline && !open.value)) return;
  for (const field of props.fields) {
    if (field.default != null && field.default !== '') continue;
    const key = field.name;
    if (values[key] === (previous?.[key] ?? '')) values[key] = record[key] ?? '';
  }
});

function openDialog() {
  clearTimeout(closeTimer);
  reset();
  open.value = true;
}

function closeDialog() {
  if (!submitting.value) {
    open.value = false;
  }
}

async function doSubmit() {
  if (submitting.value || success.value) {
    return;
  }

  error.value = '';
  for (const f of (props.fields || [])) {
    if (f.required && (values[f.name] == null || values[f.name] === '')) {
      error.value = f.label + '${a.valueRequired}';
      return;
    }
  }
  if (props.confirmBeforeSubmit && !confirm('${a.confirmProceed}')) {
    return;
  }

  submitting.value = true;
  try {
    const out = {};
    for (const f of (props.fields || [])) {
      let v = values[f.name];
      if (v === '' || v == null) {
        continue;
      }

      if (f.type === 'number') {
        v = Number(v);
      } else if (f.type === 'boolean') {
        v = v === true || v === 'true';
      }

      out[f.name] = v;
    }
    // emit()은 비동기 결과를 반환하지 않으므로 전달받은 저장 함수를 직접 기다린다.
    if (!props.submitAction) {
      throw new Error('API 연결을 설정해 주세요.');
    }

    await props.submitAction(out);

    if (disposed) {
      return;
    }

    success.value = '${a.done}';
    emit('success');
    closeTimer = setTimeout(() => {
      if (props.inline) reset();
      else open.value = false;
    }, 600);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    submitting.value = false;
  }
}
<\/script>

<template>
  <div :class="inline ? 'w-100' : 'd-inline-block'">
    <button v-if="!inline" :class="'btn btn-' + (buttonVariant || 'primary')" @click="openDialog">{{ buttonLabel }}</button>
    <div v-if="inline || open" :role="inline ? 'group' : 'dialog'" :aria-modal="inline ? undefined : 'true'" :aria-labelledby="titleId"
         :class="inline ? '' : 'position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3'"
         :style="inline ? null : {background: 'rgba(15, 23, 42, 0.45)', zIndex: 2000}"
         @mousedown.self.prevent>
      <div class="card w-100 overflow-auto" :style="inline ? null : {maxWidth:'480px',maxHeight:'95vh'}">
        <div class="card-header d-flex justify-content-between align-items-center">
          <h5 :id="titleId" class="mb-0">{{ dialogTitle || buttonLabel }}</h5>
          <button v-if="!inline" type="button" class="btn-close" @click="closeDialog" :disabled="submitting" aria-label="Close"></button>
        </div>
        <div class="card-body">
          <div v-for="f in (fields || [])" :key="f.name" class="mb-2">
            <label class="form-label small mb-1">
              {{ f.label }} <span v-if="f.required" class="text-danger">*</span>
            </label>
            <input v-if="f.type === 'number'" type="number" class="form-control form-control-sm"
                   v-model.number="values[f.name]" :placeholder="f.placeholder || ''" />
            <select v-else-if="f.type === 'boolean'" class="form-select form-select-sm" v-model="values[f.name]">
              <option :value="true">true</option>
              <option :value="false">false</option>
            </select>
            <textarea v-else-if="f.type === 'text'" class="form-control form-control-sm" rows="3"
                      v-model="values[f.name]" :placeholder="f.placeholder || ''"></textarea>
            <input v-else type="text" class="form-control form-control-sm"
                   v-model="values[f.name]" :placeholder="f.placeholder || ''" />
          </div>
          <div v-if="error" class="alert alert-danger py-1 px-2 mt-2 mb-0 small">{{ error }}</div>
          <div v-if="success" class="alert alert-success py-1 px-2 mt-2 mb-0 small">{{ success }}</div>
        </div>
        <div class="card-footer d-flex justify-content-end gap-2">
          <button v-if="!inline" class="btn btn-sm btn-outline-secondary" @click="closeDialog" :disabled="submitting">${a.cancel}</button>
          <button :class="'btn btn-sm btn-' + (buttonVariant || 'primary')"
                  @click="doSubmit" :disabled="submitting || !!success">
            <span v-if="submitting">…</span>
            <span v-else>{{ buttonLabel }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
`,_d=String.raw`import { useEffect, useRef, useState } from 'react';
import { generatePath, useNavigate, useParams } from 'react-router';
import api, { apiUrl, requestPath, unwrapResponse, resultValue, errorMessage, isCanceled } from '@/api/axios';
import { routes, t } from '@/project';
import { screenValues } from './expressions';

function safePath(path) {
  if (!/^\/(?!\/)/.test(path) || path.includes('//') || /[\\#\s]/.test(path) || /\/(?:\.|%2e){1,2}(?:[/?]|$)/i.test(path)) {
    throw new Error(t('API 경로를 확인해 주세요.', 'Invalid API path.'));
  }
  return path;
}

const readOnly = slot => /^(GET|HEAD)$/.test(slot.method);

// 경로 자리표시자에 필요한 값만 현재 화면에서 받아 온다.
function routeValues(slot, params) {
  const values = {};
  for (const [, key] of slot.path.matchAll(/(?:\/:|\{)(\w+)/g)) {
    if (Object.hasOwn(params, key)) values[key] = params[key];
  }
  return values;
}

async function send(slot, values, signal) {
  const { url, params } = requestPath(safePath(slot.path), values);
  const { method } = slot;
  if (!/^(GET|HEAD|POST|PUT|PATCH|DELETE)$/.test(method)) throw new Error('Invalid HTTP method');
  const payload = /^(POST|PUT|PATCH)$/.test(method) ? { data: params } : { params };
  const response = await api.request({ url: safePath(url), method, ...payload, signal });
  return unwrapResponse(response);
}

function dataState(body, slot, query) {
  const data = resultValue(body, slot.resultKey);
  const candidate = Array.isArray(data) ? data : data?.rows ?? data?.items ?? data?.records ?? data?.data;
  const rows = Array.isArray(candidate) ? candidate : [];
  const currentItem = Array.isArray(candidate) ? rows[0] : data;
  const meta = Array.isArray(data) ? body : data;
  const total = Math.max(0, Number(meta?.total ?? rows.length) || 0);
  const perPage = Math.max(1, Number(meta?.perPage ?? query.perPage) || slot.perPage || 10);
  const page = Math.max(1, Number(meta?.page ?? query.page) || 1);
  const totalPages = Math.max(1, Number(meta?.totalPages) || Math.ceil(total / perPage));
  return { rows, currentItem, total, page, perPage, totalPages, data, loaded: true };
}

export function useScreen(plan) {
  const params = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState({});
  const [search, setSearch] = useState('');
  const active = useRef(false);
  const reads = useRef(new Map());
  const writes = useRef(new Map());
  const queries = useRef(new Map());
  const widgets = plan.rows.flatMap(row => row.widgets);

  function update(key, patch) {
    if (active.current) setData(previous => ({ ...previous, [key]: { ...previous[key], ...patch } }));
  }

  async function read(key, values = {}) {
    const slot = plan.slots[key];
    if (!slot || !readOnly(slot)) return;
    const query = { ...(slot.perPage ? { page: 1, perPage: slot.perPage } : {}), ...routeValues(slot, params), ...values };
    // 연속 조회 중에는 가장 최근 요청만 화면을 바꿀 수 있다.
    reads.current.get(key)?.abort();
    const controller = new AbortController();
    reads.current.set(key, controller);
    queries.current.set(key, query);
    update(key, { loading: true, error: '' });
    try {
      const body = await send(slot, query, controller.signal);
      if (!controller.signal.aborted) update(key, dataState(body, slot, query));
    } catch (cause) {
      if (!controller.signal.aborted && !isCanceled(cause)) update(key, { error: errorMessage(cause) });
    } finally {
      if (reads.current.get(key) === controller) {
        reads.current.delete(key);
        update(key, { loading: false });
      }
    }
  }

  const refresh = key => read(key, queries.current.get(key));
  const page = (key, number) => read(key, { ...queries.current.get(key), page: number });

  // 라우터가 경로별로 새 화면을 만든다. 저장용 API는 화면 진입 시 실행하지 않는다.
  useEffect(() => {
    active.current = true;
    const cleanups = [];
    for (const [key, slot] of Object.entries(plan.slots)) {
      if (!slot.auto || !readOnly(slot)) continue;
      const initial = routeValues(slot, params);
      const required = (slot.queryFields || []).filter(field => field.required);
      if (required.some(field => !initial[field.name])) continue;
      try {
        requestPath(slot.path, initial);
      } catch {
        continue; // 경로 값을 입력할 때까지 기다린다.
      }
      read(key, initial);
      if (!slot.streamPath) continue;
      try {
        const stream = new EventSource(apiUrl(safePath(slot.streamPath)), { withCredentials: true });
        let timer;
        stream.onopen = () => update(key, { connected: true });
        stream.onerror = () => update(key, { connected: false });
        stream.addEventListener('change', () => {
          timer ??= setTimeout(() => { timer = null; refresh(key); }, 250);
        });
        cleanups.push(() => { clearTimeout(timer); stream.close(); });
      } catch (cause) {
        update(key, { error: errorMessage(cause) });
      }
    }
    return () => {
      active.current = false;
      cleanups.forEach(stop => stop());
      for (const controller of [...reads.current.values(), ...writes.current.values()]) controller.abort();
      reads.current.clear();
      writes.current.clear();
    };
    // AppRoutes의 key가 바뀔 때 화면은 재생성된다. 현재 경로에서 부모만
    // 다시 렌더링된 경우에는 입력한 검색 조건으로 다시 조회하지 않는다.
  }, [plan]);

  function follow(action, row = {}) {
    const target = routes[action?.target];
    if (!target?.path) throw new Error(t('이동할 화면이 없습니다.', 'Screen not found.'));
    const values = Object.fromEntries(Object.entries(action.params || {}).map(([key, ref]) => {
      const match = /^row\.([\w$]+)$/.exec(ref);
      const value = match ? row?.[match[1]] : ref;
      if (value === '.' || value === '..') throw new Error(t('경로 값을 확인하세요.', 'Invalid path value.'));
      return [key, value == null ? null : String(value)];
    }));
    navigate(generatePath(target.path, values));
  }

  async function submit(widget, values) {
    const { key, config, action } = widget;
    if (widget.kind === 'button' && action.action === 'navigate') return follow(action, params);
    const slot = plan.slots[key];
    if (!slot) throw new Error(t('연결된 API가 없습니다.', 'No API is connected.'));
    if (readOnly(slot)) return read(key, values);
    if (writes.current.has(key)) throw new Error(t('저장 중입니다.', 'Saving…'));
    const controller = new AbortController();
    writes.current.set(key, controller);
    update(key, { saving: true });
    try {
      const input = { ...values, ...routeValues(slot, params) };
      const body = await send(slot, input, controller.signal);
      if (controller.signal.aborted) return;
      update(key, dataState(body, slot, values));
      // 입력이 끝난 뒤 마지막 검색 조건과 페이지로 목록을 다시 읽는다.
      const target = widgets.find(w => w.id === config.refreshTargetWidgetId);
      const keys = target?.key ? [target.key] : Array.from(queries.current.keys());
      await Promise.all(keys.filter(k => readOnly(plan.slots[k])).map(k => {
        // 삭제한 자료의 상세 API를 재호출하면 정상 삭제 직후 404가 된다.
        const source = plan.slots[k];
        if (slot.method === 'DELETE' && /[{:]/.test(source.path) &&
            requestPath(source.path, queries.current.get(k)).url === requestPath(slot.path, input).url) {
          reads.current.get(k)?.abort();
          queries.current.delete(k);
          update(k, { ...dataState(null, source, {}), loading: false, error: '' });
          return;
        }
        return refresh(k);
      }));
    } finally {
      writes.current.delete(key);
      update(key, { saving: false });
    }
  }

  const values = screenValues(plan, widgets, data, params);
  return { t, params, data, values, search, setSearch, submit, follow, page, refresh, slots: plan.slots };
}
`,Cd=String.raw`import { parse } from 'acorn';
import { t } from '@/project';

function field(value, key) {
  return value != null && Object.hasOwn(value, key) && !['constructor', 'prototype', '__proto__'].includes(key)
    ? value[key] : undefined;
}

const arithmetic = new Map([
  ['+', (a, b) => a + b], ['-', (a, b) => a - b], ['*', (a, b) => a * b],
  ['/', (a, b) => a / b], ['%', (a, b) => a % b], ['>', (a, b) => a > b],
  ['<', (a, b) => a < b], ['>=', (a, b) => a >= b], ['<=', (a, b) => a <= b],
  ['===', (a, b) => a === b], ['!==', (a, b) => a !== b],
]);

// 수식에서 전역 객체, 임의 메서드, 대입문을 사용할 수 없다.
function expression(source, scope) {
  const invalid = () => { throw new Error(t('지원하지 않는 계산식입니다.', 'Unsupported expression.')); };
  if (typeof source !== 'string' || source.length > 2000) return invalid();
  const program = parse(source, { ecmaVersion: 2022, allowReturnOutsideFunction: true });
  const statement = program.body[0];
  if (program.body.length !== 1) return invalid();
  let budget = 50000;
  function value(node, vars) {
    if (!node || --budget < 0) return invalid();
    const next = child => value(child, vars);
    switch (node.type) {
      case 'Literal':
        if (node.regex || node.bigint) return invalid();
        return node.value;
      case 'Identifier':
        return vars.has(node.name) ? vars.get(node.name) : invalid();
      case 'ChainExpression':
        return next(node.expression);
      case 'MemberExpression':
        return field(next(node.object), node.computed ? next(node.property) : node.property.name);
      case 'BinaryExpression': {
        const op = arithmetic.get(node.operator);
        return op ? op(next(node.left), next(node.right)) : invalid();
      }
      case 'ConditionalExpression':
        return next(node.test) ? next(node.consequent) : next(node.alternate);
      case 'LogicalExpression':
        if (node.operator === '&&') return next(node.left) && next(node.right);
        if (node.operator === '||') return next(node.left) || next(node.right);
        return next(node.left) ?? next(node.right);
      case 'UnaryExpression':
        if (node.operator === '!') return !next(node.argument);
        if (node.operator === '-') return -next(node.argument);
        if (node.operator === '+') return +next(node.argument);
        return invalid();
      case 'CallExpression': {
        if (node.callee.type === 'Identifier' && node.callee.name === 'Number') return Number(next(node.arguments[0]));
        const { object, property, computed } = node.callee;
        const method = property?.name;
        const fn = node.arguments[0];
        if (computed || !['filter', 'map', 'reduce', 'find', 'every', 'some'].includes(method) ||
            fn?.type !== 'ArrowFunctionExpression' || !fn.params.every(p => p.type === 'Identifier')) return invalid();
        const rows = next(object);
        if (!Array.isArray(rows)) return invalid();
        const callback = (...args) => {
          const locals = new Map(vars);
          fn.params.forEach((arg, i) => locals.set(arg.name, args[i]));
          return value(fn.body, locals);
        };
        return method === 'reduce' ? rows.reduce(callback, next(node.arguments[1])) : rows[method](callback);
      }
      default: return invalid();
    }
  }
  return value(statement.type === 'ReturnStatement' ? statement.argument : statement.expression, scope);
}

function aggregate(input, source, functions) {
  const rows = Array.isArray(input) ? input : [];
  const read = item => field(item, source.field);
  const numbers = rows.map(row => Number(read(row)) || 0);
  const sum = numbers.reduce((a, b) => a + b, 0);
  switch (source.op) {
    case 'sum': return sum;
    case 'avg': return rows.length ? sum / rows.length : 0;
    case 'min': return numbers.length ? numbers.reduce((a, b) => Math.min(a, b)) : 0;
    case 'max': return numbers.length ? numbers.reduce((a, b) => Math.max(a, b)) : 0;
    case 'filterCount': return rows.filter(row => String(read(row)) === String(source.value)).length;
    case 'pluck': return read(input);
    case 'custom': {
      const fn = functions.find(f => f.name === source.fnName);
      return fn && expression(fn.body, new Map([[fn.params?.[0], input]]));
    }
    default: return rows.length;
  }
}

export function screenValues(plan, widgets, data, params) {
  const vars = new Map([['props', params], ['param', params]]);
  const values = new Map();
  for (const [key, slot] of Object.entries(data)) {
    for (const [name, value] of Object.entries(slot)) {
      vars.set(key + name[0].toUpperCase() + name.slice(1), { value });
    }
  }
  for (const widget of widgets) {
    const slot = data[widget.key] || {};
    const src = widget.source;
    const list = ['list', 'listPaged', 'chart', 'timeline', 'calendar'].includes(widget.kind);
    const input = src.stateName ? field(slot, src.stateName) : list ? slot.rows : slot.currentItem;
    try {
      const output = src.type === 'storeCompute' ? aggregate(input, src, plan.customFns) : input;
      if (widget.autoName) vars.set(widget.autoName, output ?? (list ? [] : null));
      values.set(widget.id, output);
    } catch {
      values.set(widget.id, t('계산식을 확인하세요.', 'Check the expression.'));
    }
  }
  for (const variable of plan.customVars) {
    try {
      vars.set(variable.name, expression(variable.expression, vars));
    } catch {
      vars.set(variable.name, t('계산식을 확인하세요.', 'Check the expression.'));
    }
  }
  for (const widget of widgets) {
    if (widget.source.type === 'customVar') values.set(widget.id, vars.get(widget.source.varName));
  }
  return values;
}
`,Sd=String.raw`import { useRef, useState } from 'react';
import { t } from '@/project';
import { errorMessage } from '@/api/axios';

function Field({ field, routeValue, initialValue }) {
  const { name, required, type, placeholder } = field;
  const fallback = routeValue ?? (field.default === '' ? null : field.default) ?? initialValue ?? '';
  const props = { name, required: Boolean(required), placeholder, defaultValue: String(fallback) };
  const options = type === 'boolean' ? ['true', 'false'] : field.options;
  const inputType = ['number','password','email','date','time','datetime-local','tel','url'].includes(type) ? type : 'text';
  return (
    <label>
      {field.label || name}{required && <span className="text-danger"> *</span>}
      {Array.isArray(options) ? (
        <select className="form-select mt-1" {...props}>
          <option value="">{t('선택', 'Select')}</option>
          {options.map(option => (
            <option key={option.value ?? option} value={String(option.value ?? option)}>{option.label ?? String(option)}</option>
          ))}
        </select>
      ) : type === 'textarea' || type === 'json' ? (
        <textarea className="form-control mt-1" {...props} />
      ) : (
        <input className="form-control mt-1" type={inputType} step={inputType === 'number' ? 'any' : undefined} {...props} />
      )}
    </label>
  );
}

function formValues(form, fields) {
  const values = new FormData(form);
  const output = Object.create(null);
  for (const { name, type } of fields) {
    if (!name || ['__proto__', 'constructor', 'prototype'].includes(name)) continue;
    const value = values.get(name);
    if (value == null || value === '') continue;
    if (type === 'number') output[name] = Number(value);
    else if (type === 'boolean') output[name] = value === 'true';
    else if (type === 'json') output[name] = JSON.parse(value);
    else output[name] = value;
  }
  return output;
}

export function buttonColor(name) {
  return ['primary','secondary','danger','warning','success','info','light','dark'].includes(name) ? name : 'primary';
}

export default function Fields({ widget, screen }) {
  const { kind, title, config, key } = widget;
  const { fields = [] } = config;
  const slot = screen.slots[key];
  const initial = screen.data[widget.initialKey]?.currentItem;
  const query = kind === 'queryForm';
  const modal = kind === 'formDialog';
  const submitLabel = config.submitLabel || config.buttonLabel || (query ? t('조회', 'Search') : t('저장', 'Save'));
  const variant = 'btn btn-' + buttonColor(config.buttonVariant);
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    setError('');
    setDone(false);
    try {
      const values = formValues(form, fields);
      const confirm = config.confirmBeforeSubmit || slot?.method === 'DELETE';
      if (confirm && !window.confirm(t('입력한 내용으로 진행할까요?', 'Continue with these values?'))) return;
      setBusy(true);
      await screen.submit(widget, values);
      if (modal) {
        dialog.current?.close();
        form.reset();
      }
      if (!query) setDone(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  const form = (
    <form onSubmit={submit}>
      {config.endpointHint && <p className="text-secondary">{config.endpointHint}</p>}
      <div className="field-grid">
        {fields.map(field => <Field field={field} key={field.name} routeValue={screen.params[field.name]}
          initialValue={initial?.[field.name]} />)}
      </div>
      {error && <p role="alert" className="mt-2 text-danger">{error}</p>}
      <div className="d-flex justify-content-end gap-2 mt-3">
        {modal && <button type="button" className="btn btn-light" disabled={busy} onClick={() => dialog.current.close()}>{t('취소', 'Cancel')}</button>}
        <button type="submit" className={variant} disabled={busy || screen.data[key]?.saving}>{submitLabel}</button>
      </div>
    </form>
  );

  return <>
    {modal ? <>
      <button type="button" className={variant} onClick={() => { setError(''); setDone(false); dialog.current.showModal(); }}>
        {config.buttonLabel || title || submitLabel}
      </button>
      <dialog ref={dialog} aria-label={config.dialogTitle || title || submitLabel} onCancel={e => busy && e.preventDefault()}>
        <h2 className="mb-3">{config.dialogTitle || title || submitLabel}</h2>
        {form}
      </dialog>
    </> : form}
    {done && <span role="status" className="ms-2 text-success">{t('처리했습니다.', 'Done.')}</span>}
  </>;
}
`,Ad=String.raw`import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { t, home, routes } from '@/project';
import { errorMessage } from '@/api/axios';
import Fields, { buttonColor } from './Fields';

const Markdown = lazy(() => import('react-markdown'));

export function rowStyle(style) {
  // flex의 gap을 더하면 12칸을 초과한다. Bootstrap의 거터로 여백을 설정한다.
  const gap = Math.min(240, Math.max(0, Number(style.gap ?? 16))) + 'px';
  return {
    '--bs-gutter-x': gap, '--bs-gutter-y': gap,
    padding: Number(style.padding) || 0, backgroundColor: style.bgColor,
  };
}

export function ScreenHeader({ plan }) {
  const { kind, title, subtitle } = plan.header;
  if (kind === 'none') return null;
  return (
    <header className={'mb-3 pb-2 border-bottom ' + (kind === 'stat-hero' ? 'stat-hero rounded-3' : '')}>
      {kind === 'crumbs' && <Link to={home}>{t('홈', 'Home')}</Link>}
      <h1 className="h4">{title || plan.title}</h1>
      {subtitle && <p className="mb-0">{subtitle}</p>}
      {kind === 'tabs' && <nav className="nav nav-tabs mt-2">
        {Object.values(routes).filter(page => !page.path.includes(':')).map(page =>
          <NavLink key={page.id} to={page.path} className="nav-link" end>{page.label}</NavLink>)}
      </nav>}
    </header>
  );
}

function text(value, format) {
  if (value === undefined || value === null) return '—';
  if (typeof value === 'object') return JSON.stringify(value);
  if (format === 'percent') return (Number(value) * 100).toFixed(1) + '%';
  if (format === 'currency') return '₩' + Number(value).toLocaleString('ko-KR');
  if (format === 'number' && Number.isFinite(Number(value))) return Number(value).toLocaleString();
  return String(value);
}

function columns(fields, record) {
  const entries = fields?.length ? fields : Object.keys(record || {});
  return entries.map(field => typeof field === 'string' ? { name: field, label: field } : field);
}

function Table({ rows, widget, screen, state, follow }) {
  const { key, config, kind } = widget;
  const paged = kind === 'listPaged';
  const perPage = state.perPage || Number(config.perPage) || 10;
  const page = state.page || 1;
  const local = paged && rows.length > perPage;
  const total = local ? rows.length : state.total ?? rows.length;
  const pages = local ? Math.ceil(total / perPage) : state.totalPages || 1;
  const offset = local ? (page - 1) * perPage : 0;
  const visible = rows.slice(offset, offset + (paged ? perPage : Number(config.maxRows) || 5));
  const fields = columns(config.columns, rows[0]);
  return <>
    <div className="table-responsive">
      <table className={'table table-sm align-middle' + (follow ? ' table-hover' : '')}>
        <thead><tr>{fields.map(f => <th key={f.name} scope="col">{f.label || f.name}</th>)}</tr></thead>
        <tbody>{visible.map((row, i) => (
          <tr key={row?.id ?? i} tabIndex={follow ? 0 : undefined}
            onClick={follow && (() => follow(row))}
            onKeyDown={follow && (e => {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); follow(row); }
            })}>
            {fields.map(f => <td key={f.name}>{text(row?.[f.name], f.format)}</td>)}
          </tr>
        ))}</tbody>
      </table>
    </div>
    {paged && <div className="d-flex flex-wrap align-items-center justify-content-end gap-2">
      <span>{t('전체', 'Total')} {total}</span>
      <button className="btn btn-outline-secondary" disabled={page <= 1 || state.loading}
        onClick={() => screen.page(key, page - 1)}>{t('이전', 'Previous')}</button>
      <span>{page} / {pages}</span>
      <button className="btn btn-outline-secondary" disabled={page >= pages || state.loading}
        onClick={() => screen.page(key, page + 1)}>{t('다음', 'Next')}</button>
    </div>}
  </>;
}

function Chart({ rows, config, title }) {
  const canvas = useRef(null);
  const [failure, setFailure] = useState('');
  useEffect(() => {
    if (!rows.length) return;
    let chart;
    let stopped = false;
    async function draw() {
      const { default: ChartJS } = await import('chart.js/auto');
      if (stopped) return;
      const type = ['line', 'pie', 'doughnut', 'bar'].includes(config.chartType) ? config.chartType : 'bar';
      const keys = Object.keys(rows[0] || {});
      const label = config.labelField || keys.find(k => typeof rows[0][k] === 'string');
      const measure = config.valueField || keys.find(k => k !== 'id' && typeof rows[0][k] === 'number') || keys[1];
      chart = new ChartJS(canvas.current, {
        type,
        data: {
          labels: rows.map((r, i) => r?.[label] ?? i + 1),
          datasets: [{ label: title || measure, data: rows.map(r => Number(r?.[measure]) || 0) }],
        },
        options: { responsive: true, maintainAspectRatio: false },
      });
    }
    draw().catch(cause => { if (!stopped) setFailure(errorMessage(cause)); });
    return () => { stopped = true; chart?.destroy(); };
  }, [rows, config, title]);
  return <div style={{ height: 240 }}>{failure || <canvas ref={canvas} aria-label={title} role="img" />}</div>;
}

${ga}
function Calendar({ rows, config, follow }) {
  const [month, setMonth] = useState(null);
  const model = calendarMonth(rows, config, month);
  const weekdays = t('일 월 화 수 목 금 토', 'Sun Mon Tue Wed Thu Fri Sat').split(' ');
  return <>
    <div className="d-flex justify-content-between align-items-center mb-2">
      <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={t('이전 달', 'Previous month')}
        onClick={() => setMonth(model.key - 1)}>‹</button>
      <strong aria-live="polite">{model.title}</strong>
      <button type="button" className="btn btn-sm btn-outline-secondary" aria-label={t('다음 달', 'Next month')}
        onClick={() => setMonth(model.key + 1)}>›</button>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
      {weekdays.map(day => <div key={day} className="text-center small text-secondary">{day}</div>)}
      {model.days.map((cell, i) => <div key={i} className="small border-top p-1" style={{ minHeight: '3.6rem' }}>
        {cell && <>
          <span className={cell.today ? 'badge text-bg-primary' : ''}>{cell.day}</span>
          {cell.events.map((event, j) => (
            <div key={j} className="rounded bg-primary-subtle mt-1 p-1">
              {follow ? <button type="button" className="btn btn-link text-start p-0" onClick={() => follow(event.row)}>{event.label}</button> : event.label}
            </div>
          ))}
        </>}
      </div>)}
    </div>
  </>;
}

export function Widget({ widget, screen }) {
  const { key, title, kind, style, config, action } = widget;
  const [problem, setProblem] = useState('');
  const state = screen.data[key] || {};
  const value = screen.values.get(widget.id);
  const slot = screen.slots[key];
  const follow = action.action === 'navigate' ? row => {
    try { screen.follow(action, row); } catch (cause) { setProblem(errorMessage(cause)); }
  } : undefined;

  function body() {
    if (kind === 'fileTransfer') return <FileTransferWidget config={config} />;
    if (['form', 'formDialog', 'queryForm'].includes(kind)) return <Fields widget={widget} screen={screen} />;
    if (kind === 'button') return (
      <button className={'btn btn-' + buttonColor(config.variant)} disabled={state.saving}
        onClick={() => {
          setProblem('');
          if (slot?.method === 'DELETE' && !follow && !window.confirm(t('삭제할까요?', 'Delete?'))) return;
          screen.submit(widget, {}).catch(cause => setProblem(errorMessage(cause)));
        }}>{title || config.label}</button>
    );
    if (kind === 'search') return <input type="search" className="form-control" placeholder={config.placeholder}
      aria-label={title || t('검색', 'Search')} value={screen.search} onChange={e => screen.setSearch(e.target.value)} />;
    if (kind === 'markdown') return <Suspense fallback={null}><Markdown skipHtml>{config.body || ''}</Markdown></Suspense>;
    if (kind === 'image') {
      const src = config.src || config.url || value;
      const allowed = typeof src === 'string' && /^(?:https?:\/\/|\/(?!\/)|(?:\.\/)?assets\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(src);
      return allowed ? <img src={src} loading="lazy" referrerPolicy="no-referrer" alt={config.alt || title} /> : <span>{config.alt}</span>;
    }
    if (kind === 'progress') {
      const max = Math.max(1, Number(config.max) || 100);
      return <><progress aria-label={title} className="w-100" max={max} value={Number(value) || 0} />{text(value)} / {max}</>;
    }
    if (kind === 'stat') return <strong className={'fs-3 text-' + buttonColor(config.color)}>{text(value, config.format)}</strong>;
    if (kind === 'detail' && value && typeof value === 'object') return (
      <dl className="row m-0">{columns(config.fields, value).map(f => (
        <div key={f.name} className="col-sm-6 py-1">
          <dt>{f.label || f.name}</dt><dd>{text(value[f.name], f.format)}</dd>
        </div>
      ))}</dl>
    );
    if (['list', 'listPaged', 'timeline', 'chart', 'calendar'].includes(kind)) {
      const source = Array.isArray(value) ? value : state.rows || [];
      const term = screen.search.trim().toLocaleLowerCase();
      const rows = term ? source.filter(row => text(row).toLocaleLowerCase().includes(term)) : source;
      if (kind === 'calendar') return <Calendar rows={rows} config={config} follow={follow} />;
      if (!rows.length && !state.loading) return <span className="text-secondary">{t('데이터가 없습니다.', 'No data.')}</span>;
      if (kind === 'chart') return <Chart rows={rows} config={config} title={title} />;
      if (kind === 'timeline') return <ol>{rows.map((row, i) => {
        const label = text(row?.[config.labelField || 'title'] ?? row?.name ?? row);
        const when = row?.[config.timeField || 'date'];
        return <li key={row?.id ?? i}>
          {when && <time className="d-block small text-secondary">{text(when)}</time>}
          {follow ? <button className="btn btn-link" onClick={() => follow(row)}>{label}</button> : label}
        </li>;
      })}</ol>;
      return <Table {...{ rows, widget, screen, state, follow }} />;
    }
    return <span>{text(value, config.format)}</span>;
  }

  const shadow = style.shadow === 'md' ? ' shadow' : style.shadow === 'sm' ? ' shadow-sm' : '';
  return (
    <article className={'panel' + shadow} aria-busy={state.loading || state.saving}
      style={{ minHeight: Number(style.height) || undefined, padding: style.padding ?? 16,
        backgroundColor: style.bgColor, border: style.border === false ? 'none' : undefined }}>
      {title && !['button', 'formDialog'].includes(kind) && <h2>{title}</h2>}
      {slot?.streamPath && <small>{state.connected ? t('실시간 연결', 'Live') : t('연결 중…', 'Connecting…')}</small>}
      {state.loading && <div role="status">{t('조회 중…', 'Loading…')}</div>}
      {(problem || state.error) && <p role="alert" className="text-danger">{problem || state.error}</p>}
      {body()}
    </article>
  );
}
`,Pd=String.raw`import { NavLink, Link } from 'react-router';
import { appName, home, layout, routes, t } from '@/project';
import { Session } from './components/Auth';
import AppRoutes from './router';

const { kind = 'sidebar-left', title = {}, sidebar = {}, mainArea = {} } = layout;
const side = kind.startsWith('sidebar-') || kind === 'top-and-side';
const top = !side || kind === 'top-and-side';
const dark = ['sidebar-dark', 'sidebar-both'].includes(kind);

function Menu({ horizontal = false }) {
  const items = sidebar.items?.length ? sidebar.items : Object.values(routes);
  return (
    <nav className={horizontal ? 'menu menu-top' : 'menu menu-side'} aria-label={t('화면 목록', 'Pages')}>
      {items.map((item, i) => {
        const path = item.path?.replace(/\/:\w+\?/g, '') || '/';
        if (!/^\/(?!\/)/.test(path) || /[\\:{}]/.test(path)) return null;
        return (
          <NavLink key={i} to={path} end>
            {item.icon && <i className={'bi ' + item.icon} aria-hidden="true" />}
            {item.label || path}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function App() {
  const name = title.text || appName;
  const colors = {
    backgroundColor: sidebar.bgColor || (dark ? '#15243b' : '#fff'),
    color: sidebar.fgColor || (dark ? '#eef4ff' : '#17243b'),
    '--active': sidebar.activeBg || '#174a9a',
    width: Math.min(360, Math.max(160, Number(sidebar.width) || 220)),
  };
  const sidebarPanel = (
    <aside style={colors}>
      {sidebar.brand && <h2 className="h5 p-3">{sidebar.brand}</h2>}
      <Menu />
    </aside>
  );
  return (
    <Session>
      {account => (
        <div className="shell" data-layout-kind={kind}>
          <header className="app-title" style={{
            color: title.fgColor, backgroundColor: title.bgColor,
            minHeight: Math.max(40, Number(title.height) || 60),
          }}>
            <Link className="brand" to={home}>
              {title.logoUrl && /^(?:https?:\/\/|\/(?!\/)|\.?\/?assets\/)/i.test(title.logoUrl) &&
                <img height="36" alt="" src={title.logoUrl} referrerPolicy="no-referrer" />}
              {name}
            </Link>
            {top && <Menu horizontal />}
            {account}
          </header>
          {kind === 'hero-landing' && <section className="hero"><h1>{name}</h1></section>}
          <div className="workspace">
            {side && kind !== 'sidebar-right' && sidebarPanel}
            <main style={{ backgroundColor: mainArea.bgColor, padding: mainArea.padding ?? 16 }}>
              <AppRoutes />
            </main>
            {kind === 'sidebar-right' && sidebarPanel}
            {kind === 'sidebar-both' && (
              <aside className="outline">
                {Object.values(routes).filter(page => !page.path.includes(':')).map(page =>
                  <Link key={page.id} to={page.path}>{page.label}</Link>)}
              </aside>
            )}
          </div>
        </div>
      )}
    </Session>
  );
}
`,Td=String.raw`import { useEffect, useState, useSyncExternalStore } from 'react';
import api, {
  errorMessage, getAccessToken, onAccessTokenChange,
  refreshAccessToken, setAccessToken, unwrapResponse,
} from '@/api/axios';
import { t, appName } from '@/project';

const enabled = import.meta.env.VITE_AUTH_ENABLED === 'true';

export function Session({ children }) {
  // 공통 클라이언트가 토큰을 갱신하거나 지운 경우에도 로그인 상태를 동기화한다.
  const token = useSyncExternalStore(onAccessTokenChange, getAccessToken);
  const [ready, setReady] = useState(!enabled);
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [codes, setCodes] = useState([]);
  const stage = challenge?.nextAction;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    async function restore() {
      try {
        if (await refreshAccessToken()) {
          const data = unwrapResponse(await api.get('/api/auth/me', { signal: controller.signal }));
          if (!controller.signal.aborted) setUser(data?.user ?? data);
        }
      } catch {
        if (!controller.signal.aborted) setAccessToken(null);
      } finally {
        if (!controller.signal.aborted) setReady(true);
      }
    }
    restore();
    return () => controller.abort();
  }, []);

  async function login(event) {
    event.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    if (stage) {
      body.action = stage === 'enroll_mfa' ? 'begin_enrollment' : stage;
      body.challengeToken = challenge.challengeToken;
    }
    setBusy(true);
    setError('');
    try {
      const data = unwrapResponse(await api.post(stage ? '/api/auth/continue' : '/api/auth/login', body));
      if (data?.recoveryCodes?.length) setCodes(data.recoveryCodes);
      if (data?.accessToken) {
        setChallenge(null);
        setUser(data.user);
        setAccessToken(data.accessToken);
      } else if (data?.challengeToken) {
        setChallenge(data);
      } else {
        throw new Error(t('로그인 응답을 확인하세요.', 'Invalid login response.'));
      }
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      await api.post('/api/auth/logout');
    } catch {
      setError(t('서버 로그아웃 여부를 확인할 수 없습니다.', 'Could not confirm server logout.'));
    } finally {
      setAccessToken(null);
      setUser(null);
      setBusy(false);
    }
  }

  if (!enabled) return children(null);
  if (!ready) return <p role="status">{t('로그인 확인 중…', 'Restoring session…')}</p>;
  if (codes.length) return (
    <section className="session-box">
      <h1 className="h4">{t('복구 코드를 안전하게 보관하세요.', 'Save your recovery codes.')}</h1>
      <pre>{codes.join('\n')}</pre>
      <button className="btn btn-primary" onClick={() => setCodes([])}>{t('확인', 'OK')}</button>
    </section>
  );
  if (token) return children(
    <div className="d-flex align-items-center gap-2">
      <span>{user?.name || user?.username}</span>
      <button onClick={logout} disabled={busy} className="btn btn-outline-secondary">{t('로그아웃', 'Sign out')}</button>
    </div>,
  );
  return (
    <form key={stage || 'login'} className="session-box" onSubmit={login}>
      <h1 className="h4">{appName}</h1>
      {!stage && <>
        <label>{t('아이디', 'Username')}<input className="form-control" name="username" autoComplete="username" required /></label>
        <label>{t('비밀번호', 'Password')}<input className="form-control" name="password" type="password" autoComplete="current-password" required /></label>
      </>}
      {stage === 'change_password' && <label>{t('새 비밀번호', 'New password')}<input className="form-control" name="newPassword" type="password" autoComplete="new-password" required /></label>}
      {stage === 'enroll_mfa' && <label>{t('등록 코드', 'Enrollment ticket')}<input className="form-control" name="enrollmentTicket" required /></label>}
      {challenge?.secret && <p>{t('인증 앱 등록 키', 'Authenticator key')} <code>{challenge.secret}</code></p>}
      {['confirm_mfa', 'verify_mfa'].includes(stage) && (
        <label>{t('6자리 인증번호', 'Six-digit code')}<input className="form-control" name="otp" inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" required /></label>
      )}
      {error && <p role="alert" className="text-danger">{error}</p>}
      <button className="btn btn-primary" disabled={busy}>{stage ? t('계속', 'Continue') : t('로그인', 'Sign in')}</button>
      {stage && <button type="button" disabled={busy} className="btn btn-light" onClick={() => { setChallenge(null); setError(''); }}>{t('취소', 'Cancel')}</button>}
    </form>
  );
}
`,Ed=String.raw`body { margin: 0; font-family: system-ui, "Malgun Gothic", sans-serif; background: #f4f7fb; color: #172338; }
.shell, .workspace, .menu, .app-title, .brand, .session-box, .outline { display: flex; }
.shell, .menu-side, .session-box, .outline { flex-direction: column; }
.shell { min-height: 100dvh; }
.workspace, main { flex: 1; min-width: 0; }
.app-title, .brand { align-items: center; gap: .75rem; }
.app-title { padding: .65rem 1.25rem; background: white; border-bottom: 1px solid #e4e9f1; flex-wrap: wrap; }
.brand { margin-right: auto; font-size: 1.2rem; font-weight: 700; color: inherit; text-decoration: none; }
.menu { padding: .7rem; gap: .25rem; }
.menu-top { flex-wrap: wrap; padding: 0; }
.menu a, .outline a { color: inherit; padding: .65rem .8rem; text-decoration: none; border-radius: .6rem; display: flex; gap: .55rem; align-items: center; }
.menu a:hover { background: #8195b225; }
.menu a.active { background: var(--active, #164c99); color: white; font-weight: 600; }
.hero, .stat-hero { color: white; background: linear-gradient(115deg,#112f5b,#2465a7); padding: 2rem; }
.outline { padding: 1rem; background-color: white; }
.designer-view { min-width: 0; margin: auto; }
[data-layout-kind="card-grid"] main { max-width: 1440px; margin: 0 auto; width: 100%; }
[data-layout-kind="split-panel"] .designer-view { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 1rem; }
[data-layout-kind="split-panel"] .designer-view > header { grid-column: 1 / -1; }
.panel { border: 1px solid #dde4ee; border-radius: 1rem; height: 100%; background: white; overflow-wrap: anywhere; }
.panel h2 { font-size: 1.05rem; font-weight: 650; }
.panel img, .panel canvas { max-width: 100%; }
.panel .table-responsive { overscroll-behavior-x: contain; }
tr[tabindex] { cursor: pointer; }
button:focus-visible, a:focus-visible, tr:focus-visible { outline: 3px solid #377ddb; outline-offset: 2px; }
.session-box { max-width: min(90vw, 25rem); margin: 12vh auto; background: white; border-radius: 1rem; padding: 1.5rem; gap: 1rem; }
.field-grid { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr)); }
dialog { width: min(30rem, 94vw); max-height: 90dvh; border-radius: 1rem; border: none; color: inherit; padding: 1.5rem; }
dialog::backdrop { background: #0f203b71; }
@media (max-width: 767.98px) {
  .workspace { flex-direction: column; }
  .workspace > aside { width: 100% !important; order: -1; }
  .workspace > .outline { display: none; }
  .menu-side, .menu-top { flex-direction: row; overflow-x: auto; white-space: nowrap; }
  .workspace main { padding: .8rem !important; }
  [data-layout-kind="split-panel"] .designer-view { display: block; }
}
`,le=(a,s,t="scaffold")=>({path:a,content:s,source:t}),Ne=a=>JSON.stringify(a,(s,t)=>["__proto__","prototype","constructor"].includes(s)?void 0:t,2).replace(/[<>\u2028\u2029]/g,s=>"\\u"+s.charCodeAt(0).toString(16).padStart(4,"0")),st=(a,s)=>Object.fromEntries(s.filter(t=>(a==null?void 0:a[t])!=null).map(t=>[t,a[t]])),zt=a=>JSON.stringify([String(a.method||"GET").toUpperCase(),a.path,a.resultKey||null]),Bt=a=>({method:a.method.toUpperCase(),path:a.endpointPath,resultKey:a.resultKey,...a.realtime&&a.streamPath?{streamPath:a.streamPath}:{}});function Nd(a){const s=new Set;return(a.screens||[]).filter(t=>t.kind==="composite").map((t,r)=>{const d=String(t.path||"/").replace(/\/\{(\w+)\}/g,"/:$1"),n=Be({...t,path:d});if(!/^\/(?!\/)/.test(n)||/[\\#\x00-\x1f*]/.test(n)||n.split("/").some(m=>[".",".."].includes(m)))throw new Error("화면 경로를 확인해 주세요. "+n);const u=We(t).replace(/[^A-Za-z0-9_]/g,"").replace(/View$/,"").slice(0,64),f=/^[A-Za-z]/.test(u)?u:"Screen"+r;let y=f+"View";for(let m=2;s.has(y.toLowerCase());m++)y=f+m+"View";return s.add(y.toLowerCase()),{...t,route:n,name:y,id:t.id??"screen"+r}})}function Rd(a,s,t){var y,m;const r=new Map(ya(a).map(l=>[l.widgetId,l.name])),d=Object.create(null),n=(a.rows||[]).map((l,o)=>({style:l.style||{},widgets:l.widgets.map((v,g)=>{var P;const h=v.kind==="fileTransfer"?{}:v.source||{};let k;if(h.type==="endpoint"&&h.path&&(k=t.get(zt(h))),["storeState","storeCompute"].includes(h.type)&&h.resourceKey&&(k=ot(h.resourceKey),s.has(k)||s.set(k,{method:"GET",endpointPath:"/api/"+encodeURIComponent(k)+"s"})),k){const w=d[k]??(d[k]=Bt(s.get(k)));["queryForm","formDialog","form","button","search"].includes(v.kind)||(w.auto=!0),v.kind==="listPaged"&&(w.perPage=Math.max(1,+((P=v.config)==null?void 0:P.perPage)||10))}return{id:v.id??"field-"+o+"-"+g,kind:v.kind,title:v.title||"",key:k,config:v.config||{},style:v.style||{},autoName:r.get(v.id),source:st(h,["type","stateName","op","value","field","fnName","varName"]),action:st(v.onRowClick,["action","target","params"])}})})),u=n.flatMap(l=>l.widgets),f=new Map(u.map(l=>[l.id,l]));for(const l of u){const o=d[l.key];if(!["form","formDialog"].includes(l.kind)||!/^(PUT|PATCH)$/.test(o==null?void 0:o.method))continue;const v=u.find(g=>{var h;return g.kind==="detail"&&((h=d[g.key])==null?void 0:h.method)==="GET"&&d[g.key].path===o.path});v&&(l.initialKey=v.key)}for(const l of u){if(l.kind!=="queryForm")continue;const o=f.get(l.config.targetWidgetId);l.key=(o==null?void 0:o.key)||l.key||((y=u.find(v=>v.key&&/^(GET|HEAD)$/.test(d[v.key].method)))==null?void 0:y.key),o&&!o.key&&(o.key=l.key),l.key&&((m=l.config.fields)!=null&&m.some(v=>v.required))&&(d[l.key].queryFields=l.config.fields)}return{title:a.title||"",header:a.header||{kind:"page-title"},rows:n,slots:d,customVars:a.customVars||[],customFns:a.customFns||[]}}function Ld(a,s){const t=s.rows.map((d,n)=>{const u=d.widgets.map((f,y)=>`        <div className=${Ne(nt(a.rows[n],y))}>
          <Widget screen={screen} widget={rows[${n}].widgets[${y}]} />
        </div>`).join(`
`);return`      <div className="row mb-3" style={rowStyle(rows[${n}].style)}>
${u}
      </div>`}).join(`
`),r=`import { useScreen } from '@/hooks/useScreen';
import { ScreenHeader, Widget, rowStyle } from '@/components/Widgets';

// 이 화면이 사용하는 API와 입력 필드다. 연결은 위젯의 key와 slots의 이름으로 정한다.
const plan = ${Ne(s)};
const { rows } = plan;

export default function ${a.name}() {
  const screen = useScreen(plan);

  return (
    <section className="designer-view">
      <ScreenHeader plan={plan} />
${t||'      <p className="text-secondary">{screen.t("빈 화면", "Empty screen")}</p>'}
    </section>
  );
}
`;return{...le("src/views/"+a.name+".jsx",r,"screen"),specId:a.id,kind:"composite"}}function jd(a){const s=a.map(t=>`  { ...routes[${Ne(String(t.id))}], View: lazy(() => import('../views/${t.name}.jsx')) },`);return le("src/router/index.jsx",`import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router';
import { routes, home, appName, t } from '@/project';

// 경로가 바뀌면 기존 화면의 조회·구독을 정리하고 새 화면을 연다.
const pages = [
${s.join(`
`)}
];

export default function AppRoutes() {
  const location = useLocation();
  return (
    <Suspense fallback={<p role="status">{t('화면을 불러오는 중…', 'Loading…')}</p>}>
      <Routes>
        {pages.map(({ id, path, View }) => (
          <Route key={id} path={path} element={<View key={location.pathname} />} />
        ))}
        {!pages.some(page => page.path === '/') &&
          <Route path="/" element={home === '/' ? <h1>{appName}</h1> : <Navigate to={home} replace />} />}
        {!pages.some(page => page.path === '/index.html') &&
          <Route path="/index.html" element={<Navigate to={home} replace />} />}
        <Route path="*" element={<p role="alert">{t('화면을 찾을 수 없습니다.', 'Page not found.')}</p>} />
      </Routes>
    </Suspense>
  );
}
`,"router")}function Id(a){const s=a.config||{};let t=s.apiTransport==="bxp"?"https://127.0.0.1:7901":"http://localhost:7901",r="/api";const d=String(s.apiBaseUrl||"").trim();if(d){if(!/^(?:https?:\/\/[^/]|\/(?!\/))/i.test(d)||/[\s\\?#'"\x60$\x00-\x1f]/.test(d))throw new Error("API 주소에는 서버 또는 /로 시작하는 경로만 입력해 주세요.");const n=new URL(d,t);if(n.username||n.password)throw new Error("API 주소에 인증 정보를 넣을 수 없습니다.");t=n.origin,r=n.pathname.replace(/\/$/,"")||"/api"}return`# 브라우저에 공개되는 값이다. 비밀번호나 토큰은 기록하지 않는다.
VITE_API_BASE_URL=${r}
VITE_API_PROXY_TARGET=${t}
VITE_API_TIMEOUT=15000
VITE_AUTH_ENABLED=${s.authEnabled===!0}
VITE_APP_BASE=/
${jt(a)}`}function Vd(a){return`import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET;
  const base = env.VITE_API_BASE_URL || '/api';

  return {
    base: env.VITE_APP_BASE || '/',
    plugins: [react()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
      proxy: {
${Et(a)}${Lt(a)}        [base.startsWith('/') ? base : '/api']: { target, changeOrigin: true, secure: true },
      },
    },
  };
});
`}function Md(a,s){return(String(s||"ko").startsWith("en")?`# React app

Use Node.js 24 LTS. Run npm install, then npm run dev and open http://127.0.0.1:5173.
Run npm run build to create dist. Serve the application with a history fallback to index.html.
Keep API requests outside that fallback.

Set VITE_API_PROXY_TARGET in .env.local for development. In production, set VITE_API_BASE_URL
or configure a same-origin API proxy. Never put credentials in VITE_* values.
Use NODE_EXTRA_CA_CERTS to trust a private CA. Set VITE_AUTH_ENABLED=true for /api/auth.
For authentication tests, serve dist and /api on the same HTTPS origin. A development proxy
on another port may be denied by the server's login origin check.

Edit screens in src/views. The useScreen hook loads data and handles saves.
Custom calculations support read-only expressions, not arbitrary JavaScript.
`:`# React 프로젝트 실행

1. Node.js 24 LTS를 준비하고 이 폴더에서 npm install을 실행한다.
2. .env.local에 VITE_API_PROXY_TARGET으로 개발 서버 주소를 지정한다.
3. npm run dev를 실행하고 http://127.0.0.1:5173 에 접속한다.
4. npm run build로 dist를 만든다. 운영 서버에서 화면 경로는 index.html로 연결하고 API 경로는 분리한다.

운영 API 주소는 VITE_API_BASE_URL 또는 동일 출처의 프록시로 지정한다.
사내 인증서는 개발 서버를 시작하기 전에 NODE_EXTRA_CA_CERTS로 신뢰 경로를 설정한다.
사용자 로그인이 필요하면 VITE_AUTH_ENABLED=true로 설정한다. VITE_*에 비밀은 넣지 않는다.
로그인은 dist와 /api를 동일한 HTTPS 주소와 포트에 배치해 시험한다.
개발 프록시가 다른 포트를 사용하면 서버의 인증 요청 출처 검사에서 차단될 수 있다.

화면별 배치와 입력 항목은 src/views에 있다. src/hooks/useScreen.js가 조회와 저장을 담당한다.
사용자 변수와 함수는 값 읽기, 산술·비교, 배열 필터·집계와 단일 return 식을 지원한다.
임의의 JavaScript 실행은 허용하지 않는다. 복잡한 로직은 React 코드로 직접 작성한다.
`)+It(a,s)+Nt(a)}function Dd(a,s="ko"){var v,g;if(!a)throw new Error("프로젝트가 필요합니다.");const t=Nd(a),r=new Map;Ot(t,r);const d=new Map(Array.from(r,([h,k])=>[zt(Bt(k)),h])),n=Object.fromEntries(t.map(h=>[h.id,{id:h.id,path:h.route,label:h.title}])),u=t.some(h=>h.route==="/")?"/":((v=t.find(h=>!h.route.includes(":")))==null?void 0:v.route)||"/",f=String(a.name||"App"),y=String(s).startsWith("en"),m=((g=a.config)==null?void 0:g.cssFramework)==="metronic",l=Id(a),o={name:f.toLowerCase().replace(/[^a-z0-9._-]+/g,"-").replace(/^[._-]+|[._-]+$/g,"").slice(0,80)||"react-app",version:"0.1.0",private:!0,type:"module",engines:{node:">=22.22.0"},scripts:{dev:"vite",build:"vite build",preview:"vite preview"},dependencies:{react:"19.3.1","react-dom":"19.3.1","react-router":"8.5.4",axios:"1.22.0",bootstrap:"5.3.9","bootstrap-icons":"1.13.2",acorn:"8.19.2","chart.js":"4.5.1","react-markdown":"10.1.0"},devDependencies:{vite:"8.4.2","@vitejs/plugin-react":"6.3.1"}};return[le("package.json",Ne(o)+`
`),le(".env",l),le(".env.example",l),le(".gitignore",`node_modules/
dist/
.env.local
.env.*.local
*.log
`),le("vite.config.js",Vd(a)),le("jsconfig.json",Ne({compilerOptions:{jsx:"react-jsx",baseUrl:".",paths:{"@/*":["./src/*"]}},exclude:["node_modules","dist"]})+`
`),le("README.md",Md(a,s)),le("public/assets/README.md",`Use this folder for images and fonts. For Metronic, copy your licensed plugins/global/plugins.bundle.css and css/style.bundle.css here.
`),le("index.html",`<!doctype html>
<html lang="${y?"en":"ko"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${se(f).replaceAll("%","&#37;")}</title>
${m?`  <link rel="stylesheet" href="%BASE_URL%assets/plugins/global/plugins.bundle.css" />
  <link rel="stylesheet" href="%BASE_URL%assets/css/style.bundle.css" />
`:""}</head>
<body${m?' id="kt_app_body" class="app-default"':""}>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"><\/script>
</body>
</html>
`),le("src/main.jsx",`import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './assets/main.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>,
);
`),le("src/project.js",`// 공통 메뉴와 경로 설정
export const appName = ${Ne(f)};
export const home = ${Ne(u)};
export const layout = ${Ne(st(a.layout,["kind","title","mainArea","sidebar"]))};
export const routes = ${Ne(n)};
export const t = (ko, en) => ${y?"en":"ko"};
`),jd(t),le("src/App.jsx",Pd),le("src/assets/main.css",Ed),le("src/components/Auth.jsx",Td,"common"),le("src/components/Widgets.jsx",(qe(a)?`import FileTransferWidget from './FileTransferWidget';
`:`const FileTransferWidget = null;
`)+Ad,"widget"),...qe(a)?[le("src/components/FileTransferWidget.jsx",wa,"widget"),le("src/api/imageTransfer.js",Rt,"common")]:[],le("src/components/Fields.jsx",Sd,"widget"),le("src/hooks/useScreen.js",_d,"store"),le("src/hooks/expressions.js",Cd,"store"),Vt(a),...Mt(a),...t.map(h=>Ld(h,Rd(h,r,d)))].sort((h,k)=>h.path.localeCompare(k.path))}function Ud(a){const{key:s,endpointPath:t,method:r="GET",resultKey:d=null,realtime:n=!1,streamPath:u=null}=a,f=ot(s),y=String(r).toLowerCase(),m=n&&!!u,l=["post","put","patch"].includes(y)?`api.${y}(url, values, { signal })`:["get","head","delete","options"].includes(y)?`api.${y}(url, {
      params: values,
      signal,
    })`:`api.request({
      url,
      method: ${JSON.stringify(y)},
      params: values,
      signal,
    })`,o=`import { ref, computed, onScopeDispose } from 'vue';
import { defineStore } from 'pinia';
import api, {
  unwrapResponse,
  errorMessage,
  isCanceled,
  requestPath,
  resultValue,${m?`
  apiUrl,`:""}
} from '@/api/axios';

// 서버 주소와 인증 처리는 공통 Axios 클라이언트에서 담당한다.
const ENDPOINT = ${JSON.stringify(t)};

export const use${be(s)}Store = defineStore('${f}', () => {
  // 화면에서 함께 사용하는 데이터와 요청 상태
  const rows = ref([]);
  const currentItem = ref(null);
  const error = ref('');
  const reading = ref(false);
  const saving = ref(false);
  const loading = computed(() => reading.value || saving.value);

  // 페이지를 이동하거나 새로고침해도 검색조건을 유지한다.
  const query = ref({});
  const total = ref(0);
  const page = ref(1);
  const perPage = ref(10);
  const totalPages = ref(1);

  let readController = null;
  let readVersion = 0;
  let lastRead = 'list';
  let detailParams = {};

  // 먼저 보낸 요청이 늦게 도착해 최신 데이터를 덮어쓰지 않도록 취소한다.
  function cancelReads() {
    readVersion++;
    readController?.abort();
    readController = null;
    reading.value = false;
  }

  function beginRead() {
    cancelReads();
    readController = new AbortController();
    reading.value = true;
    error.value = '';

    return {
      version: readVersion,
      signal: readController.signal,
    };
  }

  // 경로 값(:id 등)과 나머지 입력값을 나누어 서버에 전달한다.
  async function requestData(params, signal) {
    const { url, params: values } = requestPath(ENDPOINT, params);
    const response = await ${l};

    return unwrapResponse(response);
  }

  // 목록 조회: 검색조건이 바뀌면 첫 페이지부터 조회한다.
  async function fetchList(options = {}) {
    const changesFilter = Object.keys(options).some(
      key => !['page', 'perPage'].includes(key),
    );

    query.value = {
      ...query.value,
      ...options,
      page: options.page ?? (changesFilter ? 1 : page.value),
      perPage: options.perPage ?? perPage.value,
    };
    lastRead = 'list';

    const { version, signal } = beginRead();

    try {
      const body = await requestData(query.value, signal);

      if (version !== readVersion) {
        return;
      }

      // API가 배열 또는 페이지 정보가 포함된 객체를 반환하는 경우를 처리한다.
      const data = resultValue(body, ${JSON.stringify(d)});
      const list = Array.isArray(data)
        ? data
        : (data?.rows ?? data?.items ?? data?.records ?? data?.data ?? []);

      if (!Array.isArray(list)) {
        throw new Error('목록 응답이 배열이 아닙니다. resultKey를 확인하세요.');
      }

      const meta = Array.isArray(data) ? body : data;

      rows.value = list;
      currentItem.value = list[0] ?? null;
      total.value = Math.max(0, Number(meta?.total ?? list.length) || 0);
      page.value = Math.max(1, Number(meta?.page ?? query.value.page) || 1);
      perPage.value = Math.max(1, Number(meta?.perPage ?? query.value.perPage) || 10);
      totalPages.value = Math.max(
        1,
        Number(meta?.totalPages) || Math.ceil(total.value / perPage.value),
      );

      return list;
    } catch (cause) {
      // 취소된 조회는 오류로 표시하지 않는다. 실제 실패는 화면의 error에 표시한다.
      if (version === readVersion && !isCanceled(cause)) {
        error.value = errorMessage(cause);
      }
    } finally {
      if (version === readVersion) {
        reading.value = false;
        readController = null;
      }
    }
  }

  // 상세 조회: URL에 필요한 id 등을 params로 받는다.
  async function fetchOne(params = {}) {
    lastRead = 'detail';
    detailParams = { ...params };
    currentItem.value = null;

    const { version, signal } = beginRead();

    try {
      const body = await requestData(detailParams, signal);

      if (version !== readVersion) {
        return;
      }

      const data = resultValue(body, ${JSON.stringify(d)});
      currentItem.value = Array.isArray(data) ? (data[0] ?? null) : (data ?? null);

      return currentItem.value;
    } catch (cause) {
      if (version === readVersion && !isCanceled(cause)) {
        error.value = errorMessage(cause);
      }
    } finally {
      if (version === readVersion) {
        reading.value = false;
        readController = null;
      }
    }
  }

  // 마지막으로 조회한 목록 또는 상세를 같은 조건으로 다시 읽는다.
  function refresh() {
    if (lastRead === 'detail') {
      return fetchOne(detailParams);
    }

    return fetchList();
  }

  // 폼 저장: 실패를 호출자에게 전달해야 대화상자가 입력값을 유지할 수 있다.
  async function submitForm(httpMethod, params = {}) {
    if (saving.value) {
      throw new Error('저장 중입니다. 잠시 기다려 주세요.');
    }

    saving.value = true;
    error.value = '';

    try {
      const { url, params: values } = requestPath(ENDPOINT, params);
      const method = String(httpMethod || ${JSON.stringify(r)}).toUpperCase();
      const config = { url, method };

      // POST/PUT/PATCH는 본문으로, GET/DELETE 등은 쿼리로 전달한다.
      if (['POST', 'PUT', 'PATCH'].includes(method)) {
        config.data = values;
      } else {
        config.params = values;
      }

      const response = await api.request(config);

      return unwrapResponse(response);
    } catch (cause) {
      error.value = errorMessage(cause);
      throw cause;
    } finally {
      saving.value = false;
    }
  }
${m?`
  // 실시간 알림을 받으면 마지막 조회를 갱신한다. 연결은 여러 화면이 함께 사용한다.
  const realtimeConnected = ref(false);
  let eventSource = null;
  let refreshTimer = null;
  let subscribers = 0;

  function subscribeRealtime() {
    subscribers++;

    if (eventSource) {
      return;
    }

    try {
      eventSource = new EventSource(apiUrl(${JSON.stringify(u)}), {
        withCredentials: true,
      });

      eventSource.addEventListener('change', () => {
        if (refreshTimer) {
          return;
        }

        // 짧은 시간에 여러 알림이 도착하면 한 번만 조회한다.
        refreshTimer = setTimeout(() => {
          refreshTimer = null;
          refresh();
        }, 250);
      });

      eventSource.onopen = () => {
        realtimeConnected.value = true;
      };

      eventSource.onerror = () => {
        realtimeConnected.value = false;
      };
    } catch (cause) {
      error.value = errorMessage(cause);
    }
  }

  function unsubscribeRealtime() {
    subscribers = Math.max(0, subscribers - 1);

    if (subscribers > 0) {
      return;
    }

    eventSource?.close();
    eventSource = null;
    clearTimeout(refreshTimer);
    refreshTimer = null;
    realtimeConnected.value = false;
  }

  onScopeDispose(() => {
    subscribers = 0;
    unsubscribeRealtime();
  });
`:""}
  // Store가 해제될 때 진행 중인 조회도 정리한다.
  onScopeDispose(cancelReads);

  return {
    rows,
    currentItem,
    loading,
    saving,
    error,
    total,
    page,
    perPage,
    totalPages,
    query,

    fetchList,
    fetchOne,
    submitForm,
    refresh,
    cancelReads,${m?`

    realtimeConnected,
    subscribeRealtime,
    unsubscribeRealtime,`:""}
  };
});
`;return{path:`src/stores/${f}Store.js`,content:o,source:"store",resourceKey:f}}function Od(a){return a.map(Ud)}function Wd(a,s){var m,l;if(!a)throw new Error("project 가 필요합니다");function t(o){var g;const v=Dt((g=a.config)==null?void 0:g.theme);return v?o.map(h=>h.path==="src/assets/main.css"?{...h,content:h.content+v}:h):o}if(((m=a.config)==null?void 0:m.clientFramework)==="react")return t(Dd(a,s));const r=[],d=new Map;r.push(...ed(a,s)),r.push(...sd(a.layout||{},(l=a.config)==null?void 0:l.cssFramework)),r.push(...vd(s)),qe(a)&&r.push({path:"src/api/imageTransfer.js",content:Rt,source:"common"},{path:"src/components/widgets/FileTransferWidget.vue",content:ka,source:"widget"}),r.push(Vt(a),...Mt(a)),r.push(Pa());const n=new Set(["WelcomeView"]),u=(a.screens||[]).filter(o=>o.kind==="composite").map(o=>{const v=We(o);let g=v,h=2;for(;n.has(g);)g=v.replace(/View$/,"")+h+++"View";return n.add(g),{...o,generatedViewName:g}});Ot(u,d);for(const o of u)r.push(zl(o,{resourceCollector:d,screens:u}));if(r.push(td(u)),d.size>0){const o=[...d.values()];r.push(...Od(o))}const f=new Map;for(const o of r)f.set(o.path,o);const y=[...f.values()];return y.sort((o,v)=>o.path.localeCompare(v.path)),t(y)}const Ft="aidot.screen-designer.fileEdits";function zd(){try{const a=sessionStorage.getItem(Ft);if(!a)return{};const s=JSON.parse(a);return s&&typeof s=="object"?s:{}}catch{return{}}}function tt(a){try{sessionStorage.setItem(Ft,JSON.stringify(a))}catch(s){console.warn("[fileEdits] storage save failed:",s)}}const Bd=ea("fileEdits",{state:()=>({edits:zd()}),getters:{forProject:a=>s=>a.edits[String(s)]||{}},actions:{get(a,s){const t=this.edits[String(a)];return t?t[s]??null:null},set(a,s,t){const r=String(a);this.edits[r]||(this.edits[r]={}),this.edits[r][s]=t,tt(this.edits)},clear(a,s){const t=String(a),r=this.edits[t];r&&(delete r[s],Object.keys(r).length===0&&delete this.edits[t],tt(this.edits))},clearAll(a){delete this.edits[String(a)],tt(this.edits)},applyTo(a,s){const t=String(a),r=this.edits[t];return r?s.map(d=>r[d.path]!=null?{...d,content:r[d.path],edited:!0}:d):s},listEditedPaths(a){const s=this.edits[String(a)];return new Set(s?Object.keys(s):[])}}}),Fd={class:"code-export-panel"},qd={class:"export-options"},Hd=["disabled"],Kd={key:1,role:"status",class:"small text-secondary"},Gd={key:0,class:"alert alert-warning small"},Jd={class:"export-header d-flex justify-content-between align-items-start mb-3"},Yd={class:"mb-1"},Zd={class:"small text-secondary"},Xd={key:0,class:"text-warning ms-1"},Qd={class:"d-flex gap-2"},ec=["title"],tc=["disabled","title"],ac=["disabled"],sc={key:0,class:"spinner-border spinner-border-sm me-1"},rc={key:1,class:"bi bi-file-earmark-zip me-1"},nc={key:1,class:"alert alert-danger small"},oc={key:2,class:"alert alert-danger small"},ic={class:"mt-1 text-secondary"},lc={key:3,class:"export-split"},dc={class:"file-tree"},cc=["placeholder","aria-label"],uc={class:"tree-title d-flex justify-content-between"},pc={class:"code-viewer"},fc={key:0,class:"viewer-empty"},mc={class:"viewer-header"},vc={class:"small flex-grow-1 text-truncate"},bc={class:"badge bg-light text-dark border ms-2"},hc={key:0,class:"badge bg-warning text-dark ms-1"},gc=["title"],yc={class:"viewer-editor-wrap"};function wc(a){return a.endsWith(".vue")?"bi bi-filetype-js text-success":a.endsWith(".js")?"bi bi-filetype-js text-warning":a.endsWith(".json")?"bi bi-filetype-json":a.endsWith(".html")?"bi bi-filetype-html text-danger":a.endsWith(".md")?"bi bi-filetype-md":a.endsWith(".css")?"bi bi-filetype-css text-primary":"bi bi-file-earmark"}const qt=aa({name:"TreeNode",props:{node:Object,parentPath:String,selected:String,isExpanded:Function,isEdited:Function},emits:["toggle","select"],setup(a,{emit:s}){const{t}=Ce();return()=>{const{node:r,parentPath:d,selected:n,isExpanded:u,isEdited:f}=a;if(r.type==="dir"){const m=d?d+"/"+r.name:r.name,l=u(m),o=_e("button",{class:"tree-dir",onClick:()=>s("toggle",m)},[_e("i",{class:`bi ${l?"bi-folder2-open":"bi-folder"} me-1`}),_e("span",{class:"tree-name"},r.name)]),v=l?_e("div",{class:"tree-children"},r.children.map(g=>_e(qt,{key:g.type==="file"?g.path:g.name,node:g,parentPath:m,selected:n,isExpanded:u,isEdited:f,onToggle:h=>s("toggle",h),onSelect:h=>s("select",h)}))):null;return _e("div",{class:"tree-dir-wrap"},[o,v])}const y=f(r.path);return _e("button",{class:["tree-file",{selected:n===r.path,edited:y}],onClick:()=>s("select",r.path)},[_e("i",{class:wc(r.name)+" me-1"}),_e("span",{class:"tree-name"},r.name),y?_e("span",{class:"edit-dot ms-auto",title:t("designer.editedMark")},"●"):null])}}}),kc={__name:"CodeExportPanel",props:{project:{type:Object,required:!0}},setup(a){const{t:s}=Ce(),t=a,r=Bd(),d=W([]),n=W(null),u=Ke(),f=ta(),y=(B,V)=>me.value==="ko"?B:V,m=q(()=>{var B,V;return{clientFramework:((B=t.project.config)==null?void 0:B.clientFramework)==="react"?"react":"vue",apiTransport:f.enterpriseActive&&((V=t.project.config)==null?void 0:V.apiTransport)==="bxp"?"bxp":"http"}}),l=W(null),o=q(()=>l.value||m.value),v=q(()=>JSON.stringify(m.value)!==JSON.stringify(o.value)),g=W(!1),h=W(""),k=W(""),P=q(()=>t.project.id),w=q(()=>{const{clientFramework:B,apiTransport:V}=o.value;return B==="vue"&&V==="http"?P.value:[P.value,B,V].join(":")}),M=B=>B.startsWith("src/api/bxp/");let S=0,C;function N(B){ae.value||Q.value||(l.value=B,h.value="")}async function j(){try{await u.savePatch(P.value,{config:{...t.project.config,...o.value}}),l.value=null,h.value=y("프로젝트 기본값을 저장했습니다.","Project defaults saved.")}catch(B){h.value=B.message}}async function H(){var Y,we,Ae,Pe;const B=++S;C==null||C.abort(),C=new AbortController;const V={...t.project,config:{...t.project.config,...o.value}};n.value=null,g.value=!0,d.value=[];try{if(it(V)){if(!f.enterpriseActive)throw Error("Enterprise required");const pe=await Ve.get("/api/admin/screen-wizard/bxp-sdk",{signal:C.signal});if(B!==S||!f.enterpriseActive)return;V.bxpSdk=pe.data.data}const ue=Wd(V,me.value);if(B!==S)return;d.value=ue,ue.some(pe=>pe.path===$.value)||($.value=((Y=ue.find(pe=>pe.path.startsWith("src/views/")&&!pe.path.includes("Welcome")))==null?void 0:Y.path)||((we=ue.find(pe=>pe.path==="README.md"))==null?void 0:we.path))}catch(ue){B===S&&(n.value=((Pe=(Ae=ue.response)==null?void 0:Ae.data)==null?void 0:Pe.message)||String(ue.message||ue))}finally{B===S&&(g.value=!1)}}He(()=>{S++,C==null||C.abort()});const R=q(()=>r.applyTo(w.value,d.value)),F=q(()=>r.listEditedPaths(w.value)),U=q(()=>{const B=new Set(d.value.map(V=>V.path));return[...F.value].filter(V=>!B.has(V))});function T(){const B={projectId:w.value,edits:r.forProject(w.value)},V=URL.createObjectURL(new Blob([JSON.stringify(B,null,2)],{type:"application/json"})),Y=document.createElement("a");Y.href=V,Y.download="screen-designer-edited-files.json",Y.click(),setTimeout(()=>URL.revokeObjectURL(V),1e3)}const I=q(()=>L(R.value.filter(B=>B.path.toLowerCase().includes(k.value.trim().toLowerCase()))));function L(B){const V={type:"dir",name:"",children:[]};for(const Y of B){const we=Y.path.split("/");let Ae=V;for(let Pe=0;Pe<we.length-1;Pe++){const ue=we[Pe];let pe=Ae.children.find(pt=>pt.type==="dir"&&pt.name===ue);pe||(pe={type:"dir",name:ue,children:[]},Ae.children.push(pe)),Ae=pe}Ae.children.push({type:"file",name:we[we.length-1],path:Y.path,source:Y.source})}return x(V),V}function x(B){if(B.type==="dir"){B.children.sort((V,Y)=>V.type!==Y.type?V.type==="dir"?-1:1:V.name.localeCompare(Y.name));for(const V of B.children)x(V)}}const $=W(null),A=W(new Set(["","src","src/assets","src/views","src/stores","src/components","src/api","src/router"]));function _(B){A.value.has(B)?A.value.delete(B):A.value.add(B),A.value=new Set(A.value)}function K(B){return!!k.value||A.value.has(B)}function G(B){return F.value.has(B)}async function ie(B){ae.value&&de.value!==ve(ae.value)&&de.value!==r.get(w.value,ae.value)&&!await Ge({title:s("designer.unsavedEdits"),message:`편집 중인 변경사항이 있습니다.
저장 없이 이동할까요?`,detail:`편집 중: ${ae.value}`,confirmText:"이동",cancelText:"계속 편집",variant:"danger"})||($.value=B,ae.value=null,de.value="")}const J=q(()=>R.value.find(B=>B.path===$.value)||null);function oe(B){if(!B)return"javascript";const V=B.toLowerCase();return V.endsWith(".jsx")?"jsx":V.endsWith(".sql")?"sql":"javascript"}const re=q(()=>{var B;return oe((B=J.value)==null?void 0:B.path)});function ve(B){const V=d.value.find(Y=>Y.path===B);return(V==null?void 0:V.content)||""}const ae=W(null),de=W("");function z(){J.value&&(ae.value=J.value.path,de.value=J.value.content)}function he(){ae.value&&(r.set(w.value,ae.value,de.value),ae.value=null,de.value="")}function ge(){ae.value=null,de.value=""}async function je(){J.value&&await Ge({title:s("codeExportPanel.k15"),message:s("codeExportPanel.k16"),detail:J.value.path,confirmText:s("codeExportPanel.k17"),variant:"danger"})&&r.clear(w.value,J.value.path)}async function Me(){F.value.size&&await Ge({title:s("designer.resetEdits"),message:`이 프로젝트의 편집 ${F.value.size}개를 모두 초기화할까요?`,detail:"되돌릴 수 없습니다.",confirmText:"초기화",variant:"danger"})&&(r.clearAll(w.value),ae.value=null,de.value="")}const Q=W(!1),$e=W(null);async function ye(){var B;if(!(Q.value||ae.value||g.value)){Q.value=!0,$e.value=null;try{if(o.value.apiTransport==="bxp"&&await H(),!R.value.length||n.value)return;const V=S,Y=await Se(),we=new Y;for(const pe of R.value)we.file(pe.path,pe.content);const Ae=await we.generateAsync({type:"blob",compression:"DEFLATE"});if(V!==S||o.value.apiTransport==="bxp"&&!f.enterpriseActive)return;const Pe=URL.createObjectURL(Ae),ue=document.createElement("a");ue.href=Pe,ue.download=Ht([(B=t.project)==null?void 0:B.name,o.value.clientFramework,o.value.apiTransport].join("-")),document.body.appendChild(ue),ue.click(),document.body.removeChild(ue),URL.revokeObjectURL(Pe)}catch(V){$e.value=String(V.message||V)}finally{Q.value=!1}}}async function Se(){const B=await sa(()=>import("./jszip.min-DvbXqdIg.js").then(V=>V.j),[]);return B.default||B}function Ht(B){const V=String(B||"project").replace(/[^a-zA-Z0-9가-힣_\-]/g,"_").slice(0,40)||"project",Y=new Date,we=[Y.getFullYear(),String(Y.getMonth()+1).padStart(2,"0"),String(Y.getDate()).padStart(2,"0"),"-",String(Y.getHours()).padStart(2,"0"),String(Y.getMinutes()).padStart(2,"0"),String(Y.getSeconds()).padStart(2,"0")].join("");return`${V}-${we}.zip`}ke([P,()=>f.enterpriseActive],()=>{l.value=null,ae.value=null,de.value="",h.value="",k.value=""},{flush:"sync"}),ke([()=>t.project,o,me,()=>f.enterpriseActive],H,{deep:!0,immediate:!0});const Kt=q(()=>R.value.reduce((B,V)=>B+new Blob([V.content||""]).size,0));return(B,V)=>(c(),p("div",Fd,[e("section",qd,[Re(Aa,{options:o.value,disabled:!!ae.value||Q.value||b(u).saving,onChange:N},null,8,["options","disabled"]),v.value?(c(),p("button",{key:0,type:"button",class:"btn btn-sm btn-outline-primary",disabled:g.value||!!ae.value||!!n.value||b(u).saving,onClick:j},i(y("프로젝트 기본값으로 저장","Save as default")),9,Hd)):D("",!0),h.value||g.value||ae.value?(c(),p("span",Kd,i(g.value?y("소스 준비 중…","Preparing files…"):ae.value?y("편집을 마치면 출력 설정을 바꿀 수 있습니다.","Finish editing to change the export."):h.value),1)):D("",!0)]),U.value.length?(c(),p("div",Gd,[E(i(b(me).startsWith("en")?"Some edited file paths changed. Back up your edits and move them to the new files.":"구조 변경으로 경로가 달라진 편집 파일이 있습니다. 편집본을 백업한 뒤 새 파일에 옮겨 주세요.")+" ",1),(c(!0),p(O,null,X(U.value,Y=>(c(),p("div",{key:Y},[e("code",null,i(Y),1)]))),128))])):D("",!0),e("div",Jd,[e("div",null,[e("h6",Yd,[V[2]||(V[2]=e("i",{class:"bi bi-download me-1"},null,-1)),E(i(b(s)("codeExportPanel.k1")),1)]),e("div",Zd,[E(i(b(s)("codeExportPanel.k2")),1),e("strong",null,i(R.value.length),1),E(" "+i(b(s)("designer.fileCount").replace("{n}",""))+" · "+i((Kt.value/1024).toFixed(1))+" KB) ",1),F.value.size>0?(c(),p("span",Xd,[V[3]||(V[3]=E(" · ",-1)),V[4]||(V[4]=e("i",{class:"bi bi-pencil-fill"},null,-1)),E(" "+i(b(s)("designer.editedCount").replace("{n}",F.value.size)),1)])):D("",!0)])]),e("div",Qd,[F.value.size?(c(),p("button",{key:0,class:"btn btn-sm btn-outline-secondary",onClick:T},i(b(me).startsWith("en")?"Back up edits":"편집본 백업"),1)):D("",!0),F.value.size>0?(c(),p("button",{key:1,class:"btn btn-sm btn-outline-danger",onClick:Me,title:b(s)("codeExportPanel.k12")},[V[5]||(V[5]=e("i",{class:"bi bi-arrow-counterclockwise"},null,-1)),E(" "+i(b(s)("codeExportPanel.k3")),1)],8,ec)):D("",!0),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:H,disabled:g.value||!!ae.value||Q.value,title:b(s)("codeExportPanel.k13")},[V[6]||(V[6]=e("i",{class:"bi bi-arrow-clockwise"},null,-1)),E(" "+i(b(s)("codeExportPanel.k4")),1)],8,tc),e("button",{class:"btn btn-sm btn-primary",onClick:ye,disabled:!!ae.value||g.value||Q.value||R.value.length===0},[Q.value?(c(),p("span",sc)):(c(),p("i",rc)),E(" "+i(b(s)("codeExportPanel.k5")),1)],8,ac)])]),n.value?(c(),p("div",nc,[V[7]||(V[7]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(s)("designer.genFailed"))+": "+i(n.value),1)])):D("",!0),$e.value?(c(),p("div",oc,[V[8]||(V[8]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(s)("designer.downloadFailed"))+": "+i($e.value)+" ",1),e("div",ic,i(b(s)("codeExportPanel.k6")),1)])):D("",!0),n.value?D("",!0):(c(),p("div",lc,[e("div",dc,[ee(e("input",{"onUpdate:modelValue":V[0]||(V[0]=Y=>k.value=Y),type:"search",class:"form-control form-control-sm mb-2",placeholder:y("파일 찾기","Find file"),"aria-label":y("파일 찾기","Find file")},null,8,cc),[[te,k.value]]),e("div",uc,[e("span",null,i(b(s)("designer.files"))+" ("+i(R.value.length)+")",1)]),(c(!0),p(O,null,X(I.value.children,Y=>(c(),Le(b(qt),{key:Y.type==="file"?Y.path:Y.name,node:Y,"parent-path":"",selected:$.value,"is-expanded":K,"is-edited":G,onToggle:_,onSelect:ie},null,8,["node","selected"]))),128))]),e("div",pc,[J.value?(c(),p(O,{key:1},[e("div",mc,[e("code",vc,i(J.value.path),1),e("span",bc,i(J.value.source),1),G(J.value.path)?(c(),p("span",hc,[V[10]||(V[10]=e("i",{class:"bi bi-pencil-fill"},null,-1)),E(" "+i(b(s)("codeExportPanel.k8")),1)])):D("",!0),ae.value?(c(),p(O,{key:2},[e("button",{class:"btn btn-sm btn-success ms-2",onClick:he},[V[13]||(V[13]=e("i",{class:"bi bi-check-lg"},null,-1)),E(" "+i(b(s)("codeExportPanel.k10")),1)]),e("button",{class:"btn btn-sm btn-outline-secondary ms-1",onClick:ge},[V[14]||(V[14]=e("i",{class:"bi bi-x-lg"},null,-1)),E(" "+i(b(s)("codeExportPanel.k11")),1)])],64)):(c(),p(O,{key:1},[M(J.value.path)?D("",!0):(c(),p("button",{key:0,class:"btn btn-sm btn-outline-primary ms-2",onClick:z},[V[11]||(V[11]=e("i",{class:"bi bi-pencil"},null,-1)),E(" "+i(b(s)("codeExportPanel.k9")),1)])),G(J.value.path)?(c(),p("button",{key:1,class:"btn btn-sm btn-outline-secondary ms-1",onClick:je,title:b(s)("codeExportPanel.k14")},[...V[12]||(V[12]=[e("i",{class:"bi bi-arrow-counterclockwise"},null,-1)])],8,gc)):D("",!0)],64))]),e("div",yc,[ae.value?(c(),Le(vt,{key:1,modelValue:de.value,"onUpdate:modelValue":V[1]||(V[1]=Y=>de.value=Y),language:re.value,readonly:!1},null,8,["modelValue","language"])):(c(),Le(vt,{key:0,"model-value":J.value.content,language:re.value,readonly:!0},null,8,["model-value","language"]))])],64)):(c(),p("div",fc,[V[9]||(V[9]=e("i",{class:"bi bi-file-earmark-code fs-1 d-block mb-2 opacity-50"},null,-1)),E(" "+i(b(s)("codeExportPanel.k7")),1)]))])]))]))}},xc=xe(kc,[["__scopeId","data-v-1f0a7743"]]),$c="/public/vendor/vue.esm-browser.prod.js",_c="/public/vendor/bootstrap.min.css",Cc=new Set(["top-nav","top-and-side","hero-landing"]),Sc=new Set(["sidebar-left","sidebar-dark","sidebar-both","top-and-side"]),Ac=new Set(["split-panel","card-grid"]);function kt(a){return Cc.has(a)}function Pc(a){return Sc.has(a)}function Tc(a){return!Ac.has(a==null?void 0:a.kind)}function Ec({project:a,authToken:s=""}={}){var g,h,k,P,w,M,S,C;if(!a)return Ic("프로젝트 정보가 없습니다");const t=s?`<script>window.__previewToken=${JSON.stringify(String(s)).replaceAll("<","\\u003c")};<\/script>`:"",r=Lc(a.layout),d=(a.screens||[]).filter(N=>N&&N.kind==="composite"),n=[];for(const N of d){const j=[],H=[];for(const R of N.rows||[]){const F=[];for(let U=0;U<(R.widgets||[]).length;U++){const T=R.widgets[U],I=nt(R,U);let L=null;const x=xa(T,d);(x==null?void 0:x.type)==="endpoint"&&x.path&&(L=`ep_${String(T.id).replace(/[^a-zA-Z0-9_]/g,"_")}`,j.push({name:L,method:x.method||"GET",path:x.path,resultKey:x.resultKey||null})),F.push({widget:T,width:I,endpointVar:L})}H.push({row:R,widgets:F})}n.push({screen:N,rowDescriptors:H,endpointVars:j})}let u=Array.isArray((g=r.sidebar)==null?void 0:g.items)?r.sidebar.items:[];u.length?u=u.map(N=>{const j=d.find(H=>H.path===N.path);return{...N,screenId:(j==null?void 0:j.id)||null}}):u=d.map(N=>({label:N.title||"무제",path:N.path||`/screen-${N.id}`,icon:"bi-file-earmark",screenId:N.id}));const f=[],y=new Set;for(const{endpointVars:N}of n)for(const j of N){if(y.has(j.name))continue;y.add(j.name);const H={method:j.method,path:j.path};j.resultKey&&(H.resultKey=j.resultKey),f.push(`const ${j.name} = ${JSON.stringify(H).replaceAll("<","\\u003c")};`)}const m=JSON.stringify(u.map(N=>({label:N.label,path:N.path,icon:N.icon||"",screenId:N.screenId}))),l=n.map(N=>Nc(N)).join(`
`),o=((h=d[0])==null?void 0:h.id)||null,v=((k=u[0])==null?void 0:k.path)||"/";return`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<title>${Ie(a.name||"Preview")}</title>
<link rel="stylesheet" href="${_c}" />
<style>
${Vc}
${$a}
${jc(r)}
${Dt((P=a.config)==null?void 0:P.theme)}
</style>
</head>
<body>
<div id="app"></div>
${t}
<script type="module">
import { createApp, ref, computed, reactive, inject, provide, watch, onMounted, h } from '${$c}';

// ---- Widget components ----
${_a}
${qe(a)?Ca+`
WIDGETS.FileTransferWidget=FileTransferWidget;`:""}

// ---- Endpoint definitions (전역 공유) ----
${f.join(`
`)}

// ---- 메뉴 / 화면 라우팅 (간이 SPA) ----
const MENU = ${m.replaceAll("<","\\u003c")};
/* ★ v1.9.2 — 화면 id → 정보. 메뉴에는 없는 화면(수정 화면 등)으로도 이동해야 하므로
   MENU 가 아니라 전체 화면 목록으로 만든다. */
const SCREEN_INDEX = ${JSON.stringify(Object.fromEntries(d.map(N=>[N.id,{id:N.id,title:N.title||N.id,path:N.path||""}]))).replaceAll("<","\\u003c")};
const currentScreenId = ref(${JSON.stringify(o).replaceAll("<","\\u003c")});
const currentPath = ref(${JSON.stringify(v).replaceAll("<","\\u003c")});

function navigate(item) {
  navParams.value = {};
  __previewNav.params = {};
  __previewNav.version++;
  currentScreenId.value = item.screenId;
  currentPath.value = item.path;
}

/* ★ v1.9.2 — 행 클릭으로 화면 이동.
   전체 앱 미리보기는 iframe 안에서 currentScreenId 로 화면을 갈아 끼운다.
   생성 코드처럼 router.push 를 부르면 **콘솔 화면 자체가 이동하므로** 쓰지 않는다.

   ⚠ 뒤로 가기를 함께 넣는다. 없으면 수정 화면으로 넘어간 뒤 갇힌다 —
     메뉴에 없는 화면(수정 화면 등)으로 이동하면 돌아갈 길이 사라진다. */
const navStack = ref([]);
const navParams = ref({});
watch(currentScreenId, () => { screenSearch.value = ''; });

function __previewNavigate(targetScreenId, params, row) {
  const resolved = {};
  for (const [k, v] of Object.entries(params || {})) {
    /* 정규식 리터럴을 쓰지 않는다 — 이 코드는 템플릿 문자열을 거쳐 문서에 새겨지는데,
         그 과정에서 백슬래시가 먹혀 매칭이 어긋난다(실제로 값이 안 풀리고
         'row.id' 문자열이 그대로 넘어갔다). 문자열 조작이면 그 문제가 없다. */
    const sv = String(v);
    resolved[k] = sv.indexOf('row.') === 0 ? (row ?? __previewNav.params)?.[sv.slice(4)] : v;
  }
  const target = SCREEN_INDEX[targetScreenId];
  if (!target) {
    __previewToast("'" + targetScreenId + "' 화면을 찾을 수 없습니다 — 지워졌거나 이름이 바뀌었습니다");
    return;
  }
  navStack.value.push({ screenId: currentScreenId.value, path: currentPath.value, params: navParams.value });
  currentScreenId.value = targetScreenId;
  currentPath.value = target.path || '';
  navParams.value = resolved;
  /* ★ v1.11.7 — 위젯 런타임에 파라미터를 넘긴다. 상세 화면의 GET /api/books/:id 가 여기서 id 를 받는다 */
  if (window.__previewNav) { window.__previewNav.params = resolved; window.__previewNav.version++; }

  const desc = Object.entries(resolved).map(function (e) { return e[0] + ': ' + e[1]; }).join(', ');
  __previewToast('→ ' + (target.title || targetScreenId) + (desc ? ' (' + desc + ')' : ''));
}

function __previewBack() {
  const prev = navStack.value.pop();
  if (!prev) return;
  currentScreenId.value = prev.screenId;
  currentPath.value = prev.path;
  navParams.value = prev.params || {};
  if (window.__previewNav) { window.__previewNav.params = navParams.value; window.__previewNav.version++; }
}

function __previewToast(text) {
  let el = document.getElementById('__preview_toast');
  if (!el) {
    el = document.createElement('div');
    el.id = '__preview_toast';
    el.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);' +
      'background:#1e2129;color:#fff;padding:9px 15px;border-radius:9px;font-size:13px;' +
      'z-index:99999;box-shadow:0 6px 20px rgba(0,0,0,.28);max-width:88%;transition:opacity .3s';
    document.body.appendChild(el);
  }
  el.textContent = text;
  el.style.opacity = '1';
  clearTimeout(el.__t);
  el.__t = setTimeout(function () { el.style.opacity = '0'; }, 2200);
}
window.__previewNavigate = __previewNavigate;
/* ★ v1.11.7 — 템플릿의 @click="__previewBack()" 는 setup 이 돌려준 값 중 _ 로 시작하는 이름을 못 본다(Vue 예약 접두어)
   → 전역에도 둔다. 예전에는 [← 뒤로] 를 누르면 ReferenceError 로 미리보기가 통째로 죽었다. */
window.__previewBack = __previewBack;

const App = {
  components: WIDGETS,
  setup() {
    // Phase 31 (patch-10): 전역 row context (queryForm ↔ 결과 widget 연결용)
    provide(ROW_CONTEXT_KEY, createRowContext());
    return {
      menu: MENU,
      currentScreenId,
      currentPath,
      navigate,
      __previewNavigate, screenSearch, runButton,
      __previewBack,
      navStack,
      navParams,
      ${f.map(N=>{var j;return(j=N.match(/const (\w+)/))==null?void 0:j[1]}).filter(Boolean).join(`,
      `)}
    };
  },
  template: \`
    <div class="app-shell layout-kind-${r.kind}">
      <!-- 상단 네비 (kind: top-nav / top-and-side / hero-landing) -->
      <header v-if="${kt(r.kind)}" class="app-topbar">
        <div class="header-title">${Ie(((w=r.title)==null?void 0:w.text)||"")}</div>
        <nav class="topnav">
          <button v-for="m in menu" :key="m.path"
                  class="topnav-item"
                  :class="{ active: currentPath === m.path }"
                  @click="navigate(m)">{{ m.label }}</button>
        </nav>
      </header>

      <div class="app-body">
        <!-- 좌 사이드바 (kind: sidebar-left / sidebar-dark / sidebar-both / top-and-side) -->
        <aside v-if="${Pc(r.kind)}" class="app-sidebar app-sidebar-left">
          ${r.kind!=="top-and-side"?`<div class="sidebar-brand">${Ie(((M=r.title)==null?void 0:M.text)||a.name||"App")}</div>`:""}
          <nav class="sidebar-nav">
            <button v-for="m in menu" :key="m.path"
                    class="sidebar-item"
                    :class="{ active: currentPath === m.path }"
                    @click="navigate(m)">
              <i v-if="m.icon" :class="'bi ' + m.icon"></i>
              <span>{{ m.label }}</span>
            </button>
          </nav>
        </aside>

        <!-- 메인 (공통) -->
        <div class="app-main">
          <!-- 상단 타이틀 — top-kind 가 아닐 때만 (top-kind 는 header 가 외부에 있음) -->
          <header v-if="${!kt(r.kind)}" class="app-header">
            <div class="header-title">${Ie(((S=r.title)==null?void 0:S.text)||"")}</div>
          </header>
          <main class="app-content ${r.kind==="split-panel"?"is-split":""} ${r.kind==="card-grid"?"is-grid":""}">
            <!-- ★ v1.9.2 — 행 클릭으로 넘어왔을 때만 뜨는 뒤로 가기.
                 수정 화면은 메뉴에 없는 경우가 많아, 없으면 그 화면에 갇힌다. -->
            <div v-if="navStack.length" class="d-flex align-items-center gap-2 mb-2">
              <button type="button" class="btn btn-sm btn-outline-secondary" @click="__previewBack()">
                ← 뒤로
              </button>
              <small class="text-muted" v-if="Object.keys(navParams).length">
                받은 값:
                <code v-for="(v, k) in navParams" :key="k" class="me-1">{{ k }}={{ v }}</code>
              </small>
            </div>
${l.replaceAll("\\","\\\\").replace(/`/g,"\\`").replace(/\$\{/g,"\\${")}
            <div v-if="!currentScreenId" class="text-center text-muted py-5">
              ${Tc(r)?"사이드바에서":""}화면을 선택하세요.
            </div>
          </main>
        </div>

        <!-- 우 사이드바 (kind: sidebar-right) -->
        <aside v-if="${r.kind==="sidebar-right"}" class="app-sidebar app-sidebar-right">
          <div class="sidebar-brand">${Ie(((C=r.title)==null?void 0:C.text)||a.name||"App")}</div>
          <nav class="sidebar-nav">
            <button v-for="m in menu" :key="m.path"
                    class="sidebar-item"
                    :class="{ active: currentPath === m.path }"
                    @click="navigate(m)">
              <i v-if="m.icon" :class="'bi ' + m.icon"></i>
              <span>{{ m.label }}</span>
            </button>
          </nav>
        </aside>

        <!-- 우 보조 패널 (kind: sidebar-both) -->
        <aside v-if="${r.kind==="sidebar-both"}" class="app-aux-panel">
          <div class="aux-title">보조 패널</div>
          <div class="aux-body">알림 · 퀵 액션 영역</div>
        </aside>
      </div>
    </div>
  \`,
};

const app = createApp(App);
app.config.globalProperties.__previewNavigate = __previewNavigate;
app.config.globalProperties.__previewBack = __previewBack;
app.config.errorHandler = (err) => {
  document.getElementById('app').innerHTML =
    '<div style="padding:32px;color:#b91c1c;font-family:monospace;white-space:pre-wrap">' +
    'Preview 오류:<br>' +
    String(err && err.stack || err).replace(/</g, '&lt;') + '</div>';
};
app.mount('#app');
<\/script>
</body>
</html>`}function Nc({screen:a,rowDescriptors:s,endpointVars:t}){const r=[],d="'"+String(a.id).replace(/'/g,"\\'")+"'";if(r.push(`          <div v-if="currentScreenId === ${d}" class="composite-view">`),a.header&&a.header.kind!=="none"){const n=Ie(a.header.title||a.title||""),u=Ie(a.header.subtitle||"");r.push('            <div class="composite-header">'),r.push(`              <h2 class="composite-title">${n}</h2>`),u&&r.push(`              <div class="composite-subtitle">${u}</div>`),r.push("            </div>")}for(const{row:n,widgets:u}of s){const f=n.style||{},y=Pt(f.gap);r.push(`            <div class="row" style="${y}">`);for(const{widget:m,width:l,endpointVar:o}of u)r.push(`              <div class="${l}">`),r.push(`                ${Rc(m,o)}`),r.push("              </div>");r.push("            </div>")}return r.push("          </div>"),r.join(`
`)}function Rc(a,s){if(a.kind==="fileTransfer")return Tt(a);const t=a.title||"",r=a.config||{},d=a.source,n=m=>`"${String(m).replace(/"/g,"&quot;")}"`,u=s&&(d==null?void 0:d.type)==="endpoint",f=d&&d.resultKey?`result-key=${n(d.resultKey)}`:"",y=a.id?`widget-id=${n(a.id)}`:"";switch(a.kind){case"button":case"chart":case"calendar":case"progress":case"image":case"search":case"timeline":case"markdown":return Sa(a,s);case"stat":return u?`<StatWidget label=${n(t)} :endpoint="${s}" ${f} format=${n(r.format||"number")} color=${n(r.color||"primary")} ${y} />`:`<StatWidget label=${n(t)} :value="null" format=${n(r.format||"number")} color=${n(r.color||"primary")} />`;case"list":return u?`<ListWidget title=${n(t)} :endpoint="${s}" ${f} :max-rows="${Number(r.maxRows)||20}" ${y}${Qe(a)} />`:`<ListWidget title=${n(t)} :rows="[]" :max-rows="${Number(r.maxRows)||5}"${Qe(a)} />`;case"listPaged":return u?`<ListPagedWidget title=${n(t)} :endpoint="${s}" ${f} :per-page="${Number(r.perPage)||10}" ${y}${Qe(a)} />`:`<ListPagedWidget title=${n(t)} :endpoint="null" :per-page="${Number(r.perPage)||10}" />`;case"detail":return u?`<DetailWidget title=${n(t)} :endpoint="${s}" ${f} ${y} />`:`<DetailWidget title=${n(t)} :record="null" />`;case"text":return u?`<TextWidget label=${n(t)} :endpoint="${s}" ${f} format=${n(r.format||"auto")} ${y} />`:`<TextWidget label=${n(t)} :value="null" format=${n(r.format||"auto")} />`;case"queryForm":{const m=JSON.stringify(r.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),l=r.submitLabel||"조회",o=r.targetWidgetId||"",v=r.endpointHint?`endpoint-hint=${n(r.endpointHint)}`:"";return`<QueryFormWidget title=${n(t)} :fields='${m}' submit-label=${n(l)} target-widget-id=${n(o)} ${v} />`}case"form":case"formDialog":{const m=JSON.stringify(r.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),l=r.buttonLabel||"실행",o=r.buttonVariant||"primary",v=r.dialogTitle||t||l,g=!!r.confirmBeforeSubmit,h=r.refreshTargetWidgetId||"",k=u?`:endpoint="${s}"`:"";return`<FormDialogWidget :inline="${a.kind==="form"}" title=${n(t)} ${k} button-label=${n(l)} button-variant=${n(o)} dialog-title=${n(v)} :fields='${m}' :confirm-before-submit="${g}" refresh-target-widget-id=${n(h)} />`}default:return`<!-- unknown widget kind: ${a.kind} -->`}}function Lc(a){var t,r,d,n,u,f,y,m,l,o,v;const s=a||{};return{kind:s.kind||"sidebar-left",title:{text:((t=s.title)==null?void 0:t.text)||"",bgColor:((r=s.title)==null?void 0:r.bgColor)||"#ffffff",fgColor:((d=s.title)==null?void 0:d.fgColor)||"#0f172a",height:Number((n=s.title)==null?void 0:n.height)||60,...s.title},sidebar:{items:Array.isArray((u=s.sidebar)==null?void 0:u.items)?s.sidebar.items:[],bgColor:((f=s.sidebar)==null?void 0:f.bgColor)||"#1e2a3a",fgColor:((y=s.sidebar)==null?void 0:y.fgColor)||"#cfd6de",width:Number((m=s.sidebar)==null?void 0:m.width)||220,activeBg:((l=s.sidebar)==null?void 0:l.activeBg)||"#0d6efd",...s.sidebar},mainArea:{bgColor:((o=s.mainArea)==null?void 0:o.bgColor)||"#f5f7fa",padding:Number((v=s.mainArea)==null?void 0:v.padding)||16,...s.mainArea}}}function jc(a){const s=a.title,t=a.sidebar,r=a.mainArea;return`
/* ════════════════════════════ 공통 shell ════════════════════════════ */
.app-shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans KR', sans-serif;
}
.app-body {
  display: flex;
  flex: 1;
  min-height: 0;
}

/* ────────── 공통 사이드바 ────────── */
.app-sidebar {
  width: ${t.width}px;
  flex-shrink: 0;
  background: ${t.bgColor};
  color: ${t.fgColor};
  display: flex;
  flex-direction: column;
}
.app-sidebar-right { order: 2; }       /* sidebar-right 에서 flex order 로 오른쪽 배치 */

.sidebar-brand {
  padding: 16px 20px;
  font-weight: 700;
  font-size: 16px;
  border-bottom: 1px solid rgba(255,255,255,0.08);
  color: #fff;
}
.sidebar-nav {
  padding: 12px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}
.sidebar-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  color: ${t.fgColor};
  background: none;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
}
.sidebar-item:hover { background: rgba(255, 255, 255, 0.05); }
.sidebar-item.active { background: ${t.activeBg}; color: #fff; }
.sidebar-item i { width: 16px; text-align: center; font-size: 14px; }

/* ────────── 우측 보조 패널 (sidebar-both 전용) ────────── */
.app-aux-panel {
  width: ${Math.round(t.width*.6)}px;
  flex-shrink: 0;
  background: #f8fafc;
  border-left: 1px solid #e5e7eb;
  padding: 16px;
  color: #64748b;
  order: 3;
}
.aux-title { font-weight: 600; color: #0f172a; margin-bottom: 8px; }
.aux-body { font-size: 13px; }

/* ────────── 메인 영역 ────────── */
.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  order: 1;
}

/* ────────── 상단 헤더 (좌 사이드바형) ────────── */
.app-header {
  height: ${s.height}px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  background: ${s.bgColor};
  color: ${s.fgColor};
  border-bottom: 1px solid #e5e7eb;
  gap: 20px;
}
.header-title { font-weight: 600; font-size: 16px; }

/* ────────── 상단 네비 막대 (top-kind 전용) ────────── */
.app-topbar {
  display: flex;
  align-items: center;
  padding: 0 20px;
  height: ${s.height}px;
  background: ${s.bgColor};
  color: ${s.fgColor};
  border-bottom: 1px solid #e5e7eb;
  gap: 20px;
  flex-shrink: 0;
}
.topnav {
  display: flex;
  gap: 4px;
  align-items: center;
}
.topnav-item {
  padding: 6px 14px;
  color: inherit;
  background: none;
  border: none;
  font-size: 13px;
  border-radius: 4px;
  cursor: pointer;
  font-family: inherit;
}
.topnav-item:hover { background: rgba(0,0,0,0.05); }
.topnav-item.active {
  background: rgba(13, 110, 253, 0.12);
  color: #0d6efd;
  font-weight: 600;
}

/* ────────── 메인 콘텐츠 ────────── */
.app-content {
  flex: 1;
  background: ${r.bgColor};
  padding: ${r.padding}px;
  overflow-y: auto;
}
.app-content.is-split {
  display: flex;
  gap: 16px;
  overflow: hidden;
}
.app-content.is-split .composite-view { flex: 1; overflow-y: auto; }
.app-content.is-grid .composite-view {
  max-width: none;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-content: flex-start;
}
.app-content.is-grid .composite-view > .composite-header {
  flex: 0 0 100%;
}
.app-content.is-grid .composite-view > *:not(.composite-header) {
  flex: 1 1 300px;
  max-width: 100%;
}

/* ════════════════════════════ kind-specific 오버라이드 ════════════════════════════ */

/* sidebar-right: app-body 내 flex order 로 메인 왼쪽 + 사이드바 오른쪽 */
.layout-kind-sidebar-right .app-sidebar-right { border-left: 1px solid #e5e7eb; border-right: none; }

/* sidebar-both: 좌 사이드바 + 메인 + 우 aux 순서 */
.layout-kind-sidebar-both .app-sidebar-left { order: 0; }
.layout-kind-sidebar-both .app-main { order: 1; }
.layout-kind-sidebar-both .app-aux-panel { order: 2; }

/* top-and-side: 상단 네비 + 좌 서브메뉴 + 메인 — 좌 사이드바는 상단 헤더 없이 */
.layout-kind-top-and-side .app-sidebar { padding-top: 8px; }

/* hero-landing: 상단 네비 고정 + 메인은 전체 폭 */
.layout-kind-hero-landing .app-topbar {
  background: transparent;
  border-bottom: none;
  position: sticky;
  top: 0;
  backdrop-filter: blur(8px);
  background: rgba(255, 255, 255, 0.8);
  z-index: 10;
}
.layout-kind-hero-landing .app-content { max-width: none; padding: 0; }
.layout-kind-hero-landing .composite-view { max-width: 1200px; margin: 0 auto; padding: ${r.padding}px; }

/* split-panel: 메인 영역 2분할 (composite-view 내부 구성은 화면이 담당) */
.layout-kind-split-panel .app-content { padding: ${r.padding}px; }

/* card-grid: 메인 영역 그리드는 위의 .app-content.is-grid 규칙이 담당 */

/* ════════════════════════════ composite-view 공통 ════════════════════════════ */
.composite-view {
  max-width: 1400px;
  margin: 0 auto;
}
.composite-header {
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e6ef;
}
.composite-title { margin: 0 0 4px; font-size: 20px; font-weight: 600; color: #0f172a; }
.composite-subtitle { font-size: 13px; color: #64748b; }
`}function Ie(a){return String(a??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Ic(a){return`<!DOCTYPE html><html><body style="padding:32px;font-family:sans-serif;color:#b91c1c">${Ie(a)}</body></html>`}const Vc=`
* { box-sizing: border-box; }
body { margin: 0; }
`,Mc={class:"whole-app-preview"},Dc={class:"preview-toolbar"},Uc={class:"d-flex align-items-center gap-2 flex-grow-1"},Oc={class:"fw-semibold"},Wc={class:"text-secondary small"},zc={class:"btn-group btn-group-sm",role:"group"},Bc={key:0,class:"empty-state"},Fc={class:"mb-2"},qc={class:"small text-secondary"},Hc=["srcdoc","sandbox"],Kc=400,Gc={__name:"WholeAppPreview",props:{project:{type:Object,required:!0}},setup(a){const{t:s}=Ce(),t=ra(),r=a,d=W(r.project);let n=null;ke(()=>r.project,l=>{n&&clearTimeout(n),n=setTimeout(()=>{d.value=l,n=null},Kc)},{deep:!0}),He(()=>{n&&clearTimeout(n)});const u=q(()=>{try{return Ec({project:d.value,authToken:t.accessToken||""})}catch(l){return`<!DOCTYPE html><html><body style="padding:32px;font-family:monospace;color:#b91c1c">Preview 빌드 오류:<br>${String(l.message||l).replace(/</g,"&lt;")}</body></html>`}}),f=W("desktop"),y={desktop:"100%",tablet:"1024px",mobile:"375px"},m=q(()=>{var l;return(((l=r.project)==null?void 0:l.screens)||[]).filter(o=>o.kind==="composite").length});return(l,o)=>(c(),p("div",Mc,[e("div",Dc,[e("div",Uc,[o[3]||(o[3]=e("i",{class:"bi bi-app-indicator"},null,-1)),e("span",Oc,i(a.project.name||"전체 앱 미리보기"),1),e("span",Wc,"· "+i(b(s)("designer.screenCount").replace("{n}",m.value)),1)]),e("div",zc,[e("button",{class:ne(["btn",f.value==="desktop"?"btn-primary":"btn-outline-secondary"]),onClick:o[0]||(o[0]=v=>f.value="desktop")},[...o[4]||(o[4]=[e("i",{class:"bi bi-laptop"},null,-1),E(" Desktop ",-1)])],2),e("button",{class:ne(["btn",f.value==="tablet"?"btn-primary":"btn-outline-secondary"]),onClick:o[1]||(o[1]=v=>f.value="tablet")},[...o[5]||(o[5]=[e("i",{class:"bi bi-tablet"},null,-1),E(" Tablet ",-1)])],2),e("button",{class:ne(["btn",f.value==="mobile"?"btn-primary":"btn-outline-secondary"]),onClick:o[2]||(o[2]=v=>f.value="mobile")},[...o[6]||(o[6]=[e("i",{class:"bi bi-phone"},null,-1),E(" Mobile ",-1)])],2)])]),m.value?(c(),p("div",{key:1,class:ne(["preview-frame-wrap","viewport-"+f.value])},[e("iframe",{class:"preview-iframe",style:Z({width:y[f.value]}),srcdoc:u.value,sandbox:b(qe)(d.value)?"allow-scripts allow-same-origin allow-downloads":"allow-scripts allow-same-origin",referrerpolicy:"no-referrer"},null,12,Hc)],2)):(c(),p("div",Bc,[o[7]||(o[7]=e("i",{class:"bi bi-easel2 fs-1 d-block mb-2 opacity-50"},null,-1)),e("div",Fc,i(b(s)("designer.noScreensYet")),1),e("div",qc,i(b(s)("designer.addScreenHint")),1)]))]))}},Jc=xe(Gc,[["__scopeId","data-v-dd3bafc3"]]),Yc={class:"container-fluid py-3"},Zc={class:"d-flex justify-content-between align-items-center mb-3"},Xc={class:"d-flex align-items-center gap-2"},Qc=["title"],eu={class:"mb-0"},tu={key:0,class:"text-secondary"},au={key:1},su={key:2,class:"text-secondary"},ru={key:0,class:"small text-secondary"},nu={key:0},ou={class:"ms-2"},iu={key:0,class:"opacity-75"},lu={key:1,class:"small text-secondary"},du={key:0,class:"d-flex align-items-center gap-2"},cu={key:0},uu={key:1},pu={class:"text-secondary"},fu={key:2,class:"text-secondary"},mu=["disabled","title"],vu={key:0,class:"alert alert-danger small"},bu={class:"nav nav-tabs mb-3"},hu={class:"nav-item"},gu={class:"nav-item"},yu={class:"nav-item"},wu={class:"nav-item"},ku={key:1},xu={key:0,class:"card"},$u={class:"card-body text-center py-5 text-secondary"},_u={key:2},Cu={key:0,class:"card"},Su={class:"card-body text-center py-5 text-secondary"},Au={key:3},Pu={key:0,class:"card"},Tu={class:"card-body text-center py-5 text-secondary"},Eu={key:4},Nu={key:0,class:"card"},Ru={class:"card-body text-center py-5 text-secondary"},Lu={__name:"ProjectEditorView",setup(a){const s=Yt(),{t}=Ce(),r=_t(),d=Ct(),n=Ke(),{activeProject:u,loading:f,error:y,saving:m}=rt(n),l=["layout","screens","preview","export"];function o(){const M=r.query.tab;return typeof M=="string"&&l.includes(M)?M:"layout"}const v=W(o());ke(v,M=>{r.query.tab!==M&&d.replace({query:M==="layout"?{}:{...r.query,tab:M}})}),ke(()=>r.query.tab,()=>{const M=o();M!==v.value&&(v.value=M)});const g=W(null);ke(m,(M,S)=>{S===!0&&M===!1&&(g.value=new Date)});const h=q(()=>m.value?"저장 중…":g.value?t("designer.allAutoSaved"):t("designer.autoSavedHint"));async function k(){var S;const M=r.params.id;if(M)try{await n.loadById(M)}catch(C){((S=C.response)==null?void 0:S.status)===404&&(Ee("존재하지 않는 프로젝트입니다","목록으로 돌아갑니다."),d.replace({name:"screen-projects"}))}}$t(k),ke(()=>r.params.id,k),He(()=>n.clearActive());function P(){d.push({name:"screen-projects"})}async function w(){var S,C,N;if(!u.value){Gt("저장할 수 없습니다","프로젝트가 아직 로드되지 않았습니다.");return}const M=u.value;console.log("[ProjectEditor] saveNow → PUT /api/admin/screen-projects/"+M.id,{name:M.name,screensCount:(M.screens||[]).length});try{const j=await n.savePatch(M.id,{name:M.name,description:M.description,config:M.config,layout:M.layout,screens:M.screens,vars:M.vars});g.value=new Date,console.log("[ProjectEditor] saveNow ✓ updated id="+((j==null?void 0:j.id)??M.id)),Jt("저장되었습니다",`${M.name} · ID ${M.id} · ${s.time(g.value)}`)}catch(j){const H=(S=j.response)==null?void 0:S.status,R=((N=(C=j.response)==null?void 0:C.data)==null?void 0:N.message)||j.message;console.error("[ProjectEditor] saveNow ✗",H,R),Ee(`저장 실패 (HTTP ${H||"?"})`,R)}}return(M,S)=>(c(),p("div",Yc,[e("div",Zc,[e("div",Xc,[e("button",{class:"btn btn-sm btn-outline-secondary",onClick:P,title:b(t)("projectEditor.k12")},[...S[4]||(S[4]=[e("i",{class:"bi bi-arrow-left"},null,-1)])],8,Qc),e("div",null,[e("h5",eu,[S[6]||(S[6]=e("i",{class:"bi bi-easel2 me-2"},null,-1)),b(f)&&!b(u)?(c(),p("span",tu,[S[5]||(S[5]=e("span",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(t)("projectEditor.k1")),1)])):b(u)?(c(),p("span",au,i(b(u).name),1)):(c(),p("span",su,i(b(t)("projectEditor.k2")),1))]),b(u)?(c(),p("div",ru,[b(u).description?(c(),p("span",nu,i(b(u).description)+" · ",1)):D("",!0),S[7]||(S[7]=E(" Project ID: ",-1)),e("code",null,i(b(u).id),1),e("span",ou,[e("i",{class:ne(["bi",b(m)?"bi-arrow-repeat":"bi-check-circle"])},null,2),E(" "+i(h.value)+" ",1),g.value?(c(),p("span",iu," ("+i(b(s).time(g.value))+") ",1)):D("",!0)])])):(c(),p("div",lu,[S[8]||(S[8]=E(" Project ID: ",-1)),e("code",null,i(b(r).params.id),1)]))])]),b(u)?(c(),p("div",du,[e("span",{class:ne(["small save-indicator",{saving:b(m),"just-saved":g.value&&!b(m)}])},[b(m)?(c(),p("span",cu,[S[9]||(S[9]=e("span",{class:"spinner-border spinner-border-sm me-1"},null,-1)),E(i(b(t)("projectEditor.k3")),1)])):g.value?(c(),p("span",uu,[S[10]||(S[10]=e("i",{class:"bi bi-check-circle-fill me-1 text-success"},null,-1)),E(" "+i(b(t)("projectEditor.k4"))+" ",1),e("span",pu,"("+i(b(s).time(g.value))+")",1)])):(c(),p("span",fu,[S[11]||(S[11]=e("i",{class:"bi bi-cloud me-1"},null,-1)),E(i(b(t)("projectEditor.k5")),1)]))],2),e("button",{class:"btn btn-sm btn-outline-primary",onClick:w,disabled:b(m),title:b(t)("projectEditor.k6")},[S[12]||(S[12]=e("i",{class:"bi bi-save me-1"},null,-1)),E(i(b(t)("projectEditor.k6")),1)],8,mu)])):D("",!0)]),b(y)?(c(),p("div",vu,[S[13]||(S[13]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(y)),1)])):D("",!0),e("ul",bu,[e("li",hu,[e("button",{class:ne(["nav-link",{active:v.value==="layout"}]),onClick:S[0]||(S[0]=C=>v.value="layout")},[S[14]||(S[14]=e("i",{class:"bi bi-layout-sidebar me-1"},null,-1)),E(i(b(t)("projectEditor.k7")),1)],2)]),e("li",gu,[e("button",{class:ne(["nav-link",{active:v.value==="screens"}]),onClick:S[1]||(S[1]=C=>v.value="screens")},[S[15]||(S[15]=e("i",{class:"bi bi-collection me-1"},null,-1)),E(i(b(t)("projectEditor.k8")),1)],2)]),e("li",yu,[e("button",{class:ne(["nav-link",{active:v.value==="preview"}]),onClick:S[2]||(S[2]=C=>v.value="preview")},[S[16]||(S[16]=e("i",{class:"bi bi-eye me-1"},null,-1)),E(i(b(t)("projectEditor.k9")),1)],2)]),e("li",wu,[e("button",{class:ne(["nav-link",{active:v.value==="export"}]),onClick:S[3]||(S[3]=C=>v.value="export")},[S[17]||(S[17]=e("i",{class:"bi bi-download me-1"},null,-1)),E(i(b(t)("projectEditor.k10")),1)],2)])]),v.value==="layout"?(c(),p("div",ku,[b(u)?(c(),p(O,{key:1},[Re(Wa,{project:b(u)},null,8,["project"]),Re(tn)],64)):(c(),p("div",xu,[e("div",$u,[S[18]||(S[18]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(t)("projectEditor.k11")),1)])]))])):D("",!0),v.value==="screens"?(c(),p("div",_u,[b(u)?(c(),Le(Ol,{key:1})):(c(),p("div",Cu,[e("div",Su,[S[19]||(S[19]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(t)("projectEditor.k11")),1)])]))])):D("",!0),v.value==="preview"?(c(),p("div",Au,[b(u)?(c(),Le(Jc,{key:1,project:b(u)},null,8,["project"])):(c(),p("div",Pu,[e("div",Tu,[S[20]||(S[20]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(t)("projectEditor.k11")),1)])]))])):D("",!0),v.value==="export"?(c(),p("div",Eu,[b(u)?(c(),Le(xc,{key:1,project:b(u)},null,8,["project"])):(c(),p("div",Nu,[e("div",Ru,[S[21]||(S[21]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(t)("projectEditor.k11")),1)])]))])):D("",!0)]))}},qu=xe(Lu,[["__scopeId","data-v-c81d52bc"]]);export{qu as default};
