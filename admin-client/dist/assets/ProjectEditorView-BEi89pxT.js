import{n as Ee,a as Jt,b as Yt}from"./useNotify-uHXd0TME.js";import{u as Zt}from"./useFormat-B6hQwZeT.js";import{j as W,E as ke,d as c,e as p,g as e,i as E,t as i,F as O,r as X,a4 as Z,h as ee,v as te,c as b,aw as me,A as q,N as Je,H as ne,a0 as ce,f as D,l as Ce,y as xt,U as rt,p as He,x as Re,q as Le,w as Fe,Q as Xt,k as Ve,o as $t,K as ft,Y as Qt,M as ea,J as _t,a as Ct,aC as ta,n as aa,a8 as sa,an as _e,_ as ra,u as na}from"./index-CAr5EBu8.js";import{u as Ke}from"./screenProjects-T2IPTcbO.js";import{_ as xe}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{d as Ge,b as oa}from"./useConfirm-BBdC81Ck.js";import{v as Oe,c as St,a as De,b as ia,d as Ue,e as at,f as At,n as Xe,g as la,i as da,h as Ye,r as ca,j as ua,k as pa,l as mt,p as be,m as fa,o as ma,q as se,s as Pt,t as nt,u as va,w as Tt,x as ba,y as ha,z as ot,A as Et,B as Nt,C as ga,D as ya,E as Rt,F as qe,G as Lt,H as wa,I as ka,J as xa,K as $a,W as _a,L as Ca,M as Sa,N as Qe,O as Aa}from"./previewRuntimes-4hmBLrpK.js";import{C as Pa}from"./ClientOptions-BP3fFGje.js";import{n as it,t as It,a as jt,c as Vt,g as Mt,b as Dt,d as Ta}from"./commonGen-GqG5Mdar.js";import{_ as vt}from"./CodeEditor-BUFbIVNN.js";import"./toasts-B-z75ZoC.js";import"./pageRows-C7FE-ofm.js";const Ea={brand:"#164ba8",background:"#f3f6fb",surface:"#ffffff",text:"#142848",radius:12};function ze(t){const s={...Ea};for(const a of["brand","background","surface","text"]){const r=t==null?void 0:t[a];typeof r=="string"&&/^#[a-f0-9]{6}$/i.test(r)&&(s[a]=r)}return Number.isInteger(t==null?void 0:t.radius)&&(s.radius=Math.max(0,Math.min(32,t.radius))),s}function Ze(t){const[s,a,r]=t.slice(1).match(/../g).map(d=>parseInt(d,16)/255).map(d=>d<=.04045?d/12.92:((d+.055)/1.055)**2.4);return s*.2126+a*.7152+r*.0722}function bt(t,s){const a=[Ze(t),Ze(s)].sort((r,d)=>r-d);return(a[1]+.05)/(a[0]+.05)}function Ut(t){if(!(t!=null&&t.brand))return"";const{brand:s,background:a,surface:r,text:d,radius:n}=ze(t),u=Ze(s)>.179?"#000":"#fff";return`
/* 프로젝트 테마 · 버튼과 화면, 카드에 같은 기준을 적용합니다. */
:root, [data-bs-theme="light"] {
  --bs-primary: ${s};
  --bs-body-color: ${d};
  --bs-body-bg: ${r};
  --bs-border-radius: ${n}px;
}
body, .app-main, main { background-color: ${a} !important; color: ${d}; }
.card, .list-group-item { background-color: ${r}; color: ${d}; border-radius: ${n}px; }
.btn-primary {
  --bs-btn-bg: ${s};
  --bs-btn-border-color: ${s};
  --bs-btn-color: ${u};
  --bs-btn-hover-bg: color-mix(in srgb, ${s} 88%, ${u==="#fff"?"black":"white"});
  --bs-btn-hover-color: ${u};
  --bs-btn-hover-border-color: ${s};
}
`}const Na={class:"theme-grid"},Ra={class:"tools"},La={class:"bar"},Ia=["onClick"],ja={class:"bar"},Va=["onUpdate:modelValue"],Ma={class:"bar"},Da={role:"status"},Ua=["disabled"],Oa=["disabled"],Wa={__name:"DesignerTheme",props:{project:Object},setup(t){const s=t,a=Ke(),r=W(ze()),d=W(""),n=(o,v)=>me.value==="ko"?o:v,u=[["#164ba8","#f3f6fb","#ffffff","#142848"],["#6237a9","#f6f2fb","#ffffff","#301f4b"],["#76bffa","#0e192c","#182946","#f4f7fc"]],f=["brand","background","surface","text"],y=q(()=>me.value==="ko"?["강조","화면","카드","글자"]:["Accent","Page","Panel","Text"]);ke(()=>{var o;return[s.project.id,(o=s.project.config)==null?void 0:o.theme]},()=>{var o;r.value=ze((o=s.project.config)==null?void 0:o.theme)},{immediate:!0});const m=q(()=>Math.min(bt(r.value.text,r.value.background),bt(r.value.text,r.value.surface)));async function l(o=!1){var v;try{await a.savePatch(s.project.id,{config:{...s.project.config,theme:o?{brand:null,background:null,surface:null,text:null,radius:null}:{...(v=s.project.config)==null?void 0:v.theme,...ze(r.value)}}}),o&&(r.value=ze()),d.value=n("저장했습니다.","Saved.")}catch(g){d.value=g.message}}return(o,v)=>(c(),p("details",{class:"theme",onInput:v[3]||(v[3]=g=>d.value="")},[e("summary",null,[E(i(n("프로젝트 테마","Project theme")),1),(c(),p(O,null,X(f,g=>e("i",{key:g,style:Z({background:r.value[g]})},null,4)),64))]),e("div",Na,[e("div",Ra,[e("div",La,[(c(),p(O,null,X(u,(g,h)=>e("button",{key:h,class:"btn btn-outline-secondary btn-sm",type:"button",onClick:k=>{f.forEach((P,w)=>r.value[P]=g[w]),d.value=""}},i([n("블루","Blue"),n("바이올렛","Violet"),n("야간","Night")][h]),9,Ia)),64))]),e("div",ja,[(c(),p(O,null,X(f,(g,h)=>e("label",{key:g},[E(i(y.value[h])+" ",1),ee(e("input",{type:"color","onUpdate:modelValue":k=>r.value[g]=k},null,8,Va),[[te,r.value[g]]])])),64)),e("label",null,[E(i(n("모서리","Radius"))+" ",1),ee(e("input",{type:"range",min:"0",max:"32","onUpdate:modelValue":v[0]||(v[0]=g=>r.value.radius=g)},null,512),[[te,r.value.radius,void 0,{number:!0}]]),E(" "+i(r.value.radius)+"px",1)])]),e("div",Ma,[e("span",Da,i(m.value<4.5?n("글자와 배경의 명암 차이를 늘려 보세요.","Increase text contrast."):d.value),1),e("button",{type:"button",class:"btn btn-primary btn-sm",disabled:b(a).saving,onClick:v[1]||(v[1]=g=>l())},i(n("테마 적용","Apply theme")),9,Ua),e("button",{type:"button",class:"btn btn-light btn-sm",disabled:b(a).saving,onClick:v[2]||(v[2]=g=>l(!0))},i(n("기본값 복원","Restore defaults")),9,Oa)])]),e("div",{class:"sample",style:Z({background:r.value.background,color:r.value.text})},[e("div",{style:Z({background:r.value.surface,borderRadius:r.value.radius+"px"})},[e("strong",null,i(t.project.name),1),e("span",{style:Z({background:r.value.brand,color:b(Ze)(r.value.brand)>.179?"black":"white",borderRadius:r.value.radius+"px"})},i(n("등록","Add")),5)],4)],4)])],32))}},za=xe(Wa,[["__scopeId","data-v-533230fb"]]),Ba={class:"row g-3"},Fa=["onClick","onKeyup"],qa={class:"schematic"},Ha={viewBox:"0 0 120 70",xmlns:"http://www.w3.org/2000/svg",preserveAspectRatio:"xMidYMid meet"},Ka=["fill"],Ga=["fill"],Ja=["fill"],Ya=["fill"],Za={class:"pick-body"},Xa={class:"d-flex align-items-center mb-1"},Qa={class:"fw-semibold"},es={key:0,class:"badge bg-primary ms-auto"},ts={key:1,class:"badge bg-light text-secondary ms-auto small"},as={class:"small text-secondary mb-0"},ss={__name:"LayoutPicker",props:{modelValue:{type:String,default:"sidebar-left"}},emits:["update:modelValue"],setup(t,{expose:s,emit:a}){const r=t,d=a,{t:n}=Ce(),u=[{kind:"sidebar-left",labelKey:"lay_sidebarLeft",descKey:"lay_sidebarLeftD",category:"admin"},{kind:"sidebar-dark",labelKey:"lay_sidebarDark",descKey:"lay_sidebarDarkD",category:"admin"},{kind:"top-nav",labelKey:"lay_topNav",descKey:"lay_topNavD",category:"web"},{kind:"sidebar-right",labelKey:"lay_sidebarRight",descKey:"lay_sidebarRightD",category:"admin"},{kind:"sidebar-both",labelKey:"lay_sidebarBoth",descKey:"lay_sidebarBothD",category:"admin"},{kind:"top-and-side",labelKey:"lay_topAndSide",descKey:"lay_topAndSideD",category:"admin"},{kind:"hero-landing",labelKey:"lay_heroLanding",descKey:"lay_heroLandingD",category:"web"},{kind:"split-panel",labelKey:"lay_splitPanel",descKey:"lay_splitPanelD",category:"app"},{kind:"card-grid",labelKey:"lay_cardGrid",descKey:"lay_cardGridD",category:"app"}];function f(m){m!==r.modelValue&&d("update:modelValue",m)}const y=q(()=>u.find(m=>m.kind===r.modelValue)||u[0]);return s({currentPreset:y,presets:u}),(m,l)=>(c(),p("div",Ba,[(c(),p(O,null,X(u,o=>e("div",{key:o.kind,class:"col-md-4 col-sm-6"},[e("div",{class:ne(["pick-card h-100",{selected:t.modelValue===o.kind}]),onClick:v=>f(o.kind),tabindex:"0",role:"button",onKeyup:Je(v=>f(o.kind),["enter"])},[e("div",qa,[(c(),p("svg",Ha,[l[8]||(l[8]=e("rect",{width:"120",height:"70",fill:"#f8fafc",rx:"3"},null,-1)),o.kind==="sidebar-left"||o.kind==="sidebar-dark"?(c(),p(O,{key:0},[e("rect",{x:"0",y:"0",width:"30",height:"70",fill:o.kind==="sidebar-dark"?"#1e2a3a":"#e2e8f0",rx:"3"},null,8,Ka),e("rect",{x:"5",y:"8",width:"20",height:"3",rx:"1",fill:o.kind==="sidebar-dark"?"#64748b":"#94a3b8"},null,8,Ga),e("rect",{x:"5",y:"14",width:"20",height:"3",rx:"1",fill:o.kind==="sidebar-dark"?"#64748b":"#94a3b8"},null,8,Ja),e("rect",{x:"5",y:"20",width:"20",height:"3",rx:"1",fill:o.kind==="sidebar-dark"?"#64748b":"#94a3b8"},null,8,Ya),l[0]||(l[0]=ce('<rect x="30" y="0" width="90" height="10" fill="#ffffff" data-v-b3652270></rect><line x1="30" y1="10" x2="120" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="36" y="3" width="30" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="36" y="16" width="78" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="36" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="77" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',6))],64)):o.kind==="top-nav"?(c(),p(O,{key:1},[l[1]||(l[1]=ce('<rect x="0" y="0" width="120" height="12" fill="#ffffff" data-v-b3652270></rect><line x1="0" y1="12" x2="120" y2="12" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="4" width="24" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="50" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="66" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="82" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="98" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="6" y="18" width="108" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="42" width="52" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="62" y="42" width="52" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',10))],64)):o.kind==="sidebar-right"?(c(),p(O,{key:2},[l[2]||(l[2]=ce('<rect x="0" y="0" width="90" height="10" fill="#ffffff" data-v-b3652270></rect><line x1="0" y1="10" x2="90" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="3" width="30" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="90" y="0" width="30" height="70" fill="#e2e8f0" rx="3" data-v-b3652270></rect><rect x="95" y="8" width="20" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="95" y="14" width="20" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="95" y="20" width="20" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="6" y="16" width="78" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="47" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',10))],64)):o.kind==="sidebar-both"?(c(),p(O,{key:3},[l[3]||(l[3]=ce('<rect x="0" y="0" width="24" height="70" fill="#1e2a3a" rx="3" data-v-b3652270></rect><rect x="4" y="8" width="16" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="14" width="16" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="20" width="16" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="96" y="0" width="24" height="70" fill="#f1f5f9" rx="3" data-v-b3652270></rect><rect x="100" y="8" width="16" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="100" y="14" width="16" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="24" y="0" width="72" height="10" fill="#ffffff" data-v-b3652270></rect><line x1="24" y1="10" x2="96" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="28" y="3" width="22" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="28" y="16" width="64" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="28" y="42" width="64" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',12))],64)):o.kind==="top-and-side"?(c(),p(O,{key:4},[l[4]||(l[4]=ce('<rect x="0" y="0" width="120" height="10" fill="#1e2a3a" data-v-b3652270></rect><rect x="6" y="3" width="22" height="4" rx="1" fill="#fff" data-v-b3652270></rect><rect x="50" y="4" width="10" height="2" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="64" y="4" width="10" height="2" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="78" y="4" width="10" height="2" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="0" y="10" width="28" height="60" fill="#e2e8f0" data-v-b3652270></rect><rect x="4" y="16" width="20" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="22" width="20" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="28" width="20" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="32" y="14" width="84" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="32" y="38" width="84" height="28" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',11))],64)):o.kind==="hero-landing"?(c(),p(O,{key:5},[l[5]||(l[5]=ce('<rect x="0" y="0" width="120" height="10" fill="#ffffff" data-v-b3652270></rect><rect x="6" y="3" width="18" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="80" y="5" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="92" y="5" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="104" y="4" width="12" height="4" rx="1" fill="#0d6efd" data-v-b3652270></rect><rect x="0" y="10" width="120" height="32" fill="#f1f5f9" data-v-b3652270></rect><rect x="20" y="18" width="80" height="5" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="30" y="26" width="60" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="42" y="33" width="18" height="5" rx="2" fill="#0d6efd" data-v-b3652270></rect><rect x="62" y="33" width="18" height="5" rx="2" fill="#fff" stroke="#0d6efd" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="46" width="34" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="43" y="46" width="34" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="80" y="46" width="34" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',13))],64)):o.kind==="split-panel"?(c(),p(O,{key:6},[l[6]||(l[6]=ce('<rect x="0" y="0" width="120" height="10" fill="#ffffff" data-v-b3652270></rect><rect x="6" y="3" width="24" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><line x1="0" y1="10" x2="120" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="16" width="52" height="50" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="10" y="20" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="10" y="26" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="10" y="32" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="10" y="38" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="62" y="16" width="52" height="50" rx="2" fill="#eff6ff" stroke="#bfdbfe" stroke-width="0.5" data-v-b3652270></rect><rect x="66" y="22" width="30" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="66" y="30" width="44" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="66" y="35" width="44" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="66" y="40" width="44" height="2" rx="1" fill="#64748b" data-v-b3652270></rect>',13))],64)):o.kind==="card-grid"?(c(),p(O,{key:7},[l[7]||(l[7]=ce('<rect x="0" y="0" width="120" height="10" fill="#ffffff" data-v-b3652270></rect><rect x="6" y="3" width="24" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><line x1="0" y1="10" x2="120" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="16" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="43" y="16" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="80" y="16" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="42" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="43" y="42" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="80" y="42" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="10" y="20" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="47" y="20" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="84" y="20" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="10" y="46" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="47" y="46" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="84" y="46" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect>',15))],64)):D("",!0)]))]),e("div",Za,[e("div",Xa,[e("span",Qa,i(b(n)("designer."+o.labelKey)),1),t.modelValue===o.kind?(c(),p("span",es,[...l[9]||(l[9]=[e("i",{class:"bi bi-check-lg"},null,-1)])])):(c(),p("span",ts,i(o.category),1))]),e("p",as,i(b(n)("designer."+o.descKey)),1)])],42,Fa)])),64))]))}},rs=xe(ss,[["__scopeId","data-v-b3652270"]]),ns={class:"accordion",id:"layoutCustomizerAccordion"},os={class:"accordion-item"},is={class:"accordion-header"},ls={class:"accordion-button",type:"button","data-bs-toggle":"collapse","data-bs-target":"#cAccTitle","aria-expanded":"true"},ds={id:"cAccTitle",class:"accordion-collapse collapse show"},cs={class:"accordion-body"},us={class:"row g-3"},ps={class:"col-md-6"},fs={class:"form-label small"},ms=["placeholder"],vs={class:"col-md-6"},bs={class:"form-label small"},hs={class:"text-secondary"},gs={class:"col-md-4"},ys={class:"form-label small"},ws={class:"input-group input-group-sm"},ks={class:"col-md-4"},xs={class:"form-label small"},$s={class:"input-group input-group-sm"},_s={class:"col-md-4"},Cs={class:"form-label small"},Ss={key:0,class:"accordion-item"},As={class:"accordion-header"},Ps={class:"accordion-button collapsed",type:"button","data-bs-toggle":"collapse","data-bs-target":"#cAccSidebar"},Ts={id:"cAccSidebar",class:"accordion-collapse collapse"},Es={class:"accordion-body"},Ns={key:0,class:"row g-3 mb-3"},Rs={class:"col-md-3"},Ls={class:"form-label small"},Is={class:"input-group input-group-sm"},js={class:"col-md-3"},Vs={class:"form-label small"},Ms={class:"input-group input-group-sm"},Ds={class:"col-md-3"},Us={class:"form-label small"},Os={class:"input-group input-group-sm"},Ws={class:"col-md-3"},zs={class:"form-label small"},Bs={key:1,class:"text-secondary small mb-3"},Fs={class:"d-flex justify-content-between align-items-center mb-2"},qs={class:"form-label small mb-0"},Hs={key:2,class:"text-secondary small py-2"},Ks={key:3,class:"menu-item-list"},Gs=["onUpdate:modelValue"],Js=["value"],Ys=["onUpdate:modelValue","placeholder"],Zs=["onUpdate:modelValue"],Xs={class:"btn-group"},Qs=["onClick","disabled","title"],er=["onClick","disabled","title"],tr=["onClick","title"],ar={class:"accordion-item"},sr={class:"accordion-header"},rr={class:"accordion-button collapsed",type:"button","data-bs-toggle":"collapse","data-bs-target":"#cAccMain"},nr={id:"cAccMain",class:"accordion-collapse collapse"},or={class:"accordion-body"},ir={class:"row g-3"},lr={class:"col-md-6"},dr={class:"form-label small"},cr={class:"input-group input-group-sm"},ur={class:"col-md-6"},pr={class:"form-label small"},fr={__name:"LayoutCustomizer",props:{layout:{type:Object,required:!0}},emits:["update:layout"],setup(t,{emit:s}){const{t:a}=Ce(),r=t,d=s,n=q({get:()=>r.layout,set:P=>d("update:layout",P)}),u=new Set(["sidebar-left","sidebar-dark","sidebar-right","sidebar-both","top-nav","top-and-side"]),f=new Set(["sidebar-left","sidebar-dark","sidebar-right","sidebar-both"]),y=q(()=>{var P;return u.has((P=r.layout)==null?void 0:P.kind)}),m=q(()=>{var P;return f.has((P=r.layout)==null?void 0:P.kind)}),l=q(()=>{var w;const P=(w=r.layout)==null?void 0:w.kind;return a(P==="top-nav"||P==="top-and-side"?"designer.topNavMenu":"designer.sidebarMenu")}),o=q(()=>{var w;const P=(w=r.layout)==null?void 0:w.kind;return P==="top-nav"||P==="top-and-side"?"bi-menu-button-wide":"bi-layout-sidebar"}),v=["bi-house-door","bi-list","bi-grid","bi-person","bi-gear","bi-file-text","bi-bar-chart","bi-cart","bi-bell","bi-envelope","bi-calendar","bi-folder","bi-images","bi-book"];function g(){n.value.sidebar||(n.value.sidebar={items:[]}),Array.isArray(n.value.sidebar.items)||(n.value.sidebar.items=[]),n.value.sidebar.items.push({icon:"bi-house-door",label:a("layoutCustomizer.k21"),path:"/"})}function h(P){n.value.sidebar.items.splice(P,1)}function k(P,w){const M=n.value.sidebar.items,S=P+w;if(S<0||S>=M.length)return;const[C]=M.splice(P,1);M.splice(S,0,C)}return(P,w)=>{var M,S;return c(),p("div",ns,[e("div",os,[e("h2",is,[e("button",ls,[w[17]||(w[17]=e("i",{class:"bi bi-window me-2"},null,-1)),E(i(b(a)("layoutCustomizer.k1")),1)])]),e("div",ds,[e("div",cs,[e("div",us,[e("div",ps,[e("label",fs,i(b(a)("layoutCustomizer.k2")),1),ee(e("input",{class:"form-control form-control-sm","onUpdate:modelValue":w[0]||(w[0]=C=>n.value.title.text=C),placeholder:b(a)("layoutCustomizer.k16")},null,8,ms),[[te,n.value.title.text]])]),e("div",vs,[e("label",bs,[E(i(b(a)("layoutCustomizer.k3"))+" ",1),e("span",hs,i(b(a)("layoutCustomizer.k4")),1)]),ee(e("input",{class:"form-control form-control-sm","onUpdate:modelValue":w[1]||(w[1]=C=>n.value.title.logoUrl=C),placeholder:"https://..."},null,512),[[te,n.value.title.logoUrl]])]),e("div",gs,[e("label",ys,i(b(a)("layoutCustomizer.k5")),1),e("div",ws,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[2]||(w[2]=C=>n.value.title.bgColor=C)},null,512),[[te,n.value.title.bgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[3]||(w[3]=C=>n.value.title.bgColor=C)},null,512),[[te,n.value.title.bgColor]])])]),e("div",ks,[e("label",xs,i(b(a)("layoutCustomizer.k6")),1),e("div",$s,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[4]||(w[4]=C=>n.value.title.fgColor=C)},null,512),[[te,n.value.title.fgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[5]||(w[5]=C=>n.value.title.fgColor=C)},null,512),[[te,n.value.title.fgColor]])])]),e("div",_s,[e("label",Cs,i(b(a)("layoutCustomizer.k7")),1),ee(e("input",{type:"number",class:"form-control form-control-sm",min:"40",max:"120","onUpdate:modelValue":w[6]||(w[6]=C=>n.value.title.height=C)},null,512),[[te,n.value.title.height,void 0,{number:!0}]])])])])])]),y.value?(c(),p("div",Ss,[e("h2",As,[e("button",Ps,[e("i",{class:ne(["bi me-2",o.value])},null,2),E(i(l.value),1)])]),e("div",Ts,[e("div",Es,[m.value?(c(),p("div",Ns,[e("div",Rs,[e("label",Ls,i(b(a)("layoutCustomizer.k5")),1),e("div",Is,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[7]||(w[7]=C=>n.value.sidebar.bgColor=C)},null,512),[[te,n.value.sidebar.bgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[8]||(w[8]=C=>n.value.sidebar.bgColor=C)},null,512),[[te,n.value.sidebar.bgColor]])])]),e("div",js,[e("label",Vs,i(b(a)("layoutCustomizer.k6")),1),e("div",Ms,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[9]||(w[9]=C=>n.value.sidebar.fgColor=C)},null,512),[[te,n.value.sidebar.fgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[10]||(w[10]=C=>n.value.sidebar.fgColor=C)},null,512),[[te,n.value.sidebar.fgColor]])])]),e("div",Ds,[e("label",Us,i(b(a)("layoutCustomizer.k8")),1),e("div",Os,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[11]||(w[11]=C=>n.value.sidebar.activeBg=C)},null,512),[[te,n.value.sidebar.activeBg]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[12]||(w[12]=C=>n.value.sidebar.activeBg=C)},null,512),[[te,n.value.sidebar.activeBg]])])]),e("div",Ws,[e("label",zs,i(b(a)("layoutCustomizer.k9")),1),ee(e("input",{type:"number",class:"form-control form-control-sm",min:"160",max:"320","onUpdate:modelValue":w[13]||(w[13]=C=>n.value.sidebar.width=C)},null,512),[[te,n.value.sidebar.width,void 0,{number:!0}]])])])):(c(),p("div",Bs,[w[18]||(w[18]=e("i",{class:"bi bi-info-circle me-1"},null,-1)),E(" "+i(b(a)("layoutCustomizer.k10")),1)])),e("div",Fs,[e("label",qs,i(b(a)("layoutCustomizer.k11")),1),e("button",{class:"btn btn-sm btn-outline-primary",onClick:g},[w[19]||(w[19]=e("i",{class:"bi bi-plus-lg me-1"},null,-1)),E(i(b(a)("layoutCustomizer.k12")),1)])]),(S=(M=n.value.sidebar)==null?void 0:M.items)!=null&&S.length?(c(),p("div",Ks,[(c(!0),p(O,null,X(n.value.sidebar.items,(C,N)=>(c(),p("div",{key:N,class:"menu-item-row"},[ee(e("select",{"onUpdate:modelValue":I=>C.icon=I,class:"form-select form-select-sm icon-select"},[(c(),p(O,null,X(v,I=>e("option",{key:I,value:I},i(I),9,Js)),64))],8,Gs),[[xt,C.icon]]),ee(e("input",{"onUpdate:modelValue":I=>C.label=I,class:"form-control form-control-sm",placeholder:b(a)("layoutCustomizer.k17")},null,8,Ys),[[te,C.label]]),ee(e("input",{"onUpdate:modelValue":I=>C.path=I,class:"form-control form-control-sm",placeholder:"/path"},null,8,Zs),[[te,C.path]]),e("div",Xs,[e("button",{class:"btn btn-sm btn-outline-secondary",onClick:I=>k(N,-1),disabled:N===0,title:b(a)("layoutCustomizer.k18")},[...w[20]||(w[20]=[e("i",{class:"bi bi-arrow-up"},null,-1)])],8,Qs),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:I=>k(N,1),disabled:N===n.value.sidebar.items.length-1,title:b(a)("layoutCustomizer.k19")},[...w[21]||(w[21]=[e("i",{class:"bi bi-arrow-down"},null,-1)])],8,er),e("button",{class:"btn btn-sm btn-outline-danger",onClick:I=>h(N),title:b(a)("layoutCustomizer.k20")},[...w[22]||(w[22]=[e("i",{class:"bi bi-x-lg"},null,-1)])],8,tr)])]))),128))])):(c(),p("div",Hs,i(b(a)("layoutCustomizer.k13")),1))])])])):D("",!0),e("div",ar,[e("h2",sr,[e("button",rr,[w[23]||(w[23]=e("i",{class:"bi bi-columns me-2"},null,-1)),E(i(b(a)("layoutCustomizer.k14")),1)])]),e("div",nr,[e("div",or,[e("div",ir,[e("div",lr,[e("label",dr,i(b(a)("layoutCustomizer.k5")),1),e("div",cr,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":w[14]||(w[14]=C=>n.value.mainArea.bgColor=C)},null,512),[[te,n.value.mainArea.bgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":w[15]||(w[15]=C=>n.value.mainArea.bgColor=C)},null,512),[[te,n.value.mainArea.bgColor]])])]),e("div",ur,[e("label",pr,i(b(a)("layoutCustomizer.k15")),1),ee(e("input",{type:"number",class:"form-control form-control-sm",min:"0",max:"64","onUpdate:modelValue":w[16]||(w[16]=C=>n.value.mainArea.padding=C)},null,512),[[te,n.value.mainArea.padding,void 0,{number:!0}]])])])])])])])}}},mr=xe(fr,[["__scopeId","data-v-0fdebd42"]]),vr=["src"],br={class:"mini-title-text"},hr={class:"mini-menu-label"},gr={key:0,class:"mini-menu-empty"},yr=["src"],wr={class:"mini-title-text"},kr={class:"mini-topnav"},xr=["src"],$r={class:"mini-title-text"},_r={class:"mini-menu-label"},Cr={key:0,class:"mini-menu-empty"},Sr={class:"mini-menu-label"},Ar={key:0,class:"mini-menu-empty"},Pr={class:"mini-center"},Tr={class:"mini-title-text"},Er={class:"mini-title-text"},Nr={class:"mini-topnav"},Rr={class:"mini-menu-label"},Lr={key:0,class:"mini-menu-empty"},Ir={class:"mini-title-text"},jr={class:"mini-topnav"},Vr={class:"mini-title-text"},Mr={class:"mini-split-list"},Dr={class:"mini-title-text"},ht=400,Te=240,Ur={__name:"LayoutPreview",props:{layout:{type:Object,required:!0}},setup(t){const s=t,a=q(()=>{var h;return((h=s.layout)==null?void 0:h.kind)||"sidebar-left"}),r=q(()=>{var h;return((h=s.layout)==null?void 0:h.title)||{}}),d=q(()=>{var h;return((h=s.layout)==null?void 0:h.sidebar)||{}}),n=q(()=>{var h;return((h=s.layout)==null?void 0:h.mainArea)||{}}),u=q(()=>d.value.items||[]),f=q(()=>Te/600),y=q(()=>ht/1e3),m=q(()=>Math.max(18,(r.value.height||60)*f.value)),l=q(()=>Math.max(40,(d.value.width||220)*y.value)),o=q(()=>Math.max(4,(n.value.padding||16)*y.value)),v=q(()=>{const h=a.value;return h==="sidebar-right"?"sidebar-right":h==="sidebar-both"?"sidebar-both":h==="top-and-side"?"top-and-side":h==="hero-landing"?"hero-landing":h==="split-panel"?"split-panel":h==="card-grid"?"card-grid":h==="top-nav"?"top-nav":"sidebar-left"});function g(h,k){return(h||[]).slice(0,k)}return(h,k)=>(c(),p("div",{class:"mini-wrapper",style:Z({width:ht+"px",height:Te+"px"})},[v.value==="sidebar-left"?(c(),p(O,{key:0},[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[r.value.logoUrl?(c(),p("img",{key:0,src:r.value.logoUrl,class:"mini-logo",alt:"logo"},null,8,vr)):D("",!0),e("span",br,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-body",style:Z({height:Te-m.value+"px"})},[e("div",{class:"mini-sidebar",style:Z({width:l.value+"px",backgroundColor:d.value.bgColor||(a.value==="sidebar-dark"?"#1e2a3a":"#e2e8f0"),color:d.value.fgColor||(a.value==="sidebar-dark"?"#cfd6de":"#334155")})},[(c(!0),p(O,null,X(g(u.value,8),(P,w)=>(c(),p("div",{key:w,class:ne(["mini-menu-item",{active:w===0}]),style:Z({backgroundColor:w===0?d.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ne([P.icon,"mini-menu-icon"])},null,2),e("span",hr,i(P.label),1)],6))),128)),u.value.length?D("",!0):(c(),p("div",gr,"(메뉴 없음)"))],4),e("div",{class:"mini-main",style:Z({backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[0]||(k[0]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)],4)],64)):v.value==="top-nav"?(c(),p(O,{key:1},[e("div",{class:"mini-title mini-title--nav",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[r.value.logoUrl?(c(),p("img",{key:0,src:r.value.logoUrl,class:"mini-logo",alt:"logo"},null,8,yr)):D("",!0),e("span",wr,i(r.value.text||"My App"),1),e("div",kr,[(c(!0),p(O,null,X(g(u.value,5),(P,w)=>(c(),p("span",{key:w,class:"mini-topnav-item"},i(P.label),1))),128))])],4),e("div",{class:"mini-main mini-main--full",style:Z({height:Te-m.value+"px",backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[1]||(k[1]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)],64)):v.value==="sidebar-right"?(c(),p(O,{key:2},[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[r.value.logoUrl?(c(),p("img",{key:0,src:r.value.logoUrl,class:"mini-logo",alt:"logo"},null,8,xr)):D("",!0),e("span",$r,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-body",style:Z({height:Te-m.value+"px"})},[e("div",{class:"mini-main",style:Z({backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[2]||(k[2]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4),e("div",{class:"mini-sidebar",style:Z({width:l.value+"px",backgroundColor:d.value.bgColor||"#e2e8f0",color:d.value.fgColor||"#334155"})},[(c(!0),p(O,null,X(g(u.value,8),(P,w)=>(c(),p("div",{key:w,class:ne(["mini-menu-item",{active:w===0}]),style:Z({backgroundColor:w===0?d.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ne([P.icon,"mini-menu-icon"])},null,2),e("span",_r,i(P.label),1)],6))),128)),u.value.length?D("",!0):(c(),p("div",Cr,"(메뉴 없음)"))],4)],4)],64)):v.value==="sidebar-both"?(c(),p("div",{key:3,class:"mini-body",style:Z({height:Te+"px"})},[e("div",{class:"mini-sidebar",style:Z({width:l.value+"px",backgroundColor:d.value.bgColor||"#1e2a3a",color:d.value.fgColor||"#cfd6de"})},[(c(!0),p(O,null,X(g(u.value,8),(P,w)=>(c(),p("div",{key:w,class:ne(["mini-menu-item",{active:w===0}]),style:Z({backgroundColor:w===0?d.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ne([P.icon,"mini-menu-icon"])},null,2),e("span",Sr,i(P.label),1)],6))),128)),u.value.length?D("",!0):(c(),p("div",Ar,"(메뉴 없음)"))],4),e("div",Pr,[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Tr,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-main",style:Z({backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[3]||(k[3]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)]),e("div",{class:"mini-sidebar mini-sidebar--aux",style:Z({width:Math.min(l.value,70)+"px",backgroundColor:"#f1f5f9",color:"#64748b"})},[...k[4]||(k[4]=[ce('<div class="mini-menu-item aux-dim" data-v-582ff2b9><div class="mini-menu-placeholder" data-v-582ff2b9></div></div><div class="mini-menu-item aux-dim" data-v-582ff2b9><div class="mini-menu-placeholder" data-v-582ff2b9></div></div><div class="mini-menu-item aux-dim" data-v-582ff2b9><div class="mini-menu-placeholder short" data-v-582ff2b9></div></div>',3)])],4)],4)):v.value==="top-and-side"?(c(),p(O,{key:4},[e("div",{class:"mini-title mini-title--nav",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#1e2a3a",color:r.value.fgColor||"#ffffff"})},[e("span",Er,i(r.value.text||"My App"),1),e("div",Nr,[(c(!0),p(O,null,X(g(u.value,3),(P,w)=>(c(),p("span",{key:w,class:"mini-topnav-item"},i(P.label),1))),128))])],4),e("div",{class:"mini-body",style:Z({height:Te-m.value+"px"})},[e("div",{class:"mini-sidebar",style:Z({width:l.value+"px",backgroundColor:d.value.bgColor||"#e2e8f0",color:d.value.fgColor||"#334155"})},[(c(!0),p(O,null,X(g(u.value.slice(3),6),(P,w)=>(c(),p("div",{key:w,class:ne(["mini-menu-item mini-menu-item--sub",{active:w===0}]),style:Z({backgroundColor:w===0?d.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ne([P.icon,"mini-menu-icon"])},null,2),e("span",Rr,i(P.label),1)],6))),128)),u.value.length<=3?(c(),p("div",Lr,"(서브 메뉴)")):D("",!0)],4),e("div",{class:"mini-main",style:Z({backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[...k[5]||(k[5]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)],4)],64)):v.value==="hero-landing"?(c(),p(O,{key:5},[e("div",{class:"mini-title mini-title--nav mini-title--compact",style:Z({backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Ir,i(r.value.text||"Landing"),1),e("div",jr,[(c(!0),p(O,null,X(g(u.value,4),(P,w)=>(c(),p("span",{key:w,class:"mini-topnav-item"},i(P.label),1))),128)),k[6]||(k[6]=e("span",{class:"mini-topnav-cta"},"시작",-1))])],4),e("div",{class:"mini-hero",style:Z({backgroundColor:n.value.bgColor||"#eef2ff"})},[...k[7]||(k[7]=[ce('<div class="mini-hero-title" data-v-582ff2b9></div><div class="mini-hero-sub" data-v-582ff2b9></div><div class="mini-hero-buttons" data-v-582ff2b9><div class="mini-hero-btn primary" data-v-582ff2b9></div><div class="mini-hero-btn" data-v-582ff2b9></div></div>',3)])],4),k[8]||(k[8]=e("div",{class:"mini-landing-features"},[e("div",{class:"mini-landing-card"}),e("div",{class:"mini-landing-card"}),e("div",{class:"mini-landing-card"})],-1))],64)):v.value==="split-panel"?(c(),p(O,{key:6},[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Vr,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-split",style:Z({height:Te-m.value+"px",backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[e("div",Mr,[(c(),p(O,null,X(5,P=>e("div",{key:P,class:ne(["mini-split-row",{active:P===1}])},null,2)),64))]),k[9]||(k[9]=ce('<div class="mini-split-detail" data-v-582ff2b9><div class="mini-split-detail-title" data-v-582ff2b9></div><div class="mini-split-detail-line" data-v-582ff2b9></div><div class="mini-split-detail-line" data-v-582ff2b9></div><div class="mini-split-detail-line" data-v-582ff2b9></div></div>',1))],4)],64)):v.value==="card-grid"?(c(),p(O,{key:7},[e("div",{class:"mini-title",style:Z({height:m.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Dr,i(r.value.text||"My App"),1)],4),e("div",{class:"mini-grid",style:Z({height:Te-m.value+"px",backgroundColor:n.value.bgColor||"#f5f7fa",padding:o.value+"px"})},[(c(),p(O,null,X(6,P=>e("div",{key:P,class:"mini-grid-card"},[...k[10]||(k[10]=[e("div",{class:"mini-grid-card-dot"},null,-1),e("div",{class:"mini-grid-card-line"},null,-1)])])),64))],4)],64)):D("",!0)],4))}},Or=xe(Ur,[["__scopeId","data-v-582ff2b9"]]),Wr={class:"d-flex justify-content-between align-items-center mb-3"},zr={class:"text-secondary small mb-0"},Br={class:"text-muted"},Fr={class:"save-indicator"},qr={key:0,class:"text-secondary small"},Hr={key:1,class:"text-danger small"},Kr={class:"row g-3"},Gr={class:"col-lg-6"},Jr={class:"mb-2"},Yr={class:"col-lg-6"},Zr={class:"right-sticky"},Xr={class:"mb-2"},Qr={class:"mb-2 mt-4"},en=500,tn={__name:"LayoutTab",setup(t){var g;const{t:s}=Ce(),a=Ke(),{activeId:r,activeProject:d,saving:n}=rt(a),u=W("idle"),f=W(null);let y=null;function m(h){const k={...h||{}};return k.kind=k.kind||"sidebar-left",k.title={text:"My App",logoUrl:"",bgColor:"#ffffff",fgColor:"#0f172a",height:60,...k.title||{}},k.sidebar={items:[],bgColor:"#1e2a3a",fgColor:"#cfd6de",width:220,activeBg:"#0d6efd",...k.sidebar||{}},Array.isArray(k.sidebar.items)||(k.sidebar.items=[]),k.mainArea={bgColor:"#f5f7fa",padding:16,...k.mainArea||{}},k}const l=W(m((g=d.value)==null?void 0:g.layout));let o=JSON.stringify(l.value);ke(()=>{var h;return(h=d.value)==null?void 0:h.id},()=>{var h;l.value=m((h=d.value)==null?void 0:h.layout),o=JSON.stringify(l.value),u.value="idle",y&&(clearTimeout(y),y=null)}),ke(l,()=>{r.value&&JSON.stringify(l.value)!==o&&(u.value="pending",y&&clearTimeout(y),y=setTimeout(async()=>{if(y=null,JSON.stringify(l.value)===o){u.value="idle";return}u.value="saving";try{await a.savePatch(r.value,{layout:l.value}),o=JSON.stringify(l.value),u.value="saved",f.value&&clearTimeout(f.value),f.value=setTimeout(()=>{u.value="idle",f.value=null},2e3)}catch{u.value="error"}},en))},{deep:!0}),He(async()=>{if(y&&(clearTimeout(y),y=null,r.value&&JSON.stringify(l.value)!==o))try{await a.savePatch(r.value,{layout:l.value})}catch{}f.value&&clearTimeout(f.value)});function v(h){l.value={...l.value,kind:h}}return(h,k)=>(c(),p("div",null,[e("div",Wr,[e("p",zr,[E(i(b(s)("designer.layoutHint"))+" ",1),e("span",Br,i(b(s)("designer.autoSaved")),1)]),e("div",Fr,[u.value==="pending"?(c(),p("span",qr,[k[1]||(k[1]=e("i",{class:"bi bi-pencil-square me-1"},null,-1)),E(i(b(s)("designer.editing")),1)])):u.value==="error"?(c(),p("span",Hr,[k[2]||(k[2]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(s)("designer.saveFailed")),1)])):D("",!0)])]),e("div",Kr,[e("div",Gr,[e("h6",Jr,[k[3]||(k[3]=e("i",{class:"bi bi-grid-1x2 me-1"},null,-1)),E(i(b(s)("designer.pickStructure")),1)]),Re(rs,{"model-value":l.value.kind,"onUpdate:modelValue":v},null,8,["model-value"])]),e("div",Yr,[e("div",Zr,[e("h6",Xr,[k[4]||(k[4]=e("i",{class:"bi bi-eye me-1"},null,-1)),E(i(b(s)("designer.preview")),1)]),Re(Or,{layout:l.value},null,8,["layout"]),e("h6",Qr,[k[5]||(k[5]=e("i",{class:"bi bi-sliders me-1"},null,-1)),E(i(b(s)("designer.details")),1)]),Re(mr,{layout:l.value,"onUpdate:layout":k[0]||(k[0]=P=>l.value=P)},null,8,["layout"])])])])]))}},an=xe(tn,[["__scopeId","data-v-d21e1ea0"]]);function sn(t){const s=String(t.basePath||t.base_path||"").replace(/\/+$/,"");if(!/^\/api\/(?!admin(?:\/|$)|auth(?:\/|$))[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(s))return null;const a=(t.routes||[]).map(m=>{const l=String(m.path??"").replace(/\/+$/,""),o=l===s||l.startsWith(s+"/")?l:s+(l?"/"+l.replace(/^\//,""):"");return{method:String(m.method||"").toUpperCase(),path:o,handlerName:m.handler||m.handlerName}}),r=(m,l)=>{const o=a.filter(v=>v.method===m&&v.path===l);return o.length===1?o[0]:void 0},d=r("GET",s);if(!d)return null;const n=a.filter(m=>m.method==="GET"&&/^\/:[A-Za-z_]\w*$/.test(m.path.slice(s.length))),u=n.length===1?n[0]:void 0,f=u==null?void 0:u.path.slice(s.length+2);if(f&&!Oe(f))return null;const y=u&&(r("PUT",u.path)||r("PATCH",u.path));return{id:t.id,base:s,key:f,list:d,detail:u,create:r("POST",s),edit:y}}async function rn(t,s){const a=sn(t);return a?(await Promise.all([a.create,a.edit].filter(Boolean).map(async r=>{var o,v;const{method:d,path:n,handlerName:u}=r,f=await Promise.allSettled([s("/api/admin/routes/parameters",{method:d,fullPath:n}),u?s("/api/admin/screen-wizard/analyze",{controllerId:t.name||t.id,handler:u}):null]),y=(((o=f[0].value)==null?void 0:o.parameters)||[]).filter(g=>g.in==="body"),m=f[1].value,l=(m==null?void 0:m.method)===d&&((v=m==null?void 0:m.fullPath)==null?void 0:v.replace(/\/+$/,""))===n?(m.inputs||[]).filter(g=>["body","body-or-query"].includes(g.source)):[];r.fields=At([],[...y,...l],n).filter(g=>g.name!==a.key)})),a):null}const gt={ko:["목록","상세","등록","수정","현재 값","저장"],en:["List","Details","Create","Edit","Current values","Save"]};function nn(t,s,a,r=s==null?void 0:s.key,d="ko"){var N,I,H,R;const[n,u,f,y,m,l]=gt[d]||gt.en;if(!(s!=null&&s.list)||!(a!=null&&a.trim())||/[<>{}\x00-\x1f]|\*\//.test(a)||s.detail&&!Oe(r))return[];const o="/work/"+s.base.slice(5);let v=o;for(let F=2;t.some(U=>{var T;return U.path===v||((T=U.path)==null?void 0:T.startsWith(v+"/"))});F++)v=o+"-"+F;function g(F,U,T=""){return{...St({title:a.trim()+" "+U,path:v+T}),screenKind:F}}const h=g("list",n),k=s.detail&&g("detail",u,"/detail/:"+s.key),P=((I=(N=s.create)==null?void 0:N.fields)==null?void 0:I.length)&&g("form-new",f,"/new"),w=k&&((R=(H=s.edit)==null?void 0:H.fields)==null?void 0:R.length)&&g("form-edit",y,"/edit/:"+s.key);function M(F,U,T,j){const L=De({kind:U});return L.title=T,j&&(L.source=ia("endpoint",{...j,controllerId:s.id}),j.handlerName&&(L.source.handlerName=j.handlerName)),F.rows.push(Ue({widgets:[L]})),L}function S(F,U,T){F.onRowClick=at({action:"navigate",target:U.id,params:T?{[s.key]:"row."+T}:{}})}const C=M(h,"list",h.title,s.list);C.config.maxRows=30,k&&(S(C,k,r),M(k,"detail",k.title,s.detail),w&&S(M(k,"button",y),w,s.key),S(M(k,"button",n),h)),P&&S(M(h,"button",f),P);for(const[F,U]of[[P,s.create],[w,s.edit]]){if(!F)continue;F===w&&M(F,"detail",m,s.detail);const T=M(F,"form",F.title,U),j=U.fields.map(L=>{const x={...L};return F===w&&x.default===""&&delete x.default,x});T.config={fields:j,buttonLabel:l,submitLabel:l,confirmBeforeSubmit:!0},S(M(F,"button",n),h)}return[h,k,P,w].filter(Boolean)}const on=["disabled"],ln={id:"resource-title"},dn=["disabled","aria-label"],cn={class:"content"},un=["disabled"],pn={value:"",disabled:""},fn=["value"],mn={key:0,role:"status",class:"text-secondary"},vn={class:"inputs"},bn={key:0},hn={key:0,class:"text-danger"},gn={key:1,class:"text-danger"},yn={key:0},wn={key:2},kn={key:3,class:"text-warning-emphasis"},xn={key:2,class:"text-danger",role:"alert"},$n=["disabled"],_n={__name:"ResourceScreens",props:{screens:Array,saving:Boolean,save:Function},setup(t){const s=t,a=(S,C)=>me.value==="ko"?S:C,r=W(null),d=W([]),n=W(""),u=W(""),f=W(""),y=W(null),m=W(!1),l=W(!1),o=W("");let v;function g(){v==null||v.abort()}He(g);async function h(S){var I,H;g();const C=v=new AbortController;m.value=!0,o.value="";const N=async(R,F={})=>{var T;return(T=(await Ve.get(R,{params:F,signal:C.signal,timeout:9e3})).data)==null?void 0:T.data};try{await S(N,C.signal)}catch(R){C.signal.aborted||(o.value=((H=(I=R.response)==null?void 0:I.data)==null?void 0:H.message)||R.message)}finally{C===v&&(m.value=!1)}}function k(){y.value=null,n.value="",u.value="",d.value=[],r.value.showModal(),h(async(S,C)=>{const N=await S("/api/admin/controllers/paged",{page:1,perPage:200});C.aborted||(d.value=(N||[]).filter(I=>!/^\/api\/(admin|auth)(\/|$)/i.test(I.base_path||I.basePath||"")))})}function P(){var C;y.value=null;const S=d.value.find(N=>N.id===n.value);u.value=((C=S==null?void 0:S.name)==null?void 0:C.replace(/Controller$/,""))||"",h(async(N,I)=>{if(!S)return;const H=await N("/api/admin/controllers/"+encodeURIComponent(S.id));if(I.aborted)return;const R=await rn({...S,...H},N);I.aborted||(R||(o.value=a("GET 목록 경로가 있는 업무 컨트롤러를 선택하세요.","Choose a resource controller with a GET collection route.")),f.value=(R==null?void 0:R.key)||"",y.value=R)})}const w=q(()=>nn(s.screens,y.value,u.value,f.value.trim(),me.value));async function M(){var S,C;if(!(!w.value.length||s.saving||m.value||l.value)){l.value=!0;try{await s.save([...s.screens,...w.value]),r.value.close()}catch(N){o.value=((C=(S=N.response)==null?void 0:S.data)==null?void 0:C.message)||N.message}finally{l.value=!1}}}return(S,C)=>(c(),p(O,null,[e("button",{type:"button",class:"btn btn-sm btn-outline-primary me-2",disabled:t.saving,onClick:k},[C[5]||(C[5]=e("i",{class:"bi bi-collection me-1"},null,-1)),E(i(a("업무 화면 묶음","Resource screens")),1)],8,on),(c(),Le(Xt,{to:"body"},[e("dialog",{ref_key:"dialog",ref:r,"aria-labelledby":"resource-title",onCancel:C[4]||(C[4]=Fe(()=>{},["prevent"])),onClose:g},[e("form",{onSubmit:Fe(M,["prevent"])},[e("header",null,[e("strong",ln,i(a("업무 화면 묶음","Resource screens")),1),e("button",{type:"button",class:"btn-close",disabled:l.value,"aria-label":a("닫기","Close"),onClick:C[0]||(C[0]=N=>r.value.close())},null,8,dn)]),e("div",cn,[e("label",null,[E(i(a("컨트롤러","Controller"))+" ",1),ee(e("select",{class:"form-select","onUpdate:modelValue":C[1]||(C[1]=N=>n.value=N),disabled:l.value,onChange:P},[e("option",pn,i(a("연결할 컨트롤러 선택","Choose a controller")),1),(c(!0),p(O,null,X(d.value,N=>(c(),p("option",{key:N.id,value:N.id},i(N.name)+" · "+i(N.base_path||N.basePath),9,fn))),128))],40,un),[[xt,n.value]])]),m.value?(c(),p("div",mn,i(a("API 구성 확인 중…","Reading API metadata…")),1)):y.value?(c(),p(O,{key:1},[e("div",vn,[e("label",null,[E(i(a("업무 이름","Resource name")),1),ee(e("input",{class:"form-control","onUpdate:modelValue":C[2]||(C[2]=N=>u.value=N),maxlength:"48",required:""},null,512),[[te,u.value]])]),y.value.detail?(c(),p("label",bn,[E(i(a("목록의 고유값 필드","Unique field in list")),1),ee(e("input",{class:"form-control","onUpdate:modelValue":C[3]||(C[3]=N=>f.value=N),maxlength:"80",required:""},null,512),[[te,f.value]])])):D("",!0)]),y.value.detail&&!b(Oe)(f.value.trim())?(c(),p("div",hn,i(a("목록 응답의 필드명을 확인하세요.","Check the row identifier.")),1)):u.value.trim()&&!w.value.length?(c(),p("div",gn,i(a("업무 이름에서 특수 기호를 빼 주세요.","Remove special characters from the name.")),1)):D("",!0),(c(!0),p(O,null,X(w.value,N=>(c(),p("article",{key:N.screenKind},[e("strong",null,i(N.title),1),(c(!0),p(O,null,X(N.rows.flatMap(I=>I.widgets).filter(I=>I.source),I=>{var H;return c(),p("div",{key:I.id},[e("code",null,i(I.source.method)+" "+i(I.source.path),1),(H=I.config.fields)!=null&&H.length?(c(),p("small",yn,i(I.config.fields.map(R=>R.label).join(" · ")),1)):D("",!0)])}),128))]))),128)),y.value.detail&&w.value.length?(c(),p("small",wn,i(a("선택한 행","Selected row"))+" · "+i(f.value)+" → :"+i(y.value.key),1)):D("",!0),y.value.create&&!y.value.create.fields.length||y.value.edit&&!y.value.edit.fields.length?(c(),p("small",kn,i(a("입력란을 찾지 못한 폼은 제외했습니다. 연결된 서비스와 SQL을 확인하세요.","Forms without fields were skipped. Check the service and SQL.")),1)):D("",!0)],64)):D("",!0),o.value?(c(),p("div",xn,i(o.value),1)):D("",!0)]),e("footer",null,[e("small",null,i(a("화면만 추가합니다. 업무 데이터는 바뀌지 않습니다.","Only screen definitions are saved.")),1),e("button",{type:"submit",class:"btn btn-primary",disabled:l.value||m.value||t.saving||!w.value.length},i(w.value.length?a(w.value.length+"개 화면 추가","Add "+w.value.length+" screens"):a("화면 추가","Add screens")),9,$n)])],32)],544)]))],64))}},Cn=xe(_n,[["__scopeId","data-v-277159cb"]]),lt=t=>((t==null?void 0:t.rows)||[]).flatMap(s=>s.widgets||[]).filter(s=>da(s.kind));function Ot(t){return t.flatMap(s=>lt(s).filter(a=>{var r;return((r=a.onRowClick)==null?void 0:r.action)==="navigate"}).map(a=>({screen:s,widget:a,target:t.find(r=>r.id===a.onRowClick.target),issues:la(a,t,s.id)})))}function Sn(t,s,a){var y;const r=JSON.parse(JSON.stringify(t));r.id=Xe("screen"),r.title+=a,r.header&&(r.header.title=r.title);let d=1;const n=t.path.replace(/^\/([^/:{]+)/,"/$1-copy"),u=n===t.path?"/copy"+n:n;for(r.path=u;s.some(m=>m.path===r.path);)r.path=u.replace(/-copy(?=\/|$)|^\/copy(?=\/|$)/,m=>m+"-"+ ++d);const f=new Map;for(const m of r.rows||[]){m.id=Xe("row");for(const l of m.widgets)f.set(l.id,Xe("wdg")),l.id=f.get(l.id)}for(const m of r.rows||[])for(const l of m.widgets)for(const o of["targetWidgetId","refreshTargetWidgetId"])f.has((y=l.config)==null?void 0:y[o])&&(l.config[o]=f.get(l.config[o]));return r}function An(t,s,a,r,d={},n=""){var g;const u=t.find(h=>h.id===s),f=t.find(h=>h.id===r);if(!u||s===r||r&&!f)throw Error("Invalid destination");const y=!a,m=y?De({kind:"button"}):lt(u).find(h=>h.id===a);if(!m||y&&!f)throw Error("Invalid trigger");const l={};for(const h of f?Ye(f):[]){const k=(g=d[h.name])==null?void 0:g.trim();if(!(!h.required&&!k)){if(m.kind==="button"&&!Ye(u).some(P=>P.name===k)||!Oe(h.name)||!Oe(k))throw Error("Invalid row field");l[h.name]="row."+k}}const o=f?at({action:"navigate",target:r,params:l}):at(),v=y?[...u.rows,Ue({widgets:[{...m,title:n.trim()||f.title,onRowClick:o}]})]:u.rows.map(h=>({...h,widgets:h.widgets.map(k=>k.id===a?{...k,onRowClick:o}:k)}));return t.map(h=>h===u?{...u,rows:v}:h)}const Pn={class:"flow"},Tn={class:"summary"},En=["aria-expanded"],Nn={key:1},Rn=["onClick"],Ln=["onClick"],In={key:1,class:"text-danger"},jn=["onClick"],Vn={class:"config"},Mn=["value"],Dn=["value"],Un=["value"],On={value:""},Wn=["value"],zn=["value"],Bn={value:""},Fn=["value"],qn={key:0,class:"mb-0"},Hn={key:1,class:"parameters"},Kn={key:0},Gn=["placeholder"],Jn=["onUpdate:modelValue"],Yn={id:"flow-fields"},Zn=["value"],Xn={class:"actions"},Qn={role:"status"},eo=["disabled"],to=["disabled"],ao={__name:"ScreenFlow",props:{screens:Array,saving:Boolean,save:Function},emits:["edit"],setup(t,{emit:s}){const a=t,r=s,d=(U,T)=>me.value==="ko"?U:T,n=W(""),u=W(""),f=W(""),y=W({}),m=W(""),l=W(!1),o=W(""),v=q(()=>a.screens.find(U=>U.id===n.value)),g=q(()=>lt(v.value)),h=q(()=>g.value.find(U=>U.id===u.value)),k=q(()=>!h.value||h.value.kind==="button"),P=q(()=>a.screens.filter(U=>U!==v.value)),w=q(()=>P.value.find(U=>U.id===f.value)),M=q(()=>w.value?Ye(w.value):[]),S=q(()=>v.value?Ye(v.value).map(U=>U.name):[]),C=q(()=>M.value.some(U=>(U.required||!!y.value[U.name])&&(k.value&&!S.value.includes(y.value[U.name])||!Oe(y.value[U.name])))),N=q(()=>Ot(a.screens));function I(U,T){var j;n.value=U,H(T??((j=g.value.find(L=>L.kind!=="button"))==null?void 0:j.id)??"")}function H(U){var j;u.value=U;const T=(j=h.value)==null?void 0:j.onRowClick;R((T==null?void 0:T.target)||"")}function R(U){var j;f.value=U,m.value="";const T=(j=h.value)==null?void 0:j.onRowClick;y.value=Object.fromEntries(M.value.map(L=>{var x,$;return[L.name,(T==null?void 0:T.target)===U&&(($=(x=T.params)==null?void 0:x[L.name])!=null&&$.startsWith("row."))?T.params[L.name].slice(4):!L.required&&k.value&&!S.value.includes(L.name)?"":L.name]}))}ke(()=>a.screens,U=>{var T;(!v.value||u.value&&!h.value)&&I(((T=U[0])==null?void 0:T.id)||""),w.value||(f.value="")},{immediate:!0});async function F(U=!1){try{const T=An(a.screens,n.value,u.value,U?"":f.value,y.value,m.value),j=u.value||T.find(L=>L.id===n.value).rows.at(-1).widgets[0].id;await a.save(T),H(j),o.value=U?d("연결을 해제했습니다.","Link removed."):d("저장했습니다. 미리보기에서 확인하세요.","Saved. Try the preview.")}catch(T){o.value=T.message}}return(U,T)=>{var j,L;return c(),p("section",Pn,[e("div",Tn,[e("strong",null,[T[8]||(T[8]=e("i",{class:"bi bi-diagram-3"},null,-1)),E(" "+i(d("화면 연결","Screen links"))+" · "+i(N.value.length),1)]),t.screens.length>1?(c(),p("button",{key:0,type:"button",class:"btn btn-sm btn-outline-primary","aria-expanded":l.value,onClick:T[0]||(T[0]=x=>{l.value=!l.value,o.value=""})},i(l.value?d("접기","Collapse"):d("연결 편집","Edit links")),9,En)):(c(),p("small",Nn,i(d("화면을 하나 더 만들면 서로 연결할 수 있습니다.","Add a second screen to connect them.")),1))]),(c(!0),p(O,null,X(N.value,x=>(c(),p("div",{key:x.screen.id+x.widget.id,class:"link-row"},[e("button",{type:"button",onClick:$=>r("edit",x.screen)},i(x.screen.title),9,Rn),e("span",null,i(x.widget.title||x.widget.kind),1),T[9]||(T[9]=E(" → ",-1)),x.target?(c(),p("button",{key:0,type:"button",onClick:$=>r("edit",x.target)},i(x.target.title),9,Ln)):D("",!0),x.issues.length?(c(),p("small",In,i(x.issues[0].message),1)):D("",!0),e("button",{type:"button",class:"ms-auto",onClick:$=>{l.value=!0,I(x.screen.id,x.widget.id),o.value=""}},i(d("수정","Edit")),9,jn)]))),128)),l.value&&t.screens.length>1?(c(),p("div",{key:0,class:"link-editor",onInput:T[7]||(T[7]=x=>o.value="")},[e("div",Vn,[e("label",null,[E(i(d("출발 화면","From"))+" ",1),e("select",{class:"form-select form-select-sm",value:n.value,onChange:T[1]||(T[1]=x=>I(x.target.value))},[(c(!0),p(O,null,X(t.screens,x=>(c(),p("option",{value:x.id,key:x.id},i(x.title)+" · "+i(x.path),9,Dn))),128))],40,Mn)]),e("label",null,[E(i(d("누를 항목","Trigger"))+" ",1),e("select",{class:"form-select form-select-sm",value:u.value,onChange:T[2]||(T[2]=x=>H(x.target.value))},[e("option",On,i(d("＋ 이동 버튼 추가","＋ New navigation button")),1),(c(!0),p(O,null,X(g.value,(x,$)=>(c(),p("option",{key:x.id,value:x.id},i($+1)+". "+i(x.title||x.kind)+" · "+i(x.kind==="button"?d("버튼","Button"):d("행 선택","Row click")),9,Wn))),128))],40,Un)]),e("label",null,[E(i(d("도착 화면","To"))+" ",1),e("select",{class:"form-select form-select-sm",value:f.value,onChange:T[3]||(T[3]=x=>R(x.target.value))},[e("option",Bn,i(d("화면 선택","Choose destination")),1),(c(!0),p(O,null,X(P.value,x=>(c(),p("option",{key:x.id,value:x.id},i(x.title)+" · "+i(x.path),9,Fn))),128))],40,zn)])]),k.value&&C.value?(c(),p("p",qn,i(d("행의 값이 필요한 화면입니다. 목록에서 행 선택을 사용하세요.","Select a list row to pass its value.")),1)):w.value?(c(),p("div",Hn,[u.value?D("",!0):(c(),p("label",Kn,[E(i(d("버튼 이름","Button label"))+" ",1),ee(e("input",{class:"form-control form-control-sm","onUpdate:modelValue":T[4]||(T[4]=x=>m.value=x),placeholder:w.value.title},null,8,Gn),[[te,m.value]])])),!k.value||S.value.length?(c(),p(O,{key:1},[(c(!0),p(O,null,X(M.value,x=>(c(),p("label",{key:x.name},[E(i(x.name)+i(x.required?" *":"")+" ← row. ",1),ee(e("input",{"onUpdate:modelValue":$=>y.value[x.name]=$,class:"form-control form-control-sm",list:"flow-fields"},null,8,Jn),[[te,y.value[x.name],void 0,{trim:!0}]])]))),128)),e("datalist",Yn,[(c(!0),p(O,null,X(k.value?S.value:b(ca)(h.value),x=>(c(),p("option",{key:x,value:x},null,8,Zn))),128))])],64)):D("",!0)])):D("",!0),e("div",Xn,[e("span",Qn,i(o.value),1),(L=(j=h.value)==null?void 0:j.onRowClick)!=null&&L.target?(c(),p("button",{key:0,type:"button",class:"btn btn-sm btn-outline-secondary ms-auto",disabled:t.saving,onClick:T[5]||(T[5]=x=>F(!0))},i(d("연결 해제","Unlink")),9,eo)):D("",!0),e("button",{type:"button",class:"btn btn-sm btn-primary",disabled:t.saving||!w.value||C.value,onClick:T[6]||(T[6]=x=>F())},i(d("연결 저장","Save link")),9,to)])],32)):D("",!0)])}}},so=xe(ao,[["__scopeId","data-v-fa6d20c6"]]),ro={class:"modal-content"},no={class:"modal-header"},oo={class:"modal-title"},io={key:0,class:"text-muted fs-6"},lo={key:0,class:"modal-body"},co={class:"text-muted small mb-3"},uo={class:"row g-3"},po=["onClick","onMouseenter"],fo={class:"kind-icon"},mo={viewBox:"0 0 80 60",xmlns:"http://www.w3.org/2000/svg"},vo=["x1","x2"],bo=["y1","y2"],ho={class:"kind-body"},go={class:"kind-label"},yo={class:"kind-desc"},wo={key:1,class:"modal-body"},ko={class:"mb-3"},xo={class:"form-label"},$o=["placeholder"],_o={class:"form-text"},Co={class:"mb-3"},So={class:"form-label"},Ao={class:"form-text"},Po={key:0,class:"form-text text-primary d-flex align-items-start gap-1 mt-1"},To=["innerHTML"],Eo={key:1,class:"alert alert-warning py-2 px-2 small mt-2 mb-0"},No=["innerHTML"],Ro={class:"alert alert-info small mb-0 py-2"},Lo={key:0,class:"text-danger small mt-2"},Io={class:"modal-footer"},jo={__name:"ScreenCreateModal",emits:["close","created"],setup(t,{emit:s}){const{t:a}=Ce(),r=s,d=[{kind:"fileTransfer",label:me.value==="ko"?"파일 전송":"File transfer",description:me.value==="ko"?"이미지 미리보기 · 업로드 · 내려받기":"Preview, upload and download images",category:"form",icon:"fileTransfer"},{kind:"list",label:a("screenCreate.k1"),description:a("screenCreate.k2"),category:"data",icon:"list"},{kind:"detail",label:a("screenCreate.k3"),description:a("screenCreate.k4"),category:"data",icon:"detail"},{kind:"form-new",label:a("screenCreate.k5"),description:a("screenCreate.k6"),category:"form",icon:"form-new"},{kind:"form-edit",label:a("screenCreate.k7"),description:a("screenCreate.k8"),category:"form",icon:"form-edit"},{kind:"dashboard",label:a("screenCreate.k9"),description:a("screenCreate.k10"),category:"summary",icon:"dashboard"},{kind:"kanban",label:a("screenCreate.k11"),description:a("screenCreate.k12"),category:"summary",icon:"kanban"},{kind:"calendar",label:a("screenCreate.k13"),description:a("screenCreate.k14"),category:"summary",icon:"calendar"},{kind:"chart",label:a("screenCreate.k15"),description:a("screenCreate.k16"),category:"summary",icon:"chart"},{kind:"report",label:a("screenCreate.k17"),description:a("screenCreate.k18"),category:"summary",icon:"report"},{kind:"empty",label:a("screenCreate.k19"),description:a("screenCreate.k20"),category:"blank",icon:"empty"}],n=W(1),u=W("list"),f=q(()=>d.find(x=>x.kind===u.value)||d[0]),y=W(""),m=W(""),l=W(!1),o=W(null),v=W(null),g={학생:"student",사용자:"user",회원:"member",관리자:"admin",상품:"product",주문:"order",결제:"payment",배송:"shipping",게시판:"board",게시글:"post",댓글:"comment",공지:"notice",공지사항:"notice",문의:"inquiry",알림:"notification",고객:"customer",직원:"employee",부서:"department",팀:"team",회사:"company",교사:"teacher",강사:"instructor",과목:"subject",수업:"lesson",카테고리:"category",태그:"tag",파일:"file",이미지:"image",정산:"settlement",재고:"inventory",매출:"sales",통화:"currency",보고서:"report",리포트:"report",책:"book",도서:"book",간식:"snack",학교:"school",선생님:"teacher",친구:"friend",반:"class",숙제:"homework",점수:"score",시험:"exam",급식:"meal",동아리:"club",환자:"patient",진료:"care",진료과:"department",처방:"prescription",병동:"ward",의사:"doctor",간호사:"nurse",예약:"reservation",목록:"list",리스트:"list",상세:"detail",조회:"view",보기:"view",확인:"view",추가:"add",등록:"register",생성:"create",신규:"new",수정:"edit",편집:"edit",변경:"change",삭제:"delete",제거:"remove",검색:"search",필터:"filter",정렬:"sort",가져오기:"import",내보내기:"export",업로드:"upload",다운로드:"download",로그인:"login",로그아웃:"logout",가입:"signup",회원가입:"signup",인증:"auth",권한:"permission",대시보드:"dashboard",홈:"home",메뉴:"menu",네비:"nav",설정:"settings",환경설정:"settings",프로필:"profile",계정:"account",비밀번호:"password",통계:"stats",차트:"chart",그래프:"graph",분석:"analytics",리뷰:"review",평가:"rating",캘린더:"calendar",일정:"schedule",관리:"manage",페이지:"page",화면:"screen",탭:"tab",및:"and",또는:"or",모든:"all",전체:"all",나의:"my",내:"my"},h=["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"],k=["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","yi","i"],P=["","g","kk","gs","n","nj","nh","d","l","lg","lm","lb","ls","lt","lp","lh","m","b","bs","s","ss","ng","j","ch","k","t","p","h"];function w(x){const $=x.charCodeAt(0);if($<44032||$>55203)return null;const A=$-44032,_=Math.floor(A/588),K=Math.floor(A%588/28),G=A%28;return h[_]+k[K]+P[G]}function M(x){const $=x.charCodeAt(0);return $>=44032&&$<=55203}function S(x){return x?g[x]?g[x]:[...x].some(M)?[...x].map(A=>M(A)?w(A):A).join("-"):x:""}function C(x){const $=String(x||"").trim();return $?$.split(/\s+/).map(S).join("-").toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-+|-+$/g,"").slice(0,60):""}const N=new Set(["detail","form-edit"]),I=q(()=>N.has(u.value)),H=q(()=>/:[A-Za-z_]\w*/.test(m.value||""));function R(x,$){const A=C(x);return A?N.has($)?`/${A}/:id`:`/${A}`:""}function F(){l.value||(m.value=R(y.value,u.value))}function U(){l.value=!0}function T(x){u.value=x,l.value||(m.value=R(y.value,x)),n.value=2,ft(()=>{var $;return($=v.value)==null?void 0:$.focus()})}function j(){n.value=1,o.value=null}function L(){const x=y.value.trim();if(!x){o.value=a("designer.titleRequired");return}let $=m.value.trim()||"/untitled";$.startsWith("/")||($="/"+$);const A=ua(u.value,{title:x,path:$});r("created",A),r("close")}return $t(async()=>{var x;await ft(),(x=v.value)==null||x.focus()}),(x,$)=>(c(),p("div",{class:"modal-backdrop-custom",onMousedown:$[4]||($[4]=Fe(()=>{},["self","prevent"])),tabindex:"-1"},[e("div",{class:"modal-dialog modal-dialog-centered",style:Z({maxWidth:n.value===1?"900px":"560px"})},[e("div",ro,[e("div",no,[e("h5",oo,[$[5]||($[5]=e("i",{class:"bi bi-plus-square me-2"},null,-1)),E(" "+i(b(a)("screenCreate.title"))+" ",1),n.value===2?(c(),p("span",io,"— "+i(f.value.label),1)):D("",!0)]),e("button",{type:"button",class:"btn-close",onClick:$[0]||($[0]=A=>r("close"))})]),n.value===1?(c(),p("div",lo,[e("p",co,i(b(a)("screenCreate.pickKind")),1),e("div",uo,[(c(),p(O,null,X(d,A=>e("div",{key:A.kind,class:"col-md-4 col-sm-6"},[e("button",{class:ne(["kind-card",{selected:u.value===A.kind}]),onClick:_=>T(A.kind),onMouseenter:_=>u.value=A.kind},[e("div",fo,[(c(),p("svg",mo,[$[23]||($[23]=e("rect",{width:"80",height:"60",fill:"#f8fafc",rx:"3"},null,-1)),A.icon==="list"?(c(),p(O,{key:0},[$[6]||($[6]=ce('<rect x="6" y="8" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="6" y="20" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="6" y="32" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="6" y="44" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="10" y="12" width="16" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="10" y="24" width="24" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="10" y="36" width="20" height="2" fill="#94a3b8" data-v-fa07042a></rect>',7))],64)):A.icon==="detail"?(c(),p(O,{key:1},[$[7]||($[7]=ce('<rect x="6" y="6" width="68" height="48" rx="3" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="12" y="14" width="16" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="32" y="14" width="36" height="3" fill="#0f172a" data-v-fa07042a></rect><rect x="12" y="22" width="12" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="32" y="22" width="30" height="3" fill="#0f172a" data-v-fa07042a></rect><rect x="12" y="30" width="14" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="32" y="30" width="26" height="3" fill="#0f172a" data-v-fa07042a></rect><rect x="12" y="38" width="18" height="2" fill="#94a3b8" data-v-fa07042a></rect><rect x="32" y="38" width="32" height="3" fill="#0f172a" data-v-fa07042a></rect>',9))],64)):A.icon==="form-new"?(c(),p(O,{key:2},[$[8]||($[8]=ce('<rect x="10" y="8" width="60" height="8" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="10" y="20" width="60" height="8" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="10" y="32" width="60" height="8" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="46" y="46" width="24" height="9" rx="2" fill="#198754" data-v-fa07042a></rect><rect x="52" y="49" width="12" height="3" fill="#fff" data-v-fa07042a></rect>',5))],64)):A.icon==="form-edit"?(c(),p(O,{key:3},[$[9]||($[9]=ce('<rect x="10" y="8" width="60" height="8" rx="2" fill="#eff6ff" stroke="#bfdbfe" data-v-fa07042a></rect><rect x="14" y="11" width="20" height="2" fill="#0f172a" data-v-fa07042a></rect><rect x="10" y="20" width="60" height="8" rx="2" fill="#eff6ff" stroke="#bfdbfe" data-v-fa07042a></rect><rect x="14" y="23" width="30" height="2" fill="#0f172a" data-v-fa07042a></rect><rect x="10" y="32" width="60" height="8" rx="2" fill="#eff6ff" stroke="#bfdbfe" data-v-fa07042a></rect><rect x="14" y="35" width="24" height="2" fill="#0f172a" data-v-fa07042a></rect><rect x="46" y="46" width="24" height="9" rx="2" fill="#0d6efd" data-v-fa07042a></rect><rect x="53" y="49" width="10" height="3" fill="#fff" data-v-fa07042a></rect>',8))],64)):A.icon==="dashboard"?(c(),p(O,{key:4},[$[10]||($[10]=ce('<rect x="4" y="6" width="17" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="23" y="6" width="17" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="42" y="6" width="17" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="61" y="6" width="15" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="8" y="14" width="8" height="6" fill="#0d6efd" data-v-fa07042a></rect><rect x="27" y="14" width="8" height="6" fill="#198754" data-v-fa07042a></rect><rect x="46" y="14" width="8" height="6" fill="#ffc107" data-v-fa07042a></rect><rect x="65" y="14" width="7" height="6" fill="#dc3545" data-v-fa07042a></rect><rect x="4" y="30" width="72" height="24" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><polyline points="10,50 20,42 30,46 40,36 50,40 60,32 70,38" stroke="#0d6efd" stroke-width="1.5" fill="none" data-v-fa07042a></polyline>',10))],64)):A.icon==="kanban"?(c(),p(O,{key:5},[$[11]||($[11]=ce('<rect x="4" y="6" width="22" height="48" rx="2" fill="#f1f5f9" data-v-fa07042a></rect><rect x="29" y="6" width="22" height="48" rx="2" fill="#f1f5f9" data-v-fa07042a></rect><rect x="54" y="6" width="22" height="48" rx="2" fill="#f1f5f9" data-v-fa07042a></rect><rect x="7" y="12" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="7" y="22" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="32" y="12" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="32" y="22" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="32" y="32" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="57" y="12" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect>',9))],64)):A.icon==="fileTransfer"?(c(),p(O,{key:6},[$[12]||($[12]=ce('<rect x="9" y="6" width="42" height="48" rx="5" fill="#e4edff" stroke="#5277ce" data-v-fa07042a></rect><path d="M18 38l9-11 9 10 6-7 7 10H18Z" fill="#81a4ee" data-v-fa07042a></path><circle cx="22" cy="19" r="4" fill="#5277ce" data-v-fa07042a></circle><circle cx="54" cy="38" r="17" fill="#2859bb" data-v-fa07042a></circle><path d="M54 47V30m-7 7 7-7 7 7" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" data-v-fa07042a></path>',5))],64)):A.icon==="calendar"?(c(),p(O,{key:7},[$[13]||($[13]=e("rect",{x:"4",y:"6",width:"72",height:"48",rx:"3",fill:"#fff",stroke:"#cbd5e1"},null,-1)),$[14]||($[14]=e("rect",{x:"4",y:"6",width:"72",height:"10",fill:"#f1f5f9"},null,-1)),(c(),p(O,null,X(6,_=>e("line",{key:"vl"+_,x1:4+_*12,y1:"6",x2:4+_*12,y2:"54",stroke:"#e2e8f0","stroke-width":"0.5"},null,8,vo)),64)),(c(),p(O,null,X(3,_=>e("line",{key:"hl"+_,x1:"4",y1:16+_*10,x2:"76",y2:16+_*10,stroke:"#e2e8f0","stroke-width":"0.5"},null,8,bo)),64)),$[15]||($[15]=e("circle",{cx:"28",cy:"30",r:"2",fill:"#0d6efd"},null,-1)),$[16]||($[16]=e("circle",{cx:"52",cy:"40",r:"2",fill:"#198754"},null,-1)),$[17]||($[17]=e("circle",{cx:"16",cy:"50",r:"2",fill:"#ffc107"},null,-1))],64)):A.icon==="chart"?(c(),p(O,{key:8},[$[18]||($[18]=ce('<rect x="4" y="6" width="72" height="48" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><line x1="10" y1="46" x2="70" y2="46" stroke="#94a3b8" data-v-fa07042a></line><line x1="10" y1="12" x2="10" y2="46" stroke="#94a3b8" data-v-fa07042a></line><rect x="14" y="30" width="8" height="16" fill="#0d6efd" data-v-fa07042a></rect><rect x="26" y="20" width="8" height="26" fill="#198754" data-v-fa07042a></rect><rect x="38" y="26" width="8" height="20" fill="#ffc107" data-v-fa07042a></rect><rect x="50" y="14" width="8" height="32" fill="#dc3545" data-v-fa07042a></rect><rect x="62" y="22" width="8" height="24" fill="#6610f2" data-v-fa07042a></rect>',8))],64)):A.icon==="report"?(c(),p(O,{key:9},[$[19]||($[19]=ce('<rect x="4" y="6" width="72" height="48" rx="2" fill="#fff" stroke="#cbd5e1" data-v-fa07042a></rect><rect x="10" y="10" width="40" height="4" fill="#0f172a" data-v-fa07042a></rect><rect x="10" y="17" width="24" height="2" fill="#94a3b8" data-v-fa07042a></rect><line x1="10" y1="23" x2="70" y2="23" stroke="#e2e8f0" data-v-fa07042a></line><rect x="10" y="26" width="60" height="4" fill="#f1f5f9" data-v-fa07042a></rect><rect x="10" y="32" width="60" height="3" rx="0.5" fill="#e2e8f0" data-v-fa07042a></rect><rect x="10" y="37" width="60" height="3" rx="0.5" fill="#f1f5f9" data-v-fa07042a></rect><rect x="10" y="42" width="60" height="3" rx="0.5" fill="#e2e8f0" data-v-fa07042a></rect><rect x="10" y="47" width="60" height="3" rx="0.5" fill="#f1f5f9" data-v-fa07042a></rect>',9))],64)):A.icon==="empty"?(c(),p(O,{key:10},[$[20]||($[20]=e("rect",{x:"8",y:"10",width:"64",height:"40",rx:"3",fill:"none",stroke:"#cbd5e1","stroke-width":"1.5","stroke-dasharray":"3 2"},null,-1)),$[21]||($[21]=e("circle",{cx:"40",cy:"30",r:"4",fill:"#cbd5e1"},null,-1)),$[22]||($[22]=e("rect",{x:"36",y:"28",width:"8",height:"4",fill:"#cbd5e1"},null,-1))],64)):D("",!0)]))]),e("div",ho,[e("div",go,i(A.label),1),e("div",yo,i(A.description),1)])],42,po)])),64))])])):(c(),p("div",wo,[e("div",ko,[e("label",xo,[E(i(b(a)("screenCreate.screenTitle"))+" ",1),$[24]||($[24]=e("span",{class:"text-danger"},"*",-1))]),ee(e("input",{ref_key:"nameInput",ref:v,"onUpdate:modelValue":$[1]||($[1]=A=>y.value=A),onInput:F,type:"text",class:"form-control",placeholder:b(a)("screenCreate.titlePlaceholder"),maxlength:"100",onKeyup:Je(L,["enter"])},null,40,$o),[[te,y.value]]),e("div",_o,i(b(a)("screenCreate.titleHint")),1)]),e("div",Co,[e("label",So,i(b(a)("screenCreate.pathLabel")),1),ee(e("input",{"onUpdate:modelValue":$[2]||($[2]=A=>m.value=A),onInput:U,type:"text",class:"form-control",placeholder:"/dashboard",maxlength:"100"},null,544),[[te,m.value]]),e("div",Ao,i(b(a)("screenCreate.pathHint")),1),I.value?(c(),p("div",Po,[$[25]||($[25]=e("i",{class:"bi bi-info-circle mt-1"},null,-1)),e("span",{innerHTML:b(a)("screenCreate.idParamHint")},null,8,To)])):D("",!0),I.value&&!H.value?(c(),p("div",Eo,[$[26]||($[26]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),e("span",{innerHTML:b(a)("screenCreate.noIdWarn")},null,8,No)])):D("",!0)]),e("div",Ro,[$[27]||($[27]=e("i",{class:"bi bi-info-circle me-1"},null,-1)),E(" "+i(b(a)("screenCreate.createdAs",{label:f.value.label}))+" "+i(b(a)("designer.wizardHint")),1)]),o.value?(c(),p("div",Lo,[$[28]||($[28]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(o.value),1)])):D("",!0)])),e("div",Io,[n.value===2?(c(),p("button",{key:0,class:"btn btn-link me-auto",onClick:j},[$[29]||($[29]=e("i",{class:"bi bi-arrow-left me-1"},null,-1)),E(i(b(a)("screenCreate.pickAgain")),1)])):D("",!0),e("button",{class:"btn btn-secondary",onClick:$[3]||($[3]=A=>r("close"))},i(b(a)("common.cancel")),1),n.value===2?(c(),p("button",{key:1,class:"btn btn-primary",onClick:L},[$[30]||($[30]=e("i",{class:"bi bi-check2 me-1"},null,-1)),E(i(b(a)("screenCreate.create")),1)])):D("",!0)])])],4)],32))}},Vo=xe(jo,[["__scopeId","data-v-fa07042a"]]),Mo={class:"wizard-modal"},Do={class:"wizard-header"},Uo={class:"mb-0"},Oo={class:"wizard-steps"},Wo={class:"step-num"},zo={class:"step-label"},Bo={class:"wizard-body"},Fo={key:0,class:"step-pane"},qo={class:"step-title"},Ho={class:"input-group input-group-sm mb-2"},Ko=["placeholder"],Go={key:0,class:"alert alert-danger small"},Jo={key:1,class:"text-center py-4 text-secondary small"},Yo={key:2,class:"ctrl-list"},Zo={key:0,class:"empty-state"},Xo={class:"fw-semibold mb-1"},Qo={class:"text-secondary small mb-3"},ei={class:"text-secondary small mt-3"},ti=["checked","onChange"],ai={class:"flex-grow-1"},si={class:"fw-semibold"},ri={class:"text-secondary small"},ni={key:0,class:"text-secondary small text-center py-3"},oi={key:1,class:"step-pane"},ii={class:"step-title"},li={class:"small text-secondary mb-2"},di={key:0,class:"text-secondary small text-center py-3"},ci=["checked","onChange"],ui={class:"route-path"},pi={class:"text-secondary small ms-auto"},fi={key:1,class:"alert alert-warning small mt-3"},mi={key:2,class:"step-pane"},vi={class:"step-title"},bi={class:"route-summary mb-3"},hi={class:"ms-2"},gi={key:0,class:"text-center py-3 text-secondary small"},yi={key:1},wi={key:0,class:"text-secondary small mb-3"},ki={class:"form-label small mb-1"},xi={key:0,class:"text-danger"},$i={class:"text-secondary ms-1"},_i=["onUpdate:modelValue","placeholder"],Ci=["onUpdate:modelValue","placeholder"],Si={key:2,class:"form-text"},Ai={key:1,class:"deps-summary"},Pi={class:"section-label mt-3"},Ti={class:"small text-secondary"},Ei={key:0,class:"ms-2"},Ni={key:3,class:"step-pane"},Ri={class:"step-title"},Li={class:"route-summary mb-3"},Ii={class:"ms-2"},ji={key:0,class:"text-center py-4"},Vi=["disabled"],Mi={key:0,class:"spinner-border spinner-border-sm me-1"},Di={key:1,class:"bi bi-play-fill me-1"},Ui={class:"small text-secondary mt-2"},Oi={key:1},Wi={key:0,class:"alert alert-danger small"},zi={class:"fw-semibold"},Bi={class:"mt-1"},Fi={key:1},qi={class:"alert alert-success small py-2"},Hi={key:0},Ki={key:0,class:"mb-3"},Gi={class:"section-label"},Ji={class:"output-fields"},Yi={class:"text-secondary"},Zi={key:0,class:"text-secondary ms-1"},Xi={class:"mb-3"},Qi={class:"small text-secondary",style:{cursor:"pointer"}},el={class:"sample-json"},tl={class:"wizard-footer"},al=["disabled"],sl=["disabled"],rl={key:0,class:"spinner-border spinner-border-sm me-1"},nl={__name:"ScreenWizardModal",props:{show:{type:Boolean,default:!1}},emits:["close","create"],setup(t,{emit:s}){const{t:a}=Ce(),r=t,d=s,n=W(1),u=W([]),f=W(!1),y=W(null),m=W(""),l=W(null),o=W(null),v=W(!1),g=W(null),h=W({});function k(){const A=new Date,_=(ie,J=2)=>String(ie).padStart(J,"0"),K=`${A.getFullYear()}${_(A.getMonth()+1)}${_(A.getDate())}-${_(A.getHours())}${_(A.getMinutes())}${_(A.getSeconds())}`,G=Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`req-${K}-${G}`}const P=W(!1),w=W(null),M=W(!1),S=q(()=>{const A=m.value.trim().toLowerCase();return A?u.value.filter(_=>[_.name,_.base_path,_.basePath,_.description].filter(Boolean).join(" ").toLowerCase().includes(A)):u.value}),C=q(()=>o.value?["POST","PUT","PATCH","DELETE"].includes((o.value.method||"GET").toUpperCase()):!1),N=q(()=>n.value===1?!!l.value:n.value===2?!!o.value:n.value===3?!!g.value:n.value===4?!!w.value&&w.value.ok:!1);function I(A){const _=(A||"GET").toUpperCase();return{GET:"bg-success",POST:"bg-warning text-dark",PUT:"bg-info text-dark",PATCH:"bg-info text-dark",DELETE:"bg-danger"}[_]||"bg-secondary"}function H(A){const _=A.type||"string",K=A.source||"";return K==="path"?a("designer.valueIn").replace("{type}",_):K==="query"?a("designer.valueQuery").replace("{type}",_):a("designer.valuePlain").replace("{type}",_)}function R(){n.value=1,l.value=null,o.value=null,g.value=null,h.value={},w.value=null,M.value=!1}function F(){R(),d("close")}async function U(){var A,_,K;f.value=!0,y.value=null;try{const G=await Ve.get("/api/admin/controllers/paged",{params:{page:1,perPage:200}});u.value=((A=G.data)==null?void 0:A.data)||[]}catch(G){y.value=((K=(_=G.response)==null?void 0:_.data)==null?void 0:K.message)||G.message}finally{f.value=!1}}async function T(A){var _,K,G,ie;w.value=null,g.value=null,l.value=A,o.value=null;try{const J=await Ve.get(`/api/admin/controllers/${encodeURIComponent(A.id)}`);if(((_=l.value)==null?void 0:_.id)!==A.id)return;const oe=((K=J.data)==null?void 0:K.data)||{};Array.isArray(oe.routes)&&(oe.routes=oe.routes.map(re=>({...re,handler:re.handler||re.handlerName||null}))),l.value={...A,...oe}}catch(J){y.value=`${a("designer.ctrlDetailFailed")}: ${((ie=(G=J.response)==null?void 0:G.data)==null?void 0:ie.message)||J.message}`}}function j(A){w.value=null,g.value=null,o.value=A}async function L(){var _,K,G,ie;if(!l.value||!o.value)return;const A=o.value;v.value=!0,g.value=null;try{const oe=(_=(await Ve.get("/api/admin/screen-wizard/analyze",{params:{controllerId:l.value.name||l.value.id,handler:o.value.handler}})).data)==null?void 0:_.data;if(!oe||A!==o.value)return;if(oe.inputs||(oe.inputs=[]),C.value&&oe.fullPath)try{const ve=await Ve.get("/api/admin/routes/parameters",{params:{method:oe.method,fullPath:oe.fullPath},timeout:6e3});if(A!==o.value)return;const ae=(((G=(K=ve.data)==null?void 0:K.data)==null?void 0:G.parameters)||[]).filter(de=>de.in==="body");oe.inputs=At(oe.inputs,ae,oe.fullPath)}catch{}g.value=oe;const re={};for(const ve of((ie=g.value)==null?void 0:ie.inputs)||[])ve.default!=null&&(re[ve.name]=ve.default);re.requestCode=k(),g.value&&!g.value.inputs.some(ve=>ve.name==="requestCode")&&g.value.inputs.unshift({name:"requestCode",type:"string",source:"auto",required:!1,default:re.requestCode,desc:a("screenWizard.k10")}),h.value=re}catch(J){Ee(a("designer.analyzeFailed"),J)}finally{v.value=!1}}async function x(){var A,_,K,G;if(!(C.value&&!await Ge({title:a("designer.runRouteTitle").replace("{m}",o.value.method),message:a("designer.runRouteMsg").replace(/\{m\}/g,o.value.method),detail:a("designer.runRouteDetail"),confirmText:a("screenWizard.k11"),variant:"danger",icon:"bi-exclamation-triangle"}))){P.value=!0,w.value=null;try{const ie={};for(const oe of((A=g.value)==null?void 0:A.inputs)||[]){let re=h.value[oe.name];re===""||re==null||(oe.type==="number"&&(re=Number(re)),oe.type==="boolean"&&(re=re===!0||re==="true"),ie[oe.name]=re)}const J=await Ve.post("/api/admin/screen-wizard/probe",{controllerId:l.value.name||l.value.id,handler:o.value.handler,params:ie});w.value=((_=J.data)==null?void 0:_.data)||null}catch(ie){w.value={ok:!1,error:((G=(K=ie.response)==null?void 0:K.data)==null?void 0:G.message)||ie.message,outputFields:[]}}finally{P.value=!1}}}function $(A=!1){const _=g.value,K=w.value;if(!_)return;const G=(_.method||"GET").toUpperCase(),ie=G==="POST"||G==="PUT"||G==="PATCH"||G==="DELETE";if(!(K!=null&&K.ok)&&!(A===!0&&ie))return;let J=_.suggestedWidget||"text";(K==null?void 0:K.shape)==="pagedRows"||(K==null?void 0:K.shape)==="rowsArray"?J="list":(K==null?void 0:K.shape)==="object"&&(J="detail");const oe=_.handler.replace(/([A-Z])/g," $1").replace(/^./,Q=>Q.toUpperCase()).trim(),re=`${_.controllerName.replace(/Controller$/i,"")} ${oe}`.trim(),ve=`/${_.handler.toLowerCase()}`.replace(/[^a-z0-9\-/]/g,"-"),ae=(K==null?void 0:K.listPath)||null,de=(_.inputs||[]).filter(Q=>Q.name!=="requestCode"),z=de.filter(Q=>Q.source==="path"),he=de.filter(Q=>Q.source!=="path"),ge=l.value.name||l.value.id,Ie=St({title:re,path:ve}),Me=(_.fullPath||"").replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,"{$1}");if(ie){const Q=De({kind:"formDialog"});Q.title=re,Q.source={type:"endpoint",method:G,path:Me,controllerId:ge,handlerName:_.handler};const $e=G==="DELETE"?"danger":G==="POST"?"success":"primary",ye=a(G==="POST"?"designer.actCreate":G==="DELETE"?"designer.actDelete":"designer.actUpdate");Q.config={buttonLabel:ye,buttonVariant:$e,dialogTitle:`${re} — ${ye}`,fields:de.map(Se=>({name:Se.name,label:Se.name,type:Se.type||"string",required:!!Se.required,default:Se.default!=null?Se.default:"",placeholder:H(Se)})),confirmBeforeSubmit:G==="DELETE",refreshTargetWidgetId:null},Ie.rows=[Ue({widths:[12],widgets:[Q]})]}else if(z.length>0||he.length>0&&J==="detail"){const Q=De({kind:J});Q.title=re+" 결과",Q.source={type:"endpoint",method:G,path:Me,resultKey:ae,controllerId:ge,handlerName:_.handler},J==="list"?Q.config={maxRows:20}:J==="stat"&&(Q.config={format:"number",color:"primary"});const $e=De({kind:"queryForm"});$e.title=re+" 조회",$e.source={type:"endpoint",method:G,path:Me,resultKey:ae,controllerId:ge,handlerName:_.handler},$e.config={endpointHint:`${G} ${Me}`,fields:de.map(ye=>({name:ye.name,label:ye.name,type:ye.type||"string",required:!!ye.required,default:ye.default!=null?ye.default:"",placeholder:H(ye)})),submitLabel:"조회",targetWidgetId:Q.id},Ie.rows=[Ue({widths:[12],widgets:[$e]}),Ue({widths:[12],widgets:[Q]})]}else{const Q=De({kind:J});Q.title=re,Q.source={type:"endpoint",method:G,path:_.fullPath,resultKey:ae,controllerId:ge,handlerName:_.handler},J==="list"?Q.config={maxRows:20}:J==="stat"&&(Q.config={format:"number",color:"primary"}),Ie.rows=[Ue({widths:[12],widgets:[Q]})]}d("create",Ie),F()}return ke(()=>r.show,A=>{A&&(R(),u.value.length||U())}),(A,_)=>{var G,ie,J,oe,re,ve,ae,de;const K=Qt("router-link");return t.show?(c(),p("div",{key:0,class:"wizard-backdrop",onMousedown:_[7]||(_[7]=Fe(()=>{},["self","prevent"]))},[e("div",Mo,[e("div",Do,[e("h5",Uo,[_[8]||(_[8]=e("i",{class:"bi bi-magic me-2"},null,-1)),E(i(b(a)("wizard.title")),1)]),e("button",{class:"btn btn-sm btn-link text-secondary",onClick:F},[..._[9]||(_[9]=[e("i",{class:"bi bi-x-lg"},null,-1)])])]),e("div",Oo,[(c(),p(O,null,X(4,z=>e("div",{key:z,class:ne(["step-item",{active:n.value===z,done:n.value>z}])},[e("span",Wo,i(z),1),e("span",zo,i([b(a)("screenWizard.k2"),b(a)("screenWizard.k5"),b(a)("screenWizard.k6"),b(a)("screenWizard.k7")][z-1]),1)],2)),64))]),e("div",Bo,[n.value===1?(c(),p("div",Fo,[e("div",qo,i(b(a)("wizard.step1")),1),e("div",Ho,[_[10]||(_[10]=e("span",{class:"input-group-text"},[e("i",{class:"bi bi-search"})],-1)),ee(e("input",{"onUpdate:modelValue":_[0]||(_[0]=z=>m.value=z),class:"form-control",placeholder:b(a)("wiz2.searchByNameOrPath")},null,8,Ko),[[te,m.value]])]),y.value?(c(),p("div",Go,i(y.value),1)):D("",!0),f.value?(c(),p("div",Jo,[_[11]||(_[11]=e("span",{class:"spinner-border spinner-border-sm me-1"},null,-1)),E(i(b(a)("wizard.loading")),1)])):(c(),p("div",Yo,[u.value.length?(c(),p(O,{key:1},[(c(!0),p(O,null,X(S.value,z=>{var he,ge;return c(),p("label",{key:z.id,class:ne(["ctrl-item",{selected:((he=l.value)==null?void 0:he.id)===z.id}])},[e("input",{type:"radio",checked:((ge=l.value)==null?void 0:ge.id)===z.id,onChange:Ie=>T(z)},null,40,ti),e("div",ai,[e("div",si,i(z.name),1),e("div",ri,[e("code",null,i(z.base_path||z.basePath||"-"),1)])])],2)}),128)),S.value.length?D("",!0):(c(),p("div",ni,[_[15]||(_[15]=e("i",{class:"bi bi-search me-1"},null,-1)),E('"'+i(m.value)+'" 로 검색한 결과가 없습니다 ',1)]))],64)):(c(),p("div",Zo,[_[14]||(_[14]=e("div",{class:"empty-icon"},[e("i",{class:"bi bi-collection"})],-1)),e("div",Xo,i(b(a)("wizard.noControllers")),1),e("div",Qo,[E(i(b(a)("wizard.intro")),1),_[12]||(_[12]=e("br",null,null,-1)),E(" "+i(b(a)("screenWizard.k1"))+" ",1),e("strong",null,i(b(a)("screenWizard.k2")),1),E(" "+i(b(a)("screenWizard.k3")),1)]),Re(K,{to:{name:"controllers"},class:"btn btn-sm btn-primary",onClick:_[1]||(_[1]=z=>d("close"))},{default:ea(()=>[_[13]||(_[13]=e("i",{class:"bi bi-arrow-right me-1"},null,-1)),E(i(b(a)("wizard.goControllers")),1)]),_:1}),e("div",ei,i(b(a)("screenWizard.k4")),1)]))]))])):n.value===2?(c(),p("div",oi,[e("div",ii,i(b(a)("wizard.step2")),1),e("div",li,[e("strong",null,i((G=l.value)==null?void 0:G.name),1),E(" "+i(b(a)("wiz2.routesOf")),1)]),(J=(ie=l.value)==null?void 0:ie.routes)!=null&&J.length?D("",!0):(c(),p("div",di,i(b(a)("wizard.noRoutesFor")),1)),(c(!0),p(O,null,X(((oe=l.value)==null?void 0:oe.routes)||[],z=>{var he,ge;return c(),p("label",{key:z.handler,class:ne(["route-item",{selected:((he=o.value)==null?void 0:he.handler)===z.handler}])},[e("input",{type:"radio",checked:((ge=o.value)==null?void 0:ge.handler)===z.handler,onChange:Ie=>j(z)},null,40,ci),e("span",{class:ne(["badge route-method-badge",I(z.method)])},i((z.method||"GET").toUpperCase()),3),e("code",ui,i(z.path||"/"),1),e("span",pi,i(z.handler),1)],2)}),128)),o.value&&C.value?(c(),p("div",fi,[_[16]||(_[16]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),e("strong",null,i(o.value.method),1),E(" 라우트를 선택했습니다. 이 타입은 서버 데이터를 변경할 수 있으며, "+i(b(a)("wiz2.next"))+" 단계에서 실제 호출 시 경고 대화상자가 표시됩니다. ",1)])):D("",!0)])):n.value===3?(c(),p("div",mi,[e("div",vi,i(b(a)("wizard.step3")),1),e("div",bi,[e("span",{class:ne(["badge",I(o.value.method)])},i(o.value.method),3),e("code",hi,i(((re=g.value)==null?void 0:re.fullPath)||(((ve=l.value)==null?void 0:ve.base_path)||((ae=l.value)==null?void 0:ae.basePath)||"")+o.value.path),1)]),v.value?(c(),p("div",gi,[_[17]||(_[17]=e("span",{class:"spinner-border spinner-border-sm me-1"},null,-1)),E(i(b(a)("wiz2.analyzing")),1)])):g.value?(c(),p("div",yi,[g.value.inputs.length?D("",!0):(c(),p("div",wi,i(b(a)("wizard.noInputParams")),1)),(c(!0),p(O,null,X(g.value.inputs,z=>(c(),p("div",{key:z.name,class:"input-field mb-2"},[e("label",ki,[e("strong",null,i(z.name),1),z.required?(c(),p("span",xi,"*")):D("",!0),e("span",$i,"("+i(z.type)+", "+i(z.source)+")",1)]),z.type==="number"?ee((c(),p("input",{key:0,type:"number",class:"form-control form-control-sm","onUpdate:modelValue":he=>h.value[z.name]=he,placeholder:String(z.default??"")},null,8,_i)),[[te,h.value[z.name]]]):ee((c(),p("input",{key:1,type:"text",class:"form-control form-control-sm","onUpdate:modelValue":he=>h.value[z.name]=he,placeholder:z.desc||String(z.default??"")},null,8,Ci)),[[te,h.value[z.name]]]),z.desc?(c(),p("div",Si,i(z.desc),1)):D("",!0)]))),128)),g.value.dependencies?(c(),p("div",Ai,[e("div",Pi,i(b(a)("wiz2.reference")),1),e("div",Ti,[_[18]||(_[18]=E(" Services: ",-1)),e("strong",null,i(g.value.dependencies.services.length),1),_[19]||(_[19]=E(" · SQL files: ",-1)),e("strong",null,i(g.value.dependencies.sqls.length),1),g.value.dependencies.services.length?(c(),p("span",Ei," ("+i(g.value.dependencies.services.map(z=>z.name).join(", "))+") ",1)):D("",!0)])])):D("",!0)])):D("",!0)])):n.value===4?(c(),p("div",Ni,[e("div",Ri,i(b(a)("wizard.step4")),1),e("div",Li,[e("span",{class:ne(["badge",I(o.value.method)])},i(o.value.method),3),e("code",Ii,i((de=g.value)==null?void 0:de.fullPath),1)]),w.value?(c(),p("div",Oi,[w.value.ok?(c(),p("div",Fi,[e("div",qi,[_[23]||(_[23]=e("i",{class:"bi bi-check-circle me-1"},null,-1)),E(" "+i(b(a)("wiz2.responseOk"))+" ",1),e("code",null,i(w.value.shape),1),w.value.listPath?(c(),p("span",Hi,[_[22]||(_[22]=E(", listPath: ",-1)),e("code",null,i(w.value.listPath),1)])):D("",!0)]),w.value.outputFields.length?(c(),p("div",Ki,[e("div",Gi,"추출된 Output 필드 ("+i(w.value.outputFields.length)+"개)",1),e("div",Ji,[(c(!0),p(O,null,X(w.value.outputFields,z=>(c(),p("div",{key:z.name,class:"field-tag"},[e("strong",null,i(z.name),1),e("span",Yi,": "+i(z.type),1),z.sample!=null?(c(),p("span",Zi," ≈ "+i(typeof z.sample=="string"&&z.sample.length>24?z.sample.slice(0,24)+"...":z.sample),1)):D("",!0)]))),128))])])):D("",!0),e("details",Xi,[e("summary",Qi,i(b(a)("wiz2.viewRawJson")),1),e("pre",el,[e("code",null,i(JSON.stringify(w.value.sample,null,2).slice(0,2e3)),1)])]),e("button",{class:"btn btn-success w-100",onClick:$},[_[24]||(_[24]=e("i",{class:"bi bi-magic me-1"},null,-1)),E(" "+i(b(a)("wiz2.buildFromThis"))+" (widget: ",1),e("strong",null,i(g.value.suggestedWidget),1),_[25]||(_[25]=E(") ",-1))])])):(c(),p("div",Wi,[e("div",zi,[_[20]||(_[20]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(a)("wiz2.runFailed")),1)]),e("div",Bi,i(w.value.error),1),e("button",{class:"btn btn-sm btn-outline-secondary mt-2",onClick:_[2]||(_[2]=z=>w.value=null)},[_[21]||(_[21]=e("i",{class:"bi bi-arrow-counterclockwise me-1"},null,-1)),E(i(b(a)("wiz2.retry")),1)])]))])):(c(),p("div",ji,[e("button",{class:ne(["btn btn-primary",{"btn-warning text-dark":C.value}]),disabled:P.value,onClick:x},[P.value?(c(),p("span",Mi)):(c(),p("i",Di)),E(" "+i(C.value?"⚠️ "+o.value.method+b(a)("screenWizard.k8"):b(a)("screenWizard.k9")),1)],10,Vi),e("div",Ui,i(b(a)("wizard.step4Hint")),1)]))])):D("",!0)]),e("div",tl,[n.value>1?(c(),p("button",{key:0,class:"btn btn-outline-secondary btn-sm",onClick:_[3]||(_[3]=z=>n.value=n.value-1)},[_[26]||(_[26]=e("i",{class:"bi bi-arrow-left me-1"},null,-1)),E(i(b(a)("wiz2.prev")),1)])):D("",!0),_[30]||(_[30]=e("span",{class:"ms-auto"},null,-1)),n.value===3&&C.value&&g.value?(c(),p("button",{key:1,type:"button",class:"btn btn-primary btn-sm build-form",onClick:_[4]||(_[4]=z=>$(!0))},i(b(me)==="ko"?"호출 없이 입력 화면 만들기":"Build form without sending"),1)):D("",!0),n.value<4&&n.value!==3?(c(),p("button",{key:2,class:"btn btn-primary btn-sm",disabled:!N.value,onClick:_[5]||(_[5]=z=>n.value=n.value+1)},[E(i(b(a)("wiz2.next"))+" ",1),_[27]||(_[27]=e("i",{class:"bi bi-arrow-right ms-1"},null,-1))],8,al)):D("",!0),n.value===3&&!g.value?(c(),p("button",{key:3,class:"btn btn-primary btn-sm",disabled:!o.value||v.value,onClick:L},[v.value?(c(),p("span",rl)):D("",!0),E(" "+i(b(a)("wiz2.analyze"))+" ",1),_[28]||(_[28]=e("i",{class:"bi bi-search ms-1"},null,-1))],8,sl)):n.value===3&&g.value?(c(),p("button",{key:4,class:ne(["btn btn-sm",C.value?"btn-outline-secondary":"btn-primary"]),onClick:_[6]||(_[6]=z=>n.value=4)},[E(i(C.value?b(me)==="ko"?"호출 시험으로":"Test request":b(a)("wiz2.next"))+" ",1),_[29]||(_[29]=e("i",{class:"bi bi-arrow-right ms-1"},null,-1))],2)):D("",!0)])])],32)):D("",!0)}}},ol=xe(nl,[["__scopeId","data-v-f99ed337"]]),il={class:"d-flex justify-content-between align-items-center mb-3"},ll={class:"mb-1"},dl={class:"badge bg-secondary ms-2"},cl={class:"text-secondary small mb-0"},ul=["disabled"],pl=["disabled"],fl={key:1,class:"card"},ml={class:"card-body text-center py-5 text-secondary"},vl={class:"mb-2"},bl={class:"small"},hl={key:2,class:"card"},gl={class:"table-responsive"},yl={class:"table table-hover mb-0"},wl={class:"table-light"},kl={style:{width:"110px"}},xl={style:{width:"240px"}},$l={class:"text-secondary small"},_l={key:0,class:"d-flex gap-1"},Cl=["onKeyup"],Sl=["onClick","title"],Al=["title"],Pl=["onClick"],Tl={class:"small"},El={class:"small text-secondary"},Nl={class:"small text-secondary"},Rl=["onClick","title"],Ll=["disabled","onClick","title"],Il={class:"btn-group me-1"},jl=["onClick","disabled","title"],Vl=["onClick","disabled","title"],Ml=["onClick","title"],Dl=["onClick","disabled","title"],Ul={key:0,class:"spinner-border spinner-border-sm"},Ol={key:1,class:"bi bi-trash"},Wl={__name:"ScreensTab",setup(t){const{t:s,catalogLabel:a}=Ce();_t();const r=Ct(),d=Ke(),{activeId:n,activeProject:u,saving:f}=rt(d),y=W(!1),m=W(!1),l=W(null),o=W(null),v=W(""),g=q(()=>{var j;return((j=u.value)==null?void 0:j.screens)||[]});async function h(j){if(!u.value)return;const L=j.path;let x=2;for(;g.value.some(A=>A.path===j.path);)j.path=L+"-"+x++;const $=[...g.value,j];try{await d.savePatch(n.value,{screens:$})}catch(A){Ee("화면 생성 실패",A)}}async function k(j){if(!u.value)return;const L=j.path;let x=2;for(;g.value.some(A=>A.path===j.path);)j.path=L+"-"+x++;const $=[...g.value,j];try{await d.savePatch(n.value,{screens:$}),r.push({name:"screen-studio",params:{id:n.value,screenId:j.id}})}catch(A){Ee("화면 생성 실패",A)}}const P=(j,L)=>me.value==="ko"?j:L,w=j=>d.savePatch(n.value,{screens:j});async function M(j){await h(Sn(j,g.value,P(" 복사본"," copy")))}async function S(j){if(Ot(g.value).filter($=>{var A;return((A=$.target)==null?void 0:A.id)===j.id}).length){Ee(P("화면 연결 확인","Linked screens"),new Error(P("먼저 연결 편집에서 이 화면으로 오는 연결을 해제하세요.","Unlink references to this screen before deleting it.")));return}if(!await oa(j.title,{title:s("screensTab.k21")}))return;l.value=j.id;const x=g.value.filter($=>$.id!==j.id);try{await d.savePatch(n.value,{screens:x})}catch($){Ee("삭제 실패",$)}finally{l.value=null}}function C(j){o.value=j.id,v.value=j.title}function N(){o.value=null,v.value=""}async function I(j){const L=v.value.trim();if(!L){N();return}if(L===j.title){N();return}const x=g.value.map($=>$.id===j.id?{...$,title:L,header:{...$.header||{},title:L}}:$);try{await d.savePatch(n.value,{screens:x})}catch($){Ee("이름 변경 실패",$)}finally{N()}}async function H(j,L){const x=g.value.findIndex(K=>K.id===j.id),$=x+L;if(x<0||$<0||$>=g.value.length)return;const A=[...g.value],[_]=A.splice(x,1);A.splice($,0,_);try{await d.savePatch(n.value,{screens:A})}catch(K){Ee("이동 실패",K)}}function R(j){r.push({name:"screen-studio",params:{id:n.value,screenId:j.id}})}function F(j){return j.kind!=="composite"||!Array.isArray(j.rows)?0:j.rows.reduce((L,x)=>{var $;return L+((($=x.widgets)==null?void 0:$.length)||0)},0)}function U(j){return Array.isArray(j==null?void 0:j.rows)?j.rows.length:0}function T(j){var x;const L=((x=j.header)==null?void 0:x.kind)||"page-title";return a("header",pa(L))}return(j,L)=>(c(),p("div",null,[e("div",il,[e("div",null,[e("h6",ll,[L[5]||(L[5]=e("i",{class:"bi bi-collection me-1"},null,-1)),E(i(b(s)("screensTab.k1"))+" ",1),e("span",dl,i(g.value.length),1)]),e("p",cl,i(b(s)("screensTab.k2")),1)]),Re(Cn,{screens:g.value,saving:b(f),save:w},null,8,["screens","saving"]),e("button",{class:"btn btn-outline-primary btn-sm me-2",onClick:L[0]||(L[0]=x=>m.value=!0),disabled:b(f)},[L[6]||(L[6]=e("i",{class:"bi bi-magic me-1"},null,-1)),E(i(b(s)("screensTab.k3")),1)],8,ul),e("button",{class:"btn btn-primary btn-sm",onClick:L[1]||(L[1]=x=>y.value=!0),disabled:b(f)},[L[7]||(L[7]=e("i",{class:"bi bi-plus-lg me-1"},null,-1)),E(i(b(s)("screensTab.k4")),1)],8,pl)]),g.value.length?(c(),Le(so,{key:0,screens:g.value,saving:b(f),save:w,onEdit:R},null,8,["screens","saving"])):D("",!0),g.value.length===0?(c(),p("div",fl,[e("div",ml,[L[8]||(L[8]=e("i",{class:"bi bi-collection fs-1 d-block mb-3 opacity-50"},null,-1)),e("div",vl,i(b(s)("screensTab.k5")),1),e("div",bl,[E(i(b(s)("screensTab.k6"))+" ",1),e("em",null,i(b(s)("screensTab.k7")),1),E(" "+i(b(s)("screensTab.k8")),1)])])])):(c(),p("div",hl,[e("div",gl,[e("table",yl,[e("thead",wl,[e("tr",null,[L[9]||(L[9]=e("th",{style:{width:"40px"}},"#",-1)),e("th",null,i(b(s)("screensTab.k9")),1),e("th",null,i(b(s)("screensTab.k10")),1),e("th",kl,i(b(s)("screensTab.k11")),1),L[10]||(L[10]=e("th",{style:{width:"90px"}},"Row / Widget",-1)),e("th",xl,i(b(s)("screensTab.k12")),1)])]),e("tbody",null,[(c(!0),p(O,null,X(g.value,(x,$)=>(c(),p("tr",{key:x.id},[e("td",$l,i($+1),1),e("td",null,[o.value===x.id?(c(),p("div",_l,[ee(e("input",{"onUpdate:modelValue":L[2]||(L[2]=A=>v.value=A),class:"form-control form-control-sm",onKeyup:[Je(A=>I(x),["enter"]),Je(N,["escape"])],ref_for:!0,ref:"renameInputEl"},null,40,Cl),[[te,v.value]]),e("button",{class:"btn btn-sm btn-success",onClick:A=>I(x),title:b(s)("screensTab.k14")},[...L[11]||(L[11]=[e("i",{class:"bi bi-check-lg"},null,-1)])],8,Sl),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:N,title:b(s)("screensTab.k15")},[...L[12]||(L[12]=[e("i",{class:"bi bi-x-lg"},null,-1)])],8,Al)])):(c(),p("a",{key:1,href:"#",class:"text-decoration-none",onClick:Fe(A=>R(x),["prevent"])},[e("strong",null,i(x.title),1)],8,Pl))]),e("td",Tl,[e("code",null,i(x.path),1)]),e("td",El,i(T(x)),1),e("td",Nl,i(U(x))+" / "+i(F(x)),1),e("td",null,[e("button",{class:"btn btn-sm btn-outline-primary me-1",onClick:A=>R(x),title:b(s)("screensTab.k16")},[L[13]||(L[13]=e("i",{class:"bi bi-pencil-square"},null,-1)),E(" "+i(b(s)("screensTab.k13")),1)],8,Rl),e("button",{type:"button",class:"btn btn-sm btn-outline-secondary me-1",disabled:b(f),onClick:A=>M(x),title:P("화면 복제","Duplicate screen")},[L[14]||(L[14]=e("i",{class:"bi bi-copy"},null,-1)),E(" "+i(P("복제","Copy")),1)],8,Ll),e("div",Il,[e("button",{class:"btn btn-sm btn-outline-secondary",onClick:A=>H(x,-1),disabled:$===0,title:b(s)("screensTab.k17")},[...L[15]||(L[15]=[e("i",{class:"bi bi-arrow-up"},null,-1)])],8,jl),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:A=>H(x,1),disabled:$===g.value.length-1,title:b(s)("screensTab.k18")},[...L[16]||(L[16]=[e("i",{class:"bi bi-arrow-down"},null,-1)])],8,Vl)]),e("button",{class:"btn btn-sm btn-outline-secondary me-1",onClick:A=>C(x),title:b(s)("screensTab.k19")},[...L[17]||(L[17]=[e("i",{class:"bi bi-pencil"},null,-1)])],8,Ml),e("button",{class:"btn btn-sm btn-outline-danger",onClick:A=>S(x),disabled:l.value===x.id,title:b(s)("screensTab.k20")},[l.value===x.id?(c(),p("span",Ul)):(c(),p("i",Ol))],8,Dl)])]))),128))])])])])),y.value?(c(),Le(Vo,{key:3,onClose:L[3]||(L[3]=x=>y.value=!1),onCreated:h})):D("",!0),Re(ol,{show:m.value,onClose:L[4]||(L[4]=x=>m.value=!1),onCreate:k},null,8,["show"])]))}};function et(t){const s=t==null?void 0:t.onRowClick;return!s||s.action!=="navigate"||!s.target?"":` :row-clickable="true" @row-click="onRowClick_${t.id}"`}function zl(t,s=[]){const a=[];let r=!1;for(const d of(t==null?void 0:t.rows)||[])for(const n of d.widgets||[]){const u=n==null?void 0:n.onRowClick;if(!u||u.action!=="navigate"||!u.target)continue;r=!0;const f=s.find(l=>l.id===u.target),y=f?be(We(f)):be(u.target),m=Object.entries(u.params||{}).filter(([,l])=>l).map(([l,o])=>/^row\.([\w$]+)$/.test(o)?`${l}: row.${/^row\.([\w$]+)$/.exec(o)[1]}`:`${l}: ${JSON.stringify(o)}`);a.push(""),a.push(`/** 화면 디자이너: '${n.title||n.kind}' 행 클릭 → ${(f==null?void 0:f.title)||u.target} */`),a.push(`function onRowClick_${n.id}(row) {`),a.push(`  router.push({ name: '${y}'${m.length?`, params: { ${m.join(", ")} }`:""} });`),a.push("}")}return{needsRouter:r,lines:a}}function Bl(t,{resourceCollector:s=new Map,screens:a=[]}={}){var y;const r=zt(t,s);r.rowClick=zl(t,a),r.lifecycle=ql(r),r.formFields=new Map;for(const m of(t.rows||[]).flatMap(l=>l.widgets||[]))["formDialog","form","queryForm"].includes(m.kind)&&r.formFields.set(m.id,{name:`formFields${r.formFields.size+1}`,fields:((y=m.config)==null?void 0:y.fields)||[]});const d=Kl(r),n=Hl(r,d),u=Fl(r,n,d);return{path:`src/views/${We(t)}.vue`,content:fa({imports:u,setup:n,template:d,style:Xl}),source:"screen",specId:t.id,kind:"composite"}}function Be(t){const s=String((t==null?void 0:t.path)||"/").replace(/\/+$/,"")||"/",a=Array.isArray(t==null?void 0:t.params)?t.params:[];if(!a.length)return(t==null?void 0:t.path)||"/";const r=new Set([...String((t==null?void 0:t.path)||"").matchAll(/(?:^|\/):([A-Za-z_][A-Za-z0-9_]*)\??/g)].map(n=>n[1])),d=a.filter(n=>!r.has(n.name)).map(n=>`:${n.name}${n.required===!1?"?":""}`);return d.length?`${s==="/"?"":s}/${d.join("/")}`:(t==null?void 0:t.path)||"/"}function We(t){if(t.generatedViewName)return t.generatedViewName;const s=mt(be(t.title||""));if(s.toLowerCase()!=="screen")return s+"View";const a=mt(be(String(t.path||"").replace(/:/g,"").split("/").filter(Boolean).join("-")));if(a.toLowerCase()!=="screen")return a+"View";const r=String(t.id||"").replace(/[^\w]/g,"").slice(-6)||"Main";return"Screen"+be(r)+"View"}function Wt(t,s){const a=t.flatMap(d=>(d.rows||[]).flatMap(n=>n.widgets||[])).filter(d=>{var n;return((n=d.source)==null?void 0:n.type)==="endpoint"}),r=d=>["GET","HEAD"].includes(String(d.source.method||"GET").toUpperCase())?/[{:]/.test(d.source.path||"")?2:["list","listPaged"].includes(d.kind)?0:1:3;a.sort((d,n)=>r(d)-r(n)),zt({rows:[{widgets:a}]},s)}function zt(t,s){var m;const a=new Map,r=new Map,d=[],n=new Set;let u=0;function f(l,o){let v=ot(l);if(!v)return null;if(o){const h=P=>JSON.stringify([P.method.toUpperCase(),P.endpointPath,P.resultKey||null]),k=[...s.entries()].find(([,P])=>h(P)===h(o));if(k)v=k[0];else if(s.has(v)){const P=be(o.method.toLowerCase())+be(o.endpointPath.replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"")),w=v+P;v=w;let M=2;for(;s.has(v);)v=w+M++}}s.has(v)||s.set(v,{key:v,Pascal:be(v),endpointPath:(o==null?void 0:o.endpointPath)||`/api/${v}s`,method:(o==null?void 0:o.method)||"GET",resultKey:(o==null?void 0:o.resultKey)||null,realtime:!!(o!=null&&o.realtime)&&!!(o!=null&&o.streamPath),streamPath:(o==null?void 0:o.streamPath)||null});const g=s.get(v);return o!=null&&o.realtime&&o.streamPath&&(g.realtime=!0,g.streamPath=o.streamPath),a.set(v,g),v}function y(l){const o={primary:"null",rowsExpr:"[]",loading:"false",error:"''"},v=l.source;if(!v||l.kind==="fileTransfer")return o;if(v.type==="endpoint"){const g=va(v.path||""),h=f(g,{endpointPath:v.path,method:v.method||"GET",resultKey:v.resultKey||null,realtime:v.realtime,streamPath:v.streamPath});if(!h)return o;const k=!!(v.realtime&&v.streamPath);return{storePrefix:h,primary:`${h}CurrentItem`,rowsExpr:`${h}Rows`,loading:`${h}Loading`,error:`${h}Error`,realtime:k,realtimeConnectedExpr:k?`${h}Store.realtimeConnected`:null}}if(v.type==="storeState"){if(!v.resourceKey||!v.stateName)return o;const g=f(v.resourceKey,null);if(!g)return o;const h=`${g}${be(v.stateName)}`;return{storePrefix:g,primary:h,rowsExpr:`${g}Rows`,loading:`${g}Loading`,error:`${g}Error`}}if(v.type==="storeCompute"){if(!v.resourceKey||!v.stateName)return o;const g=f(v.resourceKey,null);if(!g)return o;const h=`${g}${be(v.stateName)}`,k=`c${++u}`;return d.push(`const ${k} = computed(() => ${Zl(h,v)});`),{storePrefix:g,primary:k,rowsExpr:h,loading:`${g}Loading`,error:`${g}Error`}}return v.type==="customVar"&&v.varName?{primary:v.varName,rowsExpr:v.varName,loading:"false",error:"''"}:o}for(const l of t.rows||[])for(const o of l.widgets||[])((m=o.source)==null?void 0:m.type)==="endpoint"&&r.set(o.id,y(o));for(const l of t.rows||[])for(const o of l.widgets||[])r.has(o.id)||r.set(o.id,y(o));return{spec:t,usedResources:a,widgetBindings:r,computedDecls:d,exposed:n}}function Fl(t,s,a){var u;const r=[],d=["ref","computed","watch","onMounted","onBeforeUnmount"].filter(f=>new RegExp(`\\b${f}\\s*\\(`).test(s));d.length&&r.push(`import { ${d.join(", ")} } from 'vue';`),(u=t.rowClick)!=null&&u.needsRouter&&r.push("import { useRouter } from 'vue-router';"),s.includes("storeToRefs(")&&r.push("import { storeToRefs } from 'pinia';");for(const[f,y]of t.usedResources)r.push(`import { use${y.Pascal}Store } from '@/stores/${f}Store';`);const n=["StatWidget","ListWidget","ListPagedWidget","DetailWidget","TextWidget","MarkdownWidget","QueryFormWidget","FormDialogWidget","VisualWidget","FileTransferWidget"];for(const f of n)new RegExp(`<${f}\\s`).test(a)&&r.push(`import ${f} from '@/components/widgets/${f}.vue';`);return r}function ql(t){var y;const s=(y=t.spec.params)!=null&&y.length?t.spec.params:ma(t.spec.path),a=m=>(t.spec.rows||[]).flatMap(l=>l.widgets||[]).filter(l=>{var o;return((o=t.widgetBindings.get(l.id))==null?void 0:o.storePrefix)===m}),r=m=>s.some(l=>new RegExp(`(\\{${l.name}\\}|/:${l.name}(?![A-Za-z0-9_]))`).test(m.endpointPath||"")),d=[...t.usedResources].filter(([m])=>a(m).some(l=>!["formDialog","form","button"].includes(l.kind))),n=d.filter(([m,l])=>["GET","HEAD"].includes(l.method.toUpperCase())&&a(m).some(o=>o.kind!=="queryForm")&&(!/[{:]/.test(l.endpointPath)||r(l))),u=d.filter(([,m])=>m.realtime&&["GET","HEAD"].includes(m.method.toUpperCase())).map(([m])=>m),f=(t.spec.rows||[]).some(m=>(m.widgets||[]).some(l=>["formDialog","form"].includes(l.kind)));return{screenParams:s,widgetsFor:a,usesParam:r,autoResources:n,realtimeKeys:u,cleanupKeys:d.map(([m])=>m),refreshAfterSave:f&&n.length>0}}function Hl(t,s){var k,P,w,M,S,C,N,I,H;const a=[];t.searchable&&a.push(`const screenSearch = ref('');
function filterRows(rows) {
  const term = screenSearch.value.trim().toLocaleLowerCase();
  if (!Array.isArray(rows)) return [];
  return term ? rows.filter(row => JSON.stringify(row)?.toLocaleLowerCase().includes(term)) : rows;
}
`);for(const R of(t.spec.rows||[]).flatMap(F=>F.widgets||[])){if(R.kind!=="button"||((k=R.onRowClick)==null?void 0:k.action)==="navigate")continue;const F=(P=t.widgetBindings.get(R.id))==null?void 0:P.storePrefix;if(!F)continue;const U=String(((w=R.source)==null?void 0:w.method)||"GET").toUpperCase(),T=U==="GET"?`${F}Store.fetchList()`:`${F}Store.submitForm(${JSON.stringify(U)}, {})`;a.push(`async function runButton_${R.id}() {
  ${U==="DELETE"?"if (!window.confirm('삭제할까요?')) return;":""}
  try {
    await ${T};
    if (${F}Store.error) window.alert(${F}Store.error);
  } catch (error) {
    window.alert(error.message);
  }
}`)}(M=t.rowClick)!=null&&M.needsRouter&&a.push("const router = useRouter();","");const r=[...(t.spec.customFns||[]).map(R=>R.body),...(t.spec.customVars||[]).map(R=>R.expression),...t.computedDecls].join(`
`),d=s+`
`+r,n=["rows","currentItem","loading","error","total","page","perPage","totalPages"];t.usedResources.size&&a.push("// 화면에 필요한 상태만 Store에서 꺼낸다. storeToRefs는 반응성을 유지한다.");for(const[R,F]of t.usedResources){a.push(`const ${R}Store = use${F.Pascal}Store();`);const U=n.filter(T=>new RegExp(`\\b${R}${be(T)}\\b`).test(d));if(U.length){a.push("const {");for(const T of U)a.push(`  ${T}: ${R}${be(T)},`);a.push(`} = storeToRefs(${R}Store);`)}a.push("")}for(const{name:R,fields:F}of t.formFields.values()){a.push("// 폼의 필드 이름은 서버가 받는 파라미터 이름과 맞춘다.");const U=JSON.stringify(F,null,2).replace(/</g,"\\u003c");a.push(`const ${R} = ${U};`,"")}if((S=t.spec.customFns)!=null&&S.length){a.push(""),a.push("// 디자이너에서 추가한 사용자 함수");for(const R of t.spec.customFns){const F=(R.params||[]).join(", "),U=(R.body||"return null;").split(`
`).map(T=>"  "+T).join(`
`);a.push(`function ${R.name}(${F}) {`),a.push(U),a.push("}")}}if((C=t.spec.customVars)!=null&&C.length){a.push(""),a.push("// 다른 상태에서 계산한 화면 값");for(const R of t.spec.customVars)a.push(`const ${R.name} = computed(() => (${R.expression||"null"}));`)}if(t.computedDecls.length){a.push(""),a.push("// 위젯에서 사용하는 계산 값");for(const R of t.computedDecls)a.push(R)}const{screenParams:u,widgetsFor:f,usesParam:y,autoResources:m,realtimeKeys:l,cleanupKeys:o,refreshAfterSave:v}=t.lifecycle,g=m.some(([,R])=>y(R));if(u.length&&(g||/\bprops\b/.test(d))){a.push("// router의 props: true 설정으로 경로 파라미터를 전달받는다."),a.push("const props = defineProps({");for(const R of u)a.push(`  ${R.name}: {`),a.push("    type: [String, Number],"),a.push("    default: null,"),a.push("  },");a.push("});","")}const h=[];for(const[R,F]of m)if(u.length&&y(F)){const U=u.map(T=>`${T.name}: props.${T.name}`).join(", ");a.push("// 같은 상세 화면에서 id만 바뀌는 경우에도 다시 조회한다."),a.push("watch("),a.push(`  () => [${u.map(T=>`props.${T.name}`).join(", ")}],`),a.push("  () => {"),a.push(`    ${R}Store.fetchOne({ ${U} });`),a.push("  },"),a.push("  { immediate: true },"),a.push(");","")}else{const U=f(R).every(L=>["detail","queryForm"].includes(L.kind)),T=f(R).find(L=>L.kind==="listPaged"),j=T?`{ perPage: ${Math.max(1,Number((N=T.config)==null?void 0:N.perPage)||10)} }`:"";h.push(`  ${R}Store.${U?"fetchOne":"fetchList"}(${j});`)}for(const R of l)h.push(`  ${R}Store.subscribeRealtime();`);if(h.length&&(a.push("// 화면이 열리면 조회한다. 조회 오류는 Store의 error 상태에 표시된다."),a.push("onMounted(() => {",...h,"});","")),o.length){a.push("// 화면을 떠나면 진행 중인 조회와 실시간 구독을 정리한다."),a.push("onBeforeUnmount(() => {");for(const R of o)a.push(`  ${R}Store.cancelReads();`);for(const R of l)a.push(`  ${R}Store.unsubscribeRealtime();`);a.push("});","")}if(v){if(a.push("// 저장이 성공한 뒤 현재 화면의 데이터를 갱신한다."),a.push("function refreshData() {"),m.length===1)a.push(`  return ${m[0][0]}Store.refresh();`);else{a.push("  return Promise.all([");for(const[R]of m)a.push(`    ${R}Store.refresh(),`);a.push("  ]);")}a.push("}","")}return(H=(I=t.rowClick)==null?void 0:I.lines)!=null&&H.length&&a.push(...t.rowClick.lines),a.join(`
`).replace(/\n{3,}/g,`

`).trim()}function Kl(t){var r,d,n;const{spec:s}=t;t.searchable=(r=s.rows)==null?void 0:r.some(u=>u.widgets.some(f=>f.kind==="search"));const a=[];if(a.push('<div class="container-fluid py-3">'),s.header&&s.header.kind!=="none"){const u=se(s.header.title||s.title||""),f=se(s.header.subtitle||"");a.push('  <div class="mb-3 pb-2 border-bottom">'),a.push(`    <h2 class="h4 mb-1 fw-semibold">${u}</h2>`),f&&a.push(`    <div class="text-muted small">${f}</div>`),a.push("  </div>")}if(!((d=s.rows)!=null&&d.length))return a.push('  <div class="text-muted text-center py-4">(빈 화면)</div>'),a.push("</div>"),a.join(`
`);for(const u of s.rows){const f=u.style||{},y=f.gap!=null&&f.gap!==16,m=y?"row mb-3":"row g-3 mb-3",l=[];y&&l.push(Pt(f.gap)),f.padding&&l.push(`padding: ${f.padding}px`),f.bgColor&&l.push(`background-color: ${f.bgColor}`);const o=l.length?` style="${l.join("; ")}"`:"";a.push(`  <div class="${m}"${o}>`);for(let v=0;v<u.widgets.length;v++){const g=u.widgets[v],h=nt(u,v),k=t.widgetBindings.get(g.id)||{primary:"null",rowsExpr:"[]",loading:"false",error:"''"},P=Jl(g);a.push(`    <div class="${h}"${P}>`);const w=Yl(g,t.searchable?{...k,rowsExpr:`filterRows(${k.rowsExpr})`}:k,t.usedResources.keys().next().value||null,t.lifecycle.refreshAfterSave,(n=t.formFields.get(g.id))==null?void 0:n.name,t);a.push(...Gl(w).split(`
`).map(M=>"      "+M)),a.push("    </div>")}a.push("  </div>")}return a.push("</div>"),a.join(`
`)}function Gl(t){const s=/^<([A-Z][A-Za-z0-9]*)\s+([\s\S]*?)\s*\/>$/.exec(t);if(!s||t.length<100)return t;const a=s[2].match(/[^\s=]+(?:=(?:"[^"]*"|'[^']*'))?/g)||[];return[`<${s[1]}`,...a.map(r=>"  "+r),"/>"].join(`
`)}function Jl(t){const s=t.style||{},a=[];return s.height&&s.height!=="auto"&&a.push(`min-height: ${s.height}px`),a.length?` style="${a.join("; ")}"`:""}function Yl(t,s,a,r,d,n){var m,l,o;if(t.kind==="fileTransfer")return Tt(t);const u=se(t.title||""),f=t.config||{},y=ba(t,{rows:s.rowsExpr,value:s.primary,click:et(t),state:` :error="${s.error}" :loading="${s.loading}"`});if(y)return y;switch(t.kind){case"search":return ha(t);case"stat":return`<StatWidget label="${u}" :value="${s.primary}" format="${se(f.format||"number")}" color="${se(f.color||"primary")}" />`;case"list":{const v=s.realtime?` :realtime="true" :realtime-connected="${s.realtimeConnectedExpr}"`:"";return`<ListWidget title="${u}" :rows="${s.rowsExpr}" :loading="${s.loading}" :error="${s.error}" :max-rows="${Number(f.maxRows)||5}"${v}${et(t)} />`}case"listPaged":{const v=Number(f.perPage)||10,g=/^[A-Za-z_$][\w$]*Rows$/.test(String(s.rowsExpr))?String(s.rowsExpr).replace(/Rows$/,""):null,h=s.storePrefix||g||a;return h?`<ListPagedWidget title="${u}" :rows="${s.rowsExpr}" :loading="${s.loading}" :error="${s.error}" :page="${h}Page" :per-page="${h}PerPage" :total-pages="${h}TotalPages" :total="${h}Total" :default-per-page="${v}" @change-page="(p) => ${h}Store.fetchList({ page: p, perPage: ${h}PerPage })"${et(t)} />`:`<ListPagedWidget title="${u}" :rows="${s.rowsExpr}" :default-per-page="${v}" />`}case"detail":return`<DetailWidget title="${u}" :record="${s.primary}" :loading="${s.loading}" :error="${s.error}" />`;case"text":return`<TextWidget label="${u}" :value="${s.primary}" format="${se(f.format||"auto")}" />`;case"queryForm":{const v=s.storePrefix||a,g=d||se(JSON.stringify(f.fields||[])),h=se(f.submitLabel||"조회"),k=f.endpointHint?` endpoint-hint="${se(f.endpointHint)}"`:"",P=v?` @submit="(params) => ${v}Store.fetchOne(params)"`:"";return`<QueryFormWidget title="${u}" :fields="${g}" submit-label="${h}"${k} ${P} />`}case"form":case"formDialog":{const v=s.storePrefix||a,g=d||se(JSON.stringify(f.fields||[])),h=se(f.buttonLabel||"실행"),k=se(f.buttonVariant||"primary"),P=se(f.dialogTitle||t.title||h),w=!!f.confirmBeforeSubmit,M=se(((m=t.source)==null?void 0:m.method)||"POST"),S=((l=t.source)==null?void 0:l.path)||"",C=new Set(Array.from(S.matchAll(/(?:\/:|\{)(\w+)/g),T=>T[1])),N=n.lifecycle.screenParams.filter(({name:T})=>C.has(T)).map(({name:T})=>`${T}: props.${T}`),I=N.length?`{ ...params, ${N.join(", ")} }`:"params",H=/^(PUT|PATCH)$/i.test(M)&&S&&n.spec.rows.flatMap(T=>T.widgets).find(T=>{var j;return T.kind==="detail"&&((j=T.source)==null?void 0:j.path)===S&&/^(GET)$/i.test(T.source.method||"GET")}),R=H&&((o=n.widgetBindings.get(H.id))==null?void 0:o.primary),F=R?` :initial-record="${R}"`:"",U=v?` :submit-action="(params) => ${v}Store.submitForm('${M}', ${I})"`:"";return`<FormDialogWidget${t.kind==="form"?" inline":""} title="${u}" button-label="${h}" button-variant="${k}" dialog-title="${P}" :fields="${g}" :confirm-before-submit="${w}" method="${M}"${F}${U}${r?' @success="refreshData"':""} />`}case"button":{const v=se(t.title||f.label||"버튼").replaceAll("{","&#123;"),g=se(f.variant||"primary"),h=t.onRowClick,k=n.lifecycle.screenParams.length?"props":"{}",P=(h==null?void 0:h.action)==="navigate"&&h.target?` @click="onRowClick_${t.id}(${k})"`:s.storePrefix?` @click="runButton_${t.id}"`:"";return`<button type="button" class="btn btn-${g}"${P}>${v}</button>`}default:return`<!-- unknown widget kind: ${t.kind} -->`}}function Zl(t,s){const a=s.op||"count",r=s.field,d=s.value,n=t+".value",u=y=>String(y).replace(/[^a-zA-Z0-9_$]/g,""),f=y=>{const m=String(y??"");return m==="true"?"true":m==="false"?"false":m!==""&&!isNaN(Number(m))?String(Number(m)):JSON.stringify(m)};switch(a){case"count":return`(${n} || []).length`;case"sum":return r?`(${n} || []).reduce((a, r) => a + Number(r?.${u(r)} || 0), 0)`:"0";case"avg":return r?`((${n} || []).length === 0 ? 0 : (${n} || []).reduce((a, r) => a + Number(r?.${u(r)} || 0), 0) / (${n} || []).length)`:"0";case"min":return r?`Math.min(...((${n} || []).map((r) => Number(r?.${u(r)} || 0))))`:"0";case"max":return r?`Math.max(...((${n} || []).map((r) => Number(r?.${u(r)} || 0))))`:"0";case"filterCount":return r?`(${n} || []).filter((r) => r?.${u(r)} === ${f(d)}).length`:`(${n} || []).length`;case"pluck":return r?`((${n} || {})?.${u(r)})`:n;case"custom":return s.fnName?`${s.fnName}(${n})`:"null";default:return"null"}}const Xl="",Ql=Object.freeze({"@eonasdan/tempus-dominus":"6.10.4","@fortawesome/fontawesome-free":"7.3.1",axios:"1.20.0",bootstrap:"5.3.8","bootstrap-icons":"1.13.1","chart.js":"4.5.1","chartjs-plugin-annotation":"3.1.0",moment:"2.31.0",pinia:"4.0.3",vue:"3.5.43","vue-chartjs":"5.3.4","vue-router":"5.3.1"}),ed=Object.freeze({"@vitejs/plugin-vue":"6.0.9",vite:"8.3.0"}),fe=(t,s)=>({path:t,content:s,source:"scaffold"}),yt=t=>String(t).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]);function td(t,s){var d;const a=((d=t.config)==null?void 0:d.cssFramework)==="metronic",r=String(t.name||"generated-app").toLowerCase().replace(/[^a-z0-9._-]+/g,"-").replace(/^[._-]+|[._-]+$/g,"").slice(0,80)||"generated-app";return[fe("package.json",JSON.stringify({name:r,version:"0.1.0",private:!0,type:"module",engines:{node:">=22.19.0"},scripts:{dev:"vite",build:"vite build",preview:"vite preview"},dependencies:Ql,devDependencies:ed},null,2)+`
`),fe("index.html",`<!DOCTYPE html>
<html lang="${String(s||"ko").startsWith("en")?"en":"ko"}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${yt(t.name||"App")}</title>
${a?`  <!-- Copy your licensed Metronic assets to public/assets, as in WT-frontend. -->
  <link rel="stylesheet" href="%BASE_URL%assets/plugins/global/plugins.bundle.css" />
  <link rel="stylesheet" href="%BASE_URL%assets/css/style.bundle.css" />`:""}
</head>
<body${a?' id="kt_app_body" class="app-default"':""}>
  <div id="app"></div>
  <script type="module" src="/src/main.js"><\/script>
</body>
</html>
`),fe("vite.config.js",`import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET || '${it(t)?"https://127.0.0.1:7901":"http://localhost:7901"}';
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
${Et(t)}${It(t)}        [proxyPath]: {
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
`),fe(".env",wt(t)),fe(".env.example",wt(t)),fe("src/main.js",`import 'bootstrap/dist/css/bootstrap.min.css';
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

<template><section class="card"><div class="card-body"><h1 class="h5">${yt(t.name||"App")}</h1><p class="text-secondary mb-0">${String(s||"").startsWith("en")?"Choose a screen from the menu.":"메뉴에서 화면을 선택해 주세요."}</p></div></section></template>
`),sd(t,s)]}function wt(t){var d;let s=it(t)?"https://127.0.0.1:7901":"http://localhost:7901",a="/api";const r=String(((d=t.config)==null?void 0:d.apiBaseUrl)||"").trim();if(r)if(/^https?:\/\//i.test(r)){const n=new URL(r);if(n.username||n.password||n.search||n.hash)throw new Error("API URL must not include credentials, query or fragment");s=n.origin,n.pathname!=="/"&&n.pathname!=="/api"&&n.pathname!=="/api/"&&(a=n.origin+n.pathname.replace(/\/$/,""))}else if(/^\/(?!\/)[^\r\n#'"`]*$/.test(r))a=r.replace(/\/$/,"")||"/api";else throw new Error("Use an HTTP(S) server URL or an absolute API path");return`# Public client configuration only; never put secrets in VITE_* variables.
VITE_API_BASE_URL=${a}
VITE_API_PROXY_TARGET=${s}
VITE_API_TIMEOUT=15000
VITE_AUTH_ENABLED=false
VITE_APP_BASE=/
# HTTPS private CA, if required for the Vite proxy: set NODE_EXTRA_CA_CERTS before npm run dev.
${jt(t)}`}function ad(t=[]){const s=t.map(a=>`    {
      path: ${JSON.stringify(Be(a))},
      name: ${JSON.stringify(be(We(a)))},
      props: true,
      component: () => import('../views/${We(a)}.vue'),
    },`);if(!t.some(a=>Be(a)==="/")){const a=t.find(r=>!Be(r).includes(":"));s.unshift(a?`    { path: '/', redirect: ${JSON.stringify(Be(a))} },`:`    {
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
`)}function sd(t,s){const r=String(s||"").startsWith("en")?`# ${t.name||"Generated project"}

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
`:`# ${t.name||"생성된 프로젝트"}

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
`;return fe("README.md",r+Vt(t,s)+Nt(t,s))}const dt=new Set(["sidebar-left","sidebar-dark","sidebar-right","sidebar-both","top-and-side"]),ct=new Set(["top-nav","top-and-side","hero-landing"]),ut=new Set(["sidebar-both"]);function rd(t,s="bootstrap"){const a=t||{},r=a.kind||"sidebar-left",d=a.title||{},n=a.sidebar||{},u=a.mainArea||{},f=s==="metronic",y=[];return y.push(nd(r,d,n,u,f)),y.push(dd(d,f,r)),dt.has(r)&&y.push(cd(n,r==="sidebar-dark"||r==="sidebar-both",f)),ct.has(r)&&y.push(ud(n,f,r)),ut.has(r)&&y.push(pd(f)),y.map(m=>({...m,path:m.path.replace("src/layouts/components/","src/components/").replace("src/layouts/","src/components/"),content:m.content.replaceAll("from './components/","from './").replaceAll("<RouterView />","<slot />")}))}function nd(t,s,a,r,d){return d?id(t):od(t,s,a,r)}function od(t,s,a,r){const d=Math.max(160,Math.min(320,Number(a.width)||220)),n=r.bgColor||"#f5f7fa",u=Math.max(0,Math.min(48,Number(r.padding)||16)),f=["AppHeader"];dt.has(t)&&f.push("AppSidebar"),ct.has(t)&&f.push("AppTopNav"),ut.has(t)&&f.push("AppAuxPanel");const y=f.map(o=>`import ${o} from './components/${o}.vue';`).join(`
`);let m;switch(t){case"sidebar-left":case"sidebar-dark":{m=`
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
  <div class="d-flex flex-column min-vh-100" data-layout-kind="${t}">${m}
  </div>
</template>
`,source:"scaffold"}}function id(t,s,a,r){const d=["AppHeader"];dt.has(t)&&d.push("AppSidebar"),ct.has(t)&&d.push("AppTopNav"),ut.has(t)&&d.push("AppAuxPanel");const n=d.map(l=>`import ${l} from './components/${l}.vue';`).join(`
`),u=ld(t);let f;switch(t){case"sidebar-left":case"sidebar-dark":f=`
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
  <div class="d-flex flex-column flex-root app-root" id="kt_app_root" data-layout-kind="${t}">
    <div class="app-page flex-column flex-column-fluid" id="kt_app_page">${f}
    </div>
  </div>
</template>
`,source:"scaffold"}}function ld(t){const s={"data-kt-app-layout":"dark-sidebar","data-kt-app-header-fixed":"true","data-kt-app-header-fixed-mobile":"true","data-kt-app-sidebar-enabled":"true","data-kt-app-sidebar-fixed":"true","data-kt-app-sidebar-hoverable":"true","data-kt-app-sidebar-push-header":"true","data-kt-app-sidebar-push-toolbar":"true","data-kt-app-sidebar-push-footer":"true","data-kt-app-toolbar-enabled":"true"};switch(t){case"sidebar-left":return{...s,"data-kt-app-layout":"light-sidebar"};case"sidebar-dark":return{...s,"data-kt-app-layout":"dark-sidebar"};case"sidebar-right":return{...s,"data-kt-app-layout":"light-sidebar","data-kt-app-sidebar-position":"end"};case"sidebar-both":return{...s,"data-kt-app-layout":"dark-sidebar","data-kt-app-aside-enabled":"true"};case"top-nav":return{"data-kt-app-layout":"dark-header","data-kt-app-header-fixed":"true","data-kt-app-sidebar-enabled":"false","data-kt-app-toolbar-enabled":"true"};case"top-and-side":return{...s,"data-kt-app-layout":"dark-header"};case"hero-landing":return{"data-kt-app-layout":"blank","data-kt-app-sidebar-enabled":"false","data-kt-app-header-fixed":"false"};case"split-panel":return{...s,"data-kt-app-layout":"light-sidebar","data-kt-app-sidebar-enabled":"false"};case"card-grid":return{...s,"data-kt-app-layout":"light-sidebar","data-kt-app-sidebar-enabled":"false"};default:return s}}function dd(t,s,a){const r=t.text||"",d=t.logoUrl||"",n=Math.max(40,Math.min(120,Number(t.height)||60));if(s)return a==="hero-landing"?{path:"src/layouts/components/AppHeader.vue",content:`<script setup><\/script>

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
`,source:"scaffold"};const u=t.bgColor||"#ffffff",f=t.fgColor||"#0f172a";return{path:"src/layouts/components/AppHeader.vue",content:`<script setup><\/script>

<template>
  <header class="d-flex align-items-center border-bottom px-3"
          style="height: ${n}px; background-color: ${u}; color: ${f};">
    ${d?`<img src="${se(d)}" alt="logo" class="me-2" style="max-height: ${n-16}px;" />`:""}
    <h1 class="h5 m-0">${r}</h1>
  </header>
</template>
`,source:"scaffold"}}function cd(t,s,a){const r=Array.isArray(t.items)?t.items:[];if(a){const f=r.map(m=>{const l=se(m.label||""),o=se(m.path||"#"),v=m.icon||"bi-circle";return`        <div class="menu-item">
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
        <span class="fs-3 fw-bold ${s?"text-white":"text-body"}">${se(t.brand||"App")}</span>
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
`,source:"scaffold"}}function ud(t,s,a){const r=Array.isArray(t.items)?t.items:[];if(s)return a==="hero-landing"?{path:"src/layouts/components/AppTopNav.vue",content:`<script setup>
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
`);return a==="hero-landing"?{path:"src/layouts/components/AppTopNav.vue",content:`<script setup>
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
`,source:"scaffold"}}function pd(t){return t?{path:"src/layouts/components/AppAuxPanel.vue",content:`<script setup><\/script>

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
`,source:"scaffold"}}const fd={loading:"불러오는 중…",noData:"데이터가 없습니다.",noSelection:"선택된 항목이 없습니다.",yes:"예",no:"아니오",done:"완료되었습니다.",confirmProceed:"계속 진행할까요?",configureApi:"API 연결을 설정해 주세요.",live:"실시간",disconnected:"연결 끊김",refreshed:"갱신됨",moreCount:"{n}개 더",totalCount:"총 {n}건",submitQuery:"조회",submitRun:"실행",valueRequired:" 값을 입력하세요.",close:"닫기",cancel:"취소",first:"맨앞",prev:"이전",next:"다음",last:"맨뒤"},md={loading:"Loading…",noData:"No data.",noSelection:"Nothing selected.",yes:"Yes",no:"No",done:"Done.",confirmProceed:"Go ahead?",configureApi:"Configure the API connection.",live:"Live",disconnected:"Disconnected",refreshed:"Updated",moreCount:"{n} more",totalCount:"{n} total",submitQuery:"Search",submitRun:"Run",valueRequired:" is required.",close:"Close",cancel:"Cancel",first:"First",prev:"Previous",next:"Next",last:"Last"};function vd(t){return String(t||"").startsWith("en")?md:fd}function bd(t){const s=vd(t);return[{path:"src/components/widgets/VisualWidget.vue",content:ga,source:"widget"},{path:"src/components/widgets/StatWidget.vue",content:hd,source:"widget"},{path:"src/components/widgets/ListWidget.vue",content:gd(s),source:"widget"},{path:"src/components/widgets/ListPagedWidget.vue",content:xd(s),source:"widget"},{path:"src/components/widgets/DetailWidget.vue",content:yd(s),source:"widget"},{path:"src/components/widgets/TextWidget.vue",content:wd(s),source:"widget"},{path:"src/components/widgets/MarkdownWidget.vue",content:kd,source:"widget"},{path:"src/components/widgets/QueryFormWidget.vue",content:$d(s),source:"widget"},{path:"src/components/widgets/FormDialogWidget.vue",content:_d(s),source:"widget"}]}const hd=`<script setup>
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
`,gd=t=>`<script setup>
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
  if (typeof value === 'boolean') return value ? '${t.yes}' : '${t.no}';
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
          {{ realtimeConnected ? '${t.live}' : '${t.disconnected}' }}
        </span>
        <span v-if="justUpdated" class="badge bg-primary ms-2">${t.refreshed}</span>
      </span>
    </div>
    <div class="card-body p-0">
      <div v-if="loading" class="text-center text-muted py-4">
        <div class="spinner-border spinner-border-sm me-2" role="status"></div>${t.loading}
      </div>
      <div v-else-if="error" class="alert alert-danger m-3 mb-0">{{ error }}</div>
      <div v-else-if="!effectiveRows.length" class="text-center text-muted py-4">${t.noData}</div>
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
        +{{ hiddenCount }}${t.moreCount.replace("{n}","")}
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
`,yd=t=>`<script setup>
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
  if (typeof value === 'boolean') return value ? '${t.yes}' : '${t.no}';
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
        <div class="spinner-border spinner-border-sm me-2" role="status"></div>${t.loading}
      </div>
      <div v-else-if="error" class="alert alert-danger mb-0">{{ error }}</div>
      <div v-else-if="!record" class="text-center text-muted py-4">${t.noSelection}</div>
      <dl v-else class="row mb-0 small">
        <template v-for="f in effectiveFields" :key="f.name">
          <dt class="col-sm-4 text-muted fw-normal">{{ f.label }}</dt>
          <dd class="col-sm-8 mb-2">{{ formatCell(record[f.name]) }}</dd>
        </template>
      </dl>
    </div>
  </div>
</template>
`,wd=t=>`<script setup>
import { computed } from 'vue';

const props = defineProps({
  label: { type: String, default: '' },
  value: { type: [Number, String, Boolean], default: null },
  format: { type: String, default: 'auto' },
});

const display = computed(() => {
  const v = props.value;
  if (v == null) return '—';
  if (typeof v === 'boolean') return v ? '${t.yes}' : '${t.no}';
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
`,kd=`<script setup>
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
`,xd=t=>`<script setup>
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
  if (typeof v === 'boolean') return v ? '${t.yes}' : '${t.no}';
  if (typeof v === 'number') return v.toLocaleString();
  return String(v);
};
<\/script>

<template>
  <div class="card h-100">
    <div v-if="title" class="card-header d-flex align-items-center">
      <h3 class="card-title fs-6 fw-bold mb-0">{{ title }}</h3>
      <span v-if="total > 0" class="badge bg-secondary ms-2">${t.totalCount.replace("{n}","")}{{ total }}</span>
      <span v-if="totalPages > 1" class="text-muted small ms-auto">{{ page }} / {{ totalPages }}</span>
    </div>
    <div class="card-body p-0">
      <div v-if="loading" class="text-center text-muted py-4">
        <div class="spinner-border spinner-border-sm me-2"></div>${t.loading}
      </div>
      <div v-else-if="error" class="alert alert-danger m-3 mb-0">{{ error }}</div>
      <div v-else-if="!(rows || []).length" class="text-center text-muted py-4">${t.noData}</div>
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
`,$d=t=>`<script setup>
/**
 * QueryFormWidget — 입력값을 입력받아 상위에 @submit 이벤트로 전달.
 *   사용자 코드에서 이 이벤트를 받아 store.fetchOne(params) 를 호출.
 */
import { ref, reactive } from 'vue';

const props = defineProps({
  title: { type: String, default: '' },
  fields: { type: Array, default: () => [] },       // [{ name, label, type, required, default, placeholder }]
  submitLabel: { type: String, default: '${t.submitQuery}' },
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
      localError.value = f.label + '${t.valueRequired}';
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
`,_d=t=>`<script setup>
/**
 * FormDialogWidget — 버튼 + 모달 + 폼.
 *   [버튼] 클릭 → 모달 열림 → 사용자 입력 → [제출] → submitAction(params) 비동기 함수.
 *   submitAction에서 store.submitForm(method, params)를 기다리고, 성공 시 @success 이벤트로 refresh 유도.
 */
import { ref, reactive, onBeforeUnmount, useId, watch } from 'vue';
import { errorMessage } from '@/api/axios';

const props = defineProps({
  title: { type: String, default: '' },
  buttonLabel: { type: String, default: '${t.submitRun}' },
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
      error.value = f.label + '${t.valueRequired}';
      return;
    }
  }
  if (props.confirmBeforeSubmit && !confirm('${t.confirmProceed}')) {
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
      throw new Error('${t.configureApi}');
    }

    await props.submitAction(out);

    if (disposed) {
      return;
    }

    success.value = '${t.done}';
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
          <button v-if="!inline" class="btn btn-sm btn-outline-secondary" @click="closeDialog" :disabled="submitting">${t.cancel}</button>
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
`,Cd=String.raw`import { useEffect, useRef, useState } from 'react';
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
  return unwrapResponse(response, { paged: !!slot.perPage });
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
`,Sd=String.raw`import { parse } from 'acorn';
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
`,Ad=String.raw`import { useRef, useState } from 'react';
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
`,Pd=String.raw`import { lazy, Suspense, useEffect, useRef, useState } from 'react';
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

${ya}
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
`,Td=String.raw`import { NavLink, Link } from 'react-router';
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
`,Ed=String.raw`import { useEffect, useState, useSyncExternalStore } from 'react';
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
`,Nd=String.raw`body { margin: 0; font-family: system-ui, "Malgun Gothic", sans-serif; background: #f4f7fb; color: #172338; }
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
`,le=(t,s,a="scaffold")=>({path:t,content:s,source:a}),Ne=t=>JSON.stringify(t,(s,a)=>["__proto__","prototype","constructor"].includes(s)?void 0:a,2).replace(/[<>\u2028\u2029]/g,s=>"\\u"+s.charCodeAt(0).toString(16).padStart(4,"0")),st=(t,s)=>Object.fromEntries(s.filter(a=>(t==null?void 0:t[a])!=null).map(a=>[a,t[a]])),Bt=t=>JSON.stringify([String(t.method||"GET").toUpperCase(),t.path,t.resultKey||null]),Ft=t=>({method:t.method.toUpperCase(),path:t.endpointPath,resultKey:t.resultKey,...t.realtime&&t.streamPath?{streamPath:t.streamPath}:{}});function Rd(t){const s=new Set;return(t.screens||[]).filter(a=>a.kind==="composite").map((a,r)=>{const d=String(a.path||"/").replace(/\/\{(\w+)\}/g,"/:$1"),n=Be({...a,path:d});if(!/^\/(?!\/)/.test(n)||/[\\#\x00-\x1f*]/.test(n)||n.split("/").some(m=>[".",".."].includes(m)))throw new Error("화면 경로를 확인해 주세요. "+n);const u=We(a).replace(/[^A-Za-z0-9_]/g,"").replace(/View$/,"").slice(0,64),f=/^[A-Za-z]/.test(u)?u:"Screen"+r;let y=f+"View";for(let m=2;s.has(y.toLowerCase());m++)y=f+m+"View";return s.add(y.toLowerCase()),{...a,route:n,name:y,id:a.id??"screen"+r}})}function Ld(t,s,a){var y,m;const r=new Map(wa(t).map(l=>[l.widgetId,l.name])),d=Object.create(null),n=(t.rows||[]).map((l,o)=>({style:l.style||{},widgets:l.widgets.map((v,g)=>{var P;const h=v.kind==="fileTransfer"?{}:v.source||{};let k;if(h.type==="endpoint"&&h.path&&(k=a.get(Bt(h))),["storeState","storeCompute"].includes(h.type)&&h.resourceKey&&(k=ot(h.resourceKey),s.has(k)||s.set(k,{method:"GET",endpointPath:"/api/"+encodeURIComponent(k)+"s"})),k){const w=d[k]??(d[k]=Ft(s.get(k)));["queryForm","formDialog","form","button","search"].includes(v.kind)||(w.auto=!0),v.kind==="listPaged"&&(w.perPage=Math.max(1,+((P=v.config)==null?void 0:P.perPage)||10))}return{id:v.id??"field-"+o+"-"+g,kind:v.kind,title:v.title||"",key:k,config:v.config||{},style:v.style||{},autoName:r.get(v.id),source:st(h,["type","stateName","op","value","field","fnName","varName"]),action:st(v.onRowClick,["action","target","params"])}})})),u=n.flatMap(l=>l.widgets),f=new Map(u.map(l=>[l.id,l]));for(const l of u){const o=d[l.key];if(!["form","formDialog"].includes(l.kind)||!/^(PUT|PATCH)$/.test(o==null?void 0:o.method))continue;const v=u.find(g=>{var h;return g.kind==="detail"&&((h=d[g.key])==null?void 0:h.method)==="GET"&&d[g.key].path===o.path});v&&(l.initialKey=v.key)}for(const l of u){if(l.kind!=="queryForm")continue;const o=f.get(l.config.targetWidgetId);l.key=(o==null?void 0:o.key)||l.key||((y=u.find(v=>v.key&&/^(GET|HEAD)$/.test(d[v.key].method)))==null?void 0:y.key),o&&!o.key&&(o.key=l.key),l.key&&((m=l.config.fields)!=null&&m.some(v=>v.required))&&(d[l.key].queryFields=l.config.fields)}return{title:t.title||"",header:t.header||{kind:"page-title"},rows:n,slots:d,customVars:t.customVars||[],customFns:t.customFns||[]}}function Id(t,s){const a=s.rows.map((d,n)=>{const u=d.widgets.map((f,y)=>`        <div className=${Ne(nt(t.rows[n],y))}>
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

export default function ${t.name}() {
  const screen = useScreen(plan);

  return (
    <section className="designer-view">
      <ScreenHeader plan={plan} />
${a||'      <p className="text-secondary">{screen.t("빈 화면", "Empty screen")}</p>'}
    </section>
  );
}
`;return{...le("src/views/"+t.name+".jsx",r,"screen"),specId:t.id,kind:"composite"}}function jd(t){const s=t.map(a=>`  { ...routes[${Ne(String(a.id))}], View: lazy(() => import('../views/${a.name}.jsx')) },`);return le("src/router/index.jsx",`import { lazy, Suspense } from 'react';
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
`,"router")}function Vd(t){const s=t.config||{};let a=s.apiTransport==="bxp"?"https://127.0.0.1:7901":"http://localhost:7901",r="/api";const d=String(s.apiBaseUrl||"").trim();if(d){if(!/^(?:https?:\/\/[^/]|\/(?!\/))/i.test(d)||/[\s\\?#'"\x60$\x00-\x1f]/.test(d))throw new Error("API 주소에는 서버 또는 /로 시작하는 경로만 입력해 주세요.");const n=new URL(d,a);if(n.username||n.password)throw new Error("API 주소에 인증 정보를 넣을 수 없습니다.");a=n.origin,r=n.pathname.replace(/\/$/,"")||"/api"}return`# 브라우저에 공개되는 값이다. 비밀번호나 토큰은 기록하지 않는다.
VITE_API_BASE_URL=${r}
VITE_API_PROXY_TARGET=${a}
VITE_API_TIMEOUT=15000
VITE_AUTH_ENABLED=${s.authEnabled===!0}
VITE_APP_BASE=/
${jt(t)}`}function Md(t){return`import { fileURLToPath } from 'node:url';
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
${Et(t)}${It(t)}        [base.startsWith('/') ? base : '/api']: { target, changeOrigin: true, secure: true },
      },
    },
  };
});
`}function Dd(t,s){return(String(s||"ko").startsWith("en")?`# React app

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
`)+Vt(t,s)+Nt(t,s)}function Ud(t,s="ko"){var v,g;if(!t)throw new Error("프로젝트가 필요합니다.");t=Rt(t,s);const a=Rd(t),r=new Map;Wt(a,r);const d=new Map(Array.from(r,([h,k])=>[Bt(Ft(k)),h])),n=Object.fromEntries(a.map(h=>[h.id,{id:h.id,path:h.route,label:h.title}])),u=a.some(h=>h.route==="/")?"/":((v=a.find(h=>!h.route.includes(":")))==null?void 0:v.route)||"/",f=String(t.name||"App"),y=String(s).startsWith("en"),m=((g=t.config)==null?void 0:g.cssFramework)==="metronic",l=Vd(t),o={name:f.toLowerCase().replace(/[^a-z0-9._-]+/g,"-").replace(/^[._-]+|[._-]+$/g,"").slice(0,80)||"react-app",version:"0.1.0",private:!0,type:"module",engines:{node:">=22.22.0"},scripts:{dev:"vite",build:"vite build",preview:"vite preview"},dependencies:{react:"19.3.1","react-dom":"19.3.1","react-router":"8.5.4",axios:"1.22.0",bootstrap:"5.3.9","bootstrap-icons":"1.13.2",acorn:"8.19.2","chart.js":"4.5.1","react-markdown":"10.1.0"},devDependencies:{vite:"8.4.2","@vitejs/plugin-react":"6.3.1"}};return[le("package.json",Ne(o)+`
`),le(".env",l),le(".env.example",l),le(".gitignore",`node_modules/
dist/
.env.local
.env.*.local
*.log
`),le("vite.config.js",Md(t)),le("jsconfig.json",Ne({compilerOptions:{jsx:"react-jsx",baseUrl:".",paths:{"@/*":["./src/*"]}},exclude:["node_modules","dist"]})+`
`),le("README.md",Dd(t,s)),le("public/assets/README.md",`Use this folder for images and fonts. For Metronic, copy your licensed plugins/global/plugins.bundle.css and css/style.bundle.css here.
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
export const layout = ${Ne(st(t.layout,["kind","title","mainArea","sidebar"]))};
export const routes = ${Ne(n)};
export const t = (ko, en) => ${y?"en":"ko"};
`),jd(a),le("src/App.jsx",Td),le("src/assets/main.css",Nd),le("src/components/Auth.jsx",Ed,"common"),le("src/components/Widgets.jsx",(qe(t)?`import FileTransferWidget from './FileTransferWidget';
`:`const FileTransferWidget = null;
`)+Pd,"widget"),...qe(t)?[le("src/components/FileTransferWidget.jsx",ka,"widget"),le("src/api/imageTransfer.js",Lt(s),"common")]:[],le("src/components/Fields.jsx",Ad,"widget"),le("src/hooks/useScreen.js",Cd,"store"),le("src/hooks/expressions.js",Sd,"store"),Mt(t),...Dt(t),...a.map(h=>Id(h,Ld(h,r,d)))].sort((h,k)=>h.path.localeCompare(k.path))}function Od(t){const{key:s,endpointPath:a,method:r="GET",resultKey:d=null,realtime:n=!1,streamPath:u=null}=t,f=ot(s),y=String(r).toLowerCase(),m=n&&!!u,l=["post","put","patch"].includes(y)?`api.${y}(url, values, { signal })`:["get","head","delete","options"].includes(y)?`api.${y}(url, {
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
const ENDPOINT = ${JSON.stringify(a)};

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
  async function requestData(params, signal, options) {
    const { url, params: values } = requestPath(ENDPOINT, params);
    const response = await ${l};

    return unwrapResponse(response, options);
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
      const body = await requestData(query.value, signal, { paged: true });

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
`;return{path:`src/stores/${f}Store.js`,content:o,source:"store",resourceKey:f}}function Wd(t){return t.map(Od)}function zd(t,s){var m,l;if(!t)throw new Error("project 가 필요합니다");function a(o){var g;const v=Ut((g=t.config)==null?void 0:g.theme);return v?o.map(h=>h.path==="src/assets/main.css"?{...h,content:h.content+v}:h):o}if(((m=t.config)==null?void 0:m.clientFramework)==="react")return a(Ud(t,s));t=Rt(t,s);const r=[],d=new Map;r.push(...td(t,s)),r.push(...rd(t.layout||{},(l=t.config)==null?void 0:l.cssFramework)),r.push(...bd(s)),qe(t)&&r.push({path:"src/api/imageTransfer.js",content:Lt(s),source:"common"},{path:"src/components/widgets/FileTransferWidget.vue",content:xa(s),source:"widget"}),r.push(Mt(t),...Dt(t)),r.push(Ta());const n=new Set(["WelcomeView"]),u=(t.screens||[]).filter(o=>o.kind==="composite").map(o=>{const v=We(o);let g=v,h=2;for(;n.has(g);)g=v.replace(/View$/,"")+h+++"View";return n.add(g),{...o,generatedViewName:g}});Wt(u,d);for(const o of u)r.push(Bl(o,{resourceCollector:d,screens:u}));if(r.push(ad(u)),d.size>0){const o=[...d.values()];r.push(...Wd(o))}const f=new Map;for(const o of r)f.set(o.path,o);const y=[...f.values()];return y.sort((o,v)=>o.path.localeCompare(v.path)),a(y)}const qt="aidot.screen-designer.fileEdits";function Bd(){try{const t=sessionStorage.getItem(qt);if(!t)return{};const s=JSON.parse(t);return s&&typeof s=="object"?s:{}}catch{return{}}}function tt(t){try{sessionStorage.setItem(qt,JSON.stringify(t))}catch(s){console.warn("[fileEdits] storage save failed:",s)}}const Fd=ta("fileEdits",{state:()=>({edits:Bd()}),getters:{forProject:t=>s=>t.edits[String(s)]||{}},actions:{get(t,s){const a=this.edits[String(t)];return a?a[s]??null:null},set(t,s,a){const r=String(t);this.edits[r]||(this.edits[r]={}),this.edits[r][s]=a,tt(this.edits)},clear(t,s){const a=String(t),r=this.edits[a];r&&(delete r[s],Object.keys(r).length===0&&delete this.edits[a],tt(this.edits))},clearAll(t){delete this.edits[String(t)],tt(this.edits)},applyTo(t,s){const a=String(t),r=this.edits[a];return r?s.map(d=>r[d.path]!=null?{...d,content:r[d.path],edited:!0}:d):s},listEditedPaths(t){const s=this.edits[String(t)];return new Set(s?Object.keys(s):[])}}}),qd={class:"code-export-panel"},Hd={class:"export-options"},Kd=["disabled"],Gd={key:1,role:"status",class:"small text-secondary"},Jd={key:0,class:"alert alert-warning small"},Yd={class:"export-header d-flex justify-content-between align-items-start mb-3"},Zd={class:"mb-1"},Xd={class:"small text-secondary"},Qd={key:0,class:"text-warning ms-1"},ec={class:"d-flex gap-2"},tc=["title"],ac=["disabled","title"],sc=["disabled"],rc={key:0,class:"spinner-border spinner-border-sm me-1"},nc={key:1,class:"bi bi-file-earmark-zip me-1"},oc={key:1,class:"alert alert-danger small"},ic={key:2,class:"alert alert-danger small"},lc={class:"mt-1 text-secondary"},dc={key:3,class:"export-split"},cc={class:"file-tree"},uc=["placeholder","aria-label"],pc={class:"tree-title d-flex justify-content-between"},fc={class:"code-viewer"},mc={key:0,class:"viewer-empty"},vc={class:"viewer-header"},bc={class:"small flex-grow-1 text-truncate"},hc={class:"badge bg-light text-dark border ms-2"},gc={key:0,class:"badge bg-warning text-dark ms-1"},yc=["title"],wc={class:"viewer-editor-wrap"};function kc(t){return t.endsWith(".vue")?"bi bi-filetype-js text-success":t.endsWith(".js")?"bi bi-filetype-js text-warning":t.endsWith(".json")?"bi bi-filetype-json":t.endsWith(".html")?"bi bi-filetype-html text-danger":t.endsWith(".md")?"bi bi-filetype-md":t.endsWith(".css")?"bi bi-filetype-css text-primary":"bi bi-file-earmark"}const Ht=sa({name:"TreeNode",props:{node:Object,parentPath:String,selected:String,isExpanded:Function,isEdited:Function},emits:["toggle","select"],setup(t,{emit:s}){const{t:a}=Ce();return()=>{const{node:r,parentPath:d,selected:n,isExpanded:u,isEdited:f}=t;if(r.type==="dir"){const m=d?d+"/"+r.name:r.name,l=u(m),o=_e("button",{class:"tree-dir",onClick:()=>s("toggle",m)},[_e("i",{class:`bi ${l?"bi-folder2-open":"bi-folder"} me-1`}),_e("span",{class:"tree-name"},r.name)]),v=l?_e("div",{class:"tree-children"},r.children.map(g=>_e(Ht,{key:g.type==="file"?g.path:g.name,node:g,parentPath:m,selected:n,isExpanded:u,isEdited:f,onToggle:h=>s("toggle",h),onSelect:h=>s("select",h)}))):null;return _e("div",{class:"tree-dir-wrap"},[o,v])}const y=f(r.path);return _e("button",{class:["tree-file",{selected:n===r.path,edited:y}],onClick:()=>s("select",r.path)},[_e("i",{class:kc(r.name)+" me-1"}),_e("span",{class:"tree-name"},r.name),y?_e("span",{class:"edit-dot ms-auto",title:a("designer.editedMark")},"●"):null])}}}),xc={__name:"CodeExportPanel",props:{project:{type:Object,required:!0}},setup(t){const{t:s}=Ce(),a=t,r=Fd(),d=W([]),n=W(null),u=Ke(),f=aa(),y=(B,V)=>me.value==="ko"?B:V,m=q(()=>{var B,V;return{clientFramework:((B=a.project.config)==null?void 0:B.clientFramework)==="react"?"react":"vue",apiTransport:f.enterpriseActive&&((V=a.project.config)==null?void 0:V.apiTransport)==="bxp"?"bxp":"http"}}),l=W(null),o=q(()=>l.value||m.value),v=q(()=>JSON.stringify(m.value)!==JSON.stringify(o.value)),g=W(!1),h=W(""),k=W(""),P=q(()=>a.project.id),w=q(()=>{const{clientFramework:B,apiTransport:V}=o.value;return B==="vue"&&V==="http"?P.value:[P.value,B,V].join(":")}),M=B=>B.startsWith("src/api/bxp/");let S=0,C;function N(B){ae.value||Q.value||(l.value=B,h.value="")}async function I(){try{await u.savePatch(P.value,{config:{...a.project.config,...o.value}}),l.value=null,h.value=y("프로젝트 기본값을 저장했습니다.","Project defaults saved.")}catch(B){h.value=B.message}}async function H(){var Y,we,Ae,Pe;const B=++S;C==null||C.abort(),C=new AbortController;const V={...a.project,config:{...a.project.config,...o.value}};n.value=null,g.value=!0,d.value=[];try{if(it(V)){if(!f.enterpriseActive)throw Error("Enterprise required");const pe=await Ve.get("/api/admin/screen-wizard/bxp-sdk",{signal:C.signal});if(B!==S||!f.enterpriseActive)return;V.bxpSdk=pe.data.data}const ue=zd(V,me.value);if(B!==S)return;d.value=ue,ue.some(pe=>pe.path===$.value)||($.value=((Y=ue.find(pe=>pe.path.startsWith("src/views/")&&!pe.path.includes("Welcome")))==null?void 0:Y.path)||((we=ue.find(pe=>pe.path==="README.md"))==null?void 0:we.path))}catch(ue){B===S&&(n.value=((Pe=(Ae=ue.response)==null?void 0:Ae.data)==null?void 0:Pe.message)||String(ue.message||ue))}finally{B===S&&(g.value=!1)}}He(()=>{S++,C==null||C.abort()});const R=q(()=>r.applyTo(w.value,d.value)),F=q(()=>r.listEditedPaths(w.value)),U=q(()=>{const B=new Set(d.value.map(V=>V.path));return[...F.value].filter(V=>!B.has(V))});function T(){const B={projectId:w.value,edits:r.forProject(w.value)},V=URL.createObjectURL(new Blob([JSON.stringify(B,null,2)],{type:"application/json"})),Y=document.createElement("a");Y.href=V,Y.download="screen-designer-edited-files.json",Y.click(),setTimeout(()=>URL.revokeObjectURL(V),1e3)}const j=q(()=>L(R.value.filter(B=>B.path.toLowerCase().includes(k.value.trim().toLowerCase()))));function L(B){const V={type:"dir",name:"",children:[]};for(const Y of B){const we=Y.path.split("/");let Ae=V;for(let Pe=0;Pe<we.length-1;Pe++){const ue=we[Pe];let pe=Ae.children.find(pt=>pt.type==="dir"&&pt.name===ue);pe||(pe={type:"dir",name:ue,children:[]},Ae.children.push(pe)),Ae=pe}Ae.children.push({type:"file",name:we[we.length-1],path:Y.path,source:Y.source})}return x(V),V}function x(B){if(B.type==="dir"){B.children.sort((V,Y)=>V.type!==Y.type?V.type==="dir"?-1:1:V.name.localeCompare(Y.name));for(const V of B.children)x(V)}}const $=W(null),A=W(new Set(["","src","src/assets","src/views","src/stores","src/components","src/api","src/router"]));function _(B){A.value.has(B)?A.value.delete(B):A.value.add(B),A.value=new Set(A.value)}function K(B){return!!k.value||A.value.has(B)}function G(B){return F.value.has(B)}async function ie(B){ae.value&&de.value!==ve(ae.value)&&de.value!==r.get(w.value,ae.value)&&!await Ge({title:s("designer.unsavedEdits"),message:`편집 중인 변경사항이 있습니다.
저장 없이 이동할까요?`,detail:`편집 중: ${ae.value}`,confirmText:"이동",cancelText:"계속 편집",variant:"danger"})||($.value=B,ae.value=null,de.value="")}const J=q(()=>R.value.find(B=>B.path===$.value)||null);function oe(B){if(!B)return"javascript";const V=B.toLowerCase();return V.endsWith(".jsx")?"jsx":V.endsWith(".sql")?"sql":"javascript"}const re=q(()=>{var B;return oe((B=J.value)==null?void 0:B.path)});function ve(B){const V=d.value.find(Y=>Y.path===B);return(V==null?void 0:V.content)||""}const ae=W(null),de=W("");function z(){J.value&&(ae.value=J.value.path,de.value=J.value.content)}function he(){ae.value&&(r.set(w.value,ae.value,de.value),ae.value=null,de.value="")}function ge(){ae.value=null,de.value=""}async function Ie(){J.value&&await Ge({title:s("codeExportPanel.k15"),message:s("codeExportPanel.k16"),detail:J.value.path,confirmText:s("codeExportPanel.k17"),variant:"danger"})&&r.clear(w.value,J.value.path)}async function Me(){F.value.size&&await Ge({title:s("designer.resetEdits"),message:`이 프로젝트의 편집 ${F.value.size}개를 모두 초기화할까요?`,detail:"되돌릴 수 없습니다.",confirmText:"초기화",variant:"danger"})&&(r.clearAll(w.value),ae.value=null,de.value="")}const Q=W(!1),$e=W(null);async function ye(){var B;if(!(Q.value||ae.value||g.value)){Q.value=!0,$e.value=null;try{if(o.value.apiTransport==="bxp"&&await H(),!R.value.length||n.value)return;const V=S,Y=await Se(),we=new Y;for(const pe of R.value)we.file(pe.path,pe.content);const Ae=await we.generateAsync({type:"blob",compression:"DEFLATE"});if(V!==S||o.value.apiTransport==="bxp"&&!f.enterpriseActive)return;const Pe=URL.createObjectURL(Ae),ue=document.createElement("a");ue.href=Pe,ue.download=Kt([(B=a.project)==null?void 0:B.name,o.value.clientFramework,o.value.apiTransport].join("-")),document.body.appendChild(ue),ue.click(),document.body.removeChild(ue),URL.revokeObjectURL(Pe)}catch(V){$e.value=String(V.message||V)}finally{Q.value=!1}}}async function Se(){const B=await ra(()=>import("./jszip.min-DvbXqdIg.js").then(V=>V.j),[]);return B.default||B}function Kt(B){const V=String(B||"project").replace(/[^a-zA-Z0-9가-힣_\-]/g,"_").slice(0,40)||"project",Y=new Date,we=[Y.getFullYear(),String(Y.getMonth()+1).padStart(2,"0"),String(Y.getDate()).padStart(2,"0"),"-",String(Y.getHours()).padStart(2,"0"),String(Y.getMinutes()).padStart(2,"0"),String(Y.getSeconds()).padStart(2,"0")].join("");return`${V}-${we}.zip`}ke([P,()=>f.enterpriseActive],()=>{l.value=null,ae.value=null,de.value="",h.value="",k.value=""},{flush:"sync"}),ke([()=>a.project,o,me,()=>f.enterpriseActive],H,{deep:!0,immediate:!0});const Gt=q(()=>R.value.reduce((B,V)=>B+new Blob([V.content||""]).size,0));return(B,V)=>(c(),p("div",qd,[e("section",Hd,[Re(Pa,{options:o.value,disabled:!!ae.value||Q.value||b(u).saving,onChange:N},null,8,["options","disabled"]),v.value?(c(),p("button",{key:0,type:"button",class:"btn btn-sm btn-outline-primary",disabled:g.value||!!ae.value||!!n.value||b(u).saving,onClick:I},i(y("프로젝트 기본값으로 저장","Save as default")),9,Kd)):D("",!0),h.value||g.value||ae.value?(c(),p("span",Gd,i(g.value?y("소스 준비 중…","Preparing files…"):ae.value?y("편집을 마치면 출력 설정을 바꿀 수 있습니다.","Finish editing to change the export."):h.value),1)):D("",!0)]),U.value.length?(c(),p("div",Jd,[E(i(b(me).startsWith("en")?"Some edited file paths changed. Back up your edits and move them to the new files.":"구조 변경으로 경로가 달라진 편집 파일이 있습니다. 편집본을 백업한 뒤 새 파일에 옮겨 주세요.")+" ",1),(c(!0),p(O,null,X(U.value,Y=>(c(),p("div",{key:Y},[e("code",null,i(Y),1)]))),128))])):D("",!0),e("div",Yd,[e("div",null,[e("h6",Zd,[V[2]||(V[2]=e("i",{class:"bi bi-download me-1"},null,-1)),E(i(b(s)("codeExportPanel.k1")),1)]),e("div",Xd,[E(i(b(s)("codeExportPanel.k2")),1),e("strong",null,i(R.value.length),1),E(" "+i(b(s)("designer.fileCount").replace("{n}",""))+" · "+i((Gt.value/1024).toFixed(1))+" KB) ",1),F.value.size>0?(c(),p("span",Qd,[V[3]||(V[3]=E(" · ",-1)),V[4]||(V[4]=e("i",{class:"bi bi-pencil-fill"},null,-1)),E(" "+i(b(s)("designer.editedCount").replace("{n}",F.value.size)),1)])):D("",!0)])]),e("div",ec,[F.value.size?(c(),p("button",{key:0,class:"btn btn-sm btn-outline-secondary",onClick:T},i(b(me).startsWith("en")?"Back up edits":"편집본 백업"),1)):D("",!0),F.value.size>0?(c(),p("button",{key:1,class:"btn btn-sm btn-outline-danger",onClick:Me,title:b(s)("codeExportPanel.k12")},[V[5]||(V[5]=e("i",{class:"bi bi-arrow-counterclockwise"},null,-1)),E(" "+i(b(s)("codeExportPanel.k3")),1)],8,tc)):D("",!0),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:H,disabled:g.value||!!ae.value||Q.value,title:b(s)("codeExportPanel.k13")},[V[6]||(V[6]=e("i",{class:"bi bi-arrow-clockwise"},null,-1)),E(" "+i(b(s)("codeExportPanel.k4")),1)],8,ac),e("button",{class:"btn btn-sm btn-primary",onClick:ye,disabled:!!ae.value||g.value||Q.value||R.value.length===0},[Q.value?(c(),p("span",rc)):(c(),p("i",nc)),E(" "+i(b(s)("codeExportPanel.k5")),1)],8,sc)])]),n.value?(c(),p("div",oc,[V[7]||(V[7]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(s)("designer.genFailed"))+": "+i(n.value),1)])):D("",!0),$e.value?(c(),p("div",ic,[V[8]||(V[8]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(s)("designer.downloadFailed"))+": "+i($e.value)+" ",1),e("div",lc,i(b(s)("codeExportPanel.k6")),1)])):D("",!0),n.value?D("",!0):(c(),p("div",dc,[e("div",cc,[ee(e("input",{"onUpdate:modelValue":V[0]||(V[0]=Y=>k.value=Y),type:"search",class:"form-control form-control-sm mb-2",placeholder:y("파일 찾기","Find file"),"aria-label":y("파일 찾기","Find file")},null,8,uc),[[te,k.value]]),e("div",pc,[e("span",null,i(b(s)("designer.files"))+" ("+i(R.value.length)+")",1)]),(c(!0),p(O,null,X(j.value.children,Y=>(c(),Le(b(Ht),{key:Y.type==="file"?Y.path:Y.name,node:Y,"parent-path":"",selected:$.value,"is-expanded":K,"is-edited":G,onToggle:_,onSelect:ie},null,8,["node","selected"]))),128))]),e("div",fc,[J.value?(c(),p(O,{key:1},[e("div",vc,[e("code",bc,i(J.value.path),1),e("span",hc,i(J.value.source),1),G(J.value.path)?(c(),p("span",gc,[V[10]||(V[10]=e("i",{class:"bi bi-pencil-fill"},null,-1)),E(" "+i(b(s)("codeExportPanel.k8")),1)])):D("",!0),ae.value?(c(),p(O,{key:2},[e("button",{class:"btn btn-sm btn-success ms-2",onClick:he},[V[13]||(V[13]=e("i",{class:"bi bi-check-lg"},null,-1)),E(" "+i(b(s)("codeExportPanel.k10")),1)]),e("button",{class:"btn btn-sm btn-outline-secondary ms-1",onClick:ge},[V[14]||(V[14]=e("i",{class:"bi bi-x-lg"},null,-1)),E(" "+i(b(s)("codeExportPanel.k11")),1)])],64)):(c(),p(O,{key:1},[M(J.value.path)?D("",!0):(c(),p("button",{key:0,class:"btn btn-sm btn-outline-primary ms-2",onClick:z},[V[11]||(V[11]=e("i",{class:"bi bi-pencil"},null,-1)),E(" "+i(b(s)("codeExportPanel.k9")),1)])),G(J.value.path)?(c(),p("button",{key:1,class:"btn btn-sm btn-outline-secondary ms-1",onClick:Ie,title:b(s)("codeExportPanel.k14")},[...V[12]||(V[12]=[e("i",{class:"bi bi-arrow-counterclockwise"},null,-1)])],8,yc)):D("",!0)],64))]),e("div",wc,[ae.value?(c(),Le(vt,{key:1,modelValue:de.value,"onUpdate:modelValue":V[1]||(V[1]=Y=>de.value=Y),language:re.value,readonly:!1},null,8,["modelValue","language"])):(c(),Le(vt,{key:0,"model-value":J.value.content,language:re.value,readonly:!0},null,8,["model-value","language"]))])],64)):(c(),p("div",mc,[V[9]||(V[9]=e("i",{class:"bi bi-file-earmark-code fs-1 d-block mb-2 opacity-50"},null,-1)),E(" "+i(b(s)("codeExportPanel.k7")),1)]))])]))]))}},$c=xe(xc,[["__scopeId","data-v-1f0a7743"]]),_c="/public/vendor/vue.esm-browser.prod.js",Cc="/public/vendor/bootstrap.min.css",Sc=new Set(["top-nav","top-and-side","hero-landing"]),Ac=new Set(["sidebar-left","sidebar-dark","sidebar-both","top-and-side"]),Pc=new Set(["split-panel","card-grid"]);function kt(t){return Sc.has(t)}function Tc(t){return Ac.has(t)}function Ec(t){return!Pc.has(t==null?void 0:t.kind)}function Nc({project:t,authToken:s=""}={}){var g,h,k,P,w,M,S,C;if(!t)return Vc("프로젝트 정보가 없습니다");const a=s?`<script>window.__previewToken=${JSON.stringify(String(s)).replaceAll("<","\\u003c")};<\/script>`:"",r=Ic(t.layout),d=(t.screens||[]).filter(N=>N&&N.kind==="composite"),n=[];for(const N of d){const I=[],H=[];for(const R of N.rows||[]){const F=[];for(let U=0;U<(R.widgets||[]).length;U++){const T=R.widgets[U],j=nt(R,U);let L=null;const x=$a(T,d);(x==null?void 0:x.type)==="endpoint"&&x.path&&(L=`ep_${String(T.id).replace(/[^a-zA-Z0-9_]/g,"_")}`,I.push({name:L,method:x.method||"GET",path:x.path,resultKey:x.resultKey||null})),F.push({widget:T,width:j,endpointVar:L})}H.push({row:R,widgets:F})}n.push({screen:N,rowDescriptors:H,endpointVars:I})}let u=Array.isArray((g=r.sidebar)==null?void 0:g.items)?r.sidebar.items:[];u.length?u=u.map(N=>{const I=d.find(H=>H.path===N.path);return{...N,screenId:(I==null?void 0:I.id)||null}}):u=d.map(N=>({label:N.title||"무제",path:N.path||`/screen-${N.id}`,icon:"bi-file-earmark",screenId:N.id}));const f=[],y=new Set;for(const{endpointVars:N}of n)for(const I of N){if(y.has(I.name))continue;y.add(I.name);const H={method:I.method,path:I.path};I.resultKey&&(H.resultKey=I.resultKey),f.push(`const ${I.name} = ${JSON.stringify(H).replaceAll("<","\\u003c")};`)}const m=JSON.stringify(u.map(N=>({label:N.label,path:N.path,icon:N.icon||"",screenId:N.screenId}))),l=n.map(N=>Rc(N)).join(`
`),o=((h=d[0])==null?void 0:h.id)||null,v=((k=u[0])==null?void 0:k.path)||"/";return`<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8" />
<title>${je(t.name||"Preview")}</title>
<link rel="stylesheet" href="${Cc}" />
<style>
${Mc}
${_a}
${jc(r)}
${Ut((P=t.config)==null?void 0:P.theme)}
</style>
</head>
<body>
<div id="app"></div>
${a}
<script type="module">
import { createApp, ref, computed, reactive, inject, provide, watch, onMounted, h } from '${_c}';

// ---- Widget components ----
${Ca}
${qe(t)?Sa+`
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
      ${f.map(N=>{var I;return(I=N.match(/const (\w+)/))==null?void 0:I[1]}).filter(Boolean).join(`,
      `)}
    };
  },
  template: \`
    <div class="app-shell layout-kind-${r.kind}">
      <!-- 상단 네비 (kind: top-nav / top-and-side / hero-landing) -->
      <header v-if="${kt(r.kind)}" class="app-topbar">
        <div class="header-title">${je(((w=r.title)==null?void 0:w.text)||"")}</div>
        <nav class="topnav">
          <button v-for="m in menu" :key="m.path"
                  class="topnav-item"
                  :class="{ active: currentPath === m.path }"
                  @click="navigate(m)">{{ m.label }}</button>
        </nav>
      </header>

      <div class="app-body">
        <!-- 좌 사이드바 (kind: sidebar-left / sidebar-dark / sidebar-both / top-and-side) -->
        <aside v-if="${Tc(r.kind)}" class="app-sidebar app-sidebar-left">
          ${r.kind!=="top-and-side"?`<div class="sidebar-brand">${je(((M=r.title)==null?void 0:M.text)||t.name||"App")}</div>`:""}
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
            <div class="header-title">${je(((S=r.title)==null?void 0:S.text)||"")}</div>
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
              ${Ec(r)?"사이드바에서":""}화면을 선택하세요.
            </div>
          </main>
        </div>

        <!-- 우 사이드바 (kind: sidebar-right) -->
        <aside v-if="${r.kind==="sidebar-right"}" class="app-sidebar app-sidebar-right">
          <div class="sidebar-brand">${je(((C=r.title)==null?void 0:C.text)||t.name||"App")}</div>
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
</html>`}function Rc({screen:t,rowDescriptors:s,endpointVars:a}){const r=[],d="'"+String(t.id).replace(/'/g,"\\'")+"'";if(r.push(`          <div v-if="currentScreenId === ${d}" class="composite-view">`),t.header&&t.header.kind!=="none"){const n=je(t.header.title||t.title||""),u=je(t.header.subtitle||"");r.push('            <div class="composite-header">'),r.push(`              <h2 class="composite-title">${n}</h2>`),u&&r.push(`              <div class="composite-subtitle">${u}</div>`),r.push("            </div>")}for(const{row:n,widgets:u}of s){const f=n.style||{},y=Pt(f.gap);r.push(`            <div class="row" style="${y}">`);for(const{widget:m,width:l,endpointVar:o}of u)r.push(`              <div class="${l}">`),r.push(`                ${Lc(m,o)}`),r.push("              </div>");r.push("            </div>")}return r.push("          </div>"),r.join(`
`)}function Lc(t,s){if(t.kind==="fileTransfer")return Tt(t);const a=t.title||"",r=t.config||{},d=t.source,n=m=>`"${String(m).replace(/"/g,"&quot;")}"`,u=s&&(d==null?void 0:d.type)==="endpoint",f=d&&d.resultKey?`result-key=${n(d.resultKey)}`:"",y=t.id?`widget-id=${n(t.id)}`:"";switch(t.kind){case"button":case"chart":case"calendar":case"progress":case"image":case"search":case"timeline":case"markdown":return Aa(t,s);case"stat":return u?`<StatWidget label=${n(a)} :endpoint="${s}" ${f} format=${n(r.format||"number")} color=${n(r.color||"primary")} ${y} />`:`<StatWidget label=${n(a)} :value="null" format=${n(r.format||"number")} color=${n(r.color||"primary")} />`;case"list":return u?`<ListWidget title=${n(a)} :endpoint="${s}" ${f} :max-rows="${Number(r.maxRows)||20}" ${y}${Qe(t)} />`:`<ListWidget title=${n(a)} :rows="[]" :max-rows="${Number(r.maxRows)||5}"${Qe(t)} />`;case"listPaged":return u?`<ListPagedWidget title=${n(a)} :endpoint="${s}" ${f} :per-page="${Number(r.perPage)||10}" ${y}${Qe(t)} />`:`<ListPagedWidget title=${n(a)} :endpoint="null" :per-page="${Number(r.perPage)||10}" />`;case"detail":return u?`<DetailWidget title=${n(a)} :endpoint="${s}" ${f} ${y} />`:`<DetailWidget title=${n(a)} :record="null" />`;case"text":return u?`<TextWidget label=${n(a)} :endpoint="${s}" ${f} format=${n(r.format||"auto")} ${y} />`:`<TextWidget label=${n(a)} :value="null" format=${n(r.format||"auto")} />`;case"queryForm":{const m=JSON.stringify(r.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),l=r.submitLabel||"조회",o=r.targetWidgetId||"",v=r.endpointHint?`endpoint-hint=${n(r.endpointHint)}`:"";return`<QueryFormWidget title=${n(a)} :fields='${m}' submit-label=${n(l)} target-widget-id=${n(o)} ${v} />`}case"form":case"formDialog":{const m=JSON.stringify(r.fields||[]).replace(/&/g,"&amp;").replace(/'/g,"&#39;").replace(/</g,"&lt;"),l=r.buttonLabel||"실행",o=r.buttonVariant||"primary",v=r.dialogTitle||a||l,g=!!r.confirmBeforeSubmit,h=r.refreshTargetWidgetId||"",k=u?`:endpoint="${s}"`:"";return`<FormDialogWidget :inline="${t.kind==="form"}" title=${n(a)} ${k} button-label=${n(l)} button-variant=${n(o)} dialog-title=${n(v)} :fields='${m}' :confirm-before-submit="${g}" refresh-target-widget-id=${n(h)} />`}default:return`<!-- unknown widget kind: ${t.kind} -->`}}function Ic(t){var a,r,d,n,u,f,y,m,l,o,v;const s=t||{};return{kind:s.kind||"sidebar-left",title:{text:((a=s.title)==null?void 0:a.text)||"",bgColor:((r=s.title)==null?void 0:r.bgColor)||"#ffffff",fgColor:((d=s.title)==null?void 0:d.fgColor)||"#0f172a",height:Number((n=s.title)==null?void 0:n.height)||60,...s.title},sidebar:{items:Array.isArray((u=s.sidebar)==null?void 0:u.items)?s.sidebar.items:[],bgColor:((f=s.sidebar)==null?void 0:f.bgColor)||"#1e2a3a",fgColor:((y=s.sidebar)==null?void 0:y.fgColor)||"#cfd6de",width:Number((m=s.sidebar)==null?void 0:m.width)||220,activeBg:((l=s.sidebar)==null?void 0:l.activeBg)||"#0d6efd",...s.sidebar},mainArea:{bgColor:((o=s.mainArea)==null?void 0:o.bgColor)||"#f5f7fa",padding:Number((v=s.mainArea)==null?void 0:v.padding)||16,...s.mainArea}}}function jc(t){const s=t.title,a=t.sidebar,r=t.mainArea;return`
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
  width: ${a.width}px;
  flex-shrink: 0;
  background: ${a.bgColor};
  color: ${a.fgColor};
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
  color: ${a.fgColor};
  background: none;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
}
.sidebar-item:hover { background: rgba(255, 255, 255, 0.05); }
.sidebar-item.active { background: ${a.activeBg}; color: #fff; }
.sidebar-item i { width: 16px; text-align: center; font-size: 14px; }

/* ────────── 우측 보조 패널 (sidebar-both 전용) ────────── */
.app-aux-panel {
  width: ${Math.round(a.width*.6)}px;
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
`}function je(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function Vc(t){return`<!DOCTYPE html><html><body style="padding:32px;font-family:sans-serif;color:#b91c1c">${je(t)}</body></html>`}const Mc=`
* { box-sizing: border-box; }
body { margin: 0; }
`,Dc={class:"whole-app-preview"},Uc={class:"preview-toolbar"},Oc={class:"d-flex align-items-center gap-2 flex-grow-1"},Wc={class:"fw-semibold"},zc={class:"text-secondary small"},Bc={class:"btn-group btn-group-sm",role:"group"},Fc={key:0,class:"empty-state"},qc={class:"mb-2"},Hc={class:"small text-secondary"},Kc=["srcdoc","sandbox"],Gc=400,Jc={__name:"WholeAppPreview",props:{project:{type:Object,required:!0}},setup(t){const{t:s}=Ce(),a=na(),r=t,d=W(r.project);let n=null;ke(()=>r.project,l=>{n&&clearTimeout(n),n=setTimeout(()=>{d.value=l,n=null},Gc)},{deep:!0}),He(()=>{n&&clearTimeout(n)});const u=q(()=>{try{return Nc({project:d.value,authToken:a.accessToken||""})}catch(l){return`<!DOCTYPE html><html><body style="padding:32px;font-family:monospace;color:#b91c1c">Preview 빌드 오류:<br>${String(l.message||l).replace(/</g,"&lt;")}</body></html>`}}),f=W("desktop"),y={desktop:"100%",tablet:"1024px",mobile:"375px"},m=q(()=>{var l;return(((l=r.project)==null?void 0:l.screens)||[]).filter(o=>o.kind==="composite").length});return(l,o)=>(c(),p("div",Dc,[e("div",Uc,[e("div",Oc,[o[3]||(o[3]=e("i",{class:"bi bi-app-indicator"},null,-1)),e("span",Wc,i(t.project.name||"전체 앱 미리보기"),1),e("span",zc,"· "+i(b(s)("designer.screenCount").replace("{n}",m.value)),1)]),e("div",Bc,[e("button",{class:ne(["btn",f.value==="desktop"?"btn-primary":"btn-outline-secondary"]),onClick:o[0]||(o[0]=v=>f.value="desktop")},[...o[4]||(o[4]=[e("i",{class:"bi bi-laptop"},null,-1),E(" Desktop ",-1)])],2),e("button",{class:ne(["btn",f.value==="tablet"?"btn-primary":"btn-outline-secondary"]),onClick:o[1]||(o[1]=v=>f.value="tablet")},[...o[5]||(o[5]=[e("i",{class:"bi bi-tablet"},null,-1),E(" Tablet ",-1)])],2),e("button",{class:ne(["btn",f.value==="mobile"?"btn-primary":"btn-outline-secondary"]),onClick:o[2]||(o[2]=v=>f.value="mobile")},[...o[6]||(o[6]=[e("i",{class:"bi bi-phone"},null,-1),E(" Mobile ",-1)])],2)])]),m.value?(c(),p("div",{key:1,class:ne(["preview-frame-wrap","viewport-"+f.value])},[e("iframe",{class:"preview-iframe",style:Z({width:y[f.value]}),srcdoc:u.value,sandbox:b(qe)(d.value)?"allow-scripts allow-same-origin allow-downloads":"allow-scripts allow-same-origin",referrerpolicy:"no-referrer"},null,12,Kc)],2)):(c(),p("div",Fc,[o[7]||(o[7]=e("i",{class:"bi bi-easel2 fs-1 d-block mb-2 opacity-50"},null,-1)),e("div",qc,i(b(s)("designer.noScreensYet")),1),e("div",Hc,i(b(s)("designer.addScreenHint")),1)]))]))}},Yc=xe(Jc,[["__scopeId","data-v-dd3bafc3"]]),Zc={class:"container-fluid py-3"},Xc={class:"d-flex justify-content-between align-items-center mb-3"},Qc={class:"d-flex align-items-center gap-2"},eu=["title"],tu={class:"mb-0"},au={key:0,class:"text-secondary"},su={key:1},ru={key:2,class:"text-secondary"},nu={key:0,class:"small text-secondary"},ou={key:0},iu={class:"ms-2"},lu={key:0,class:"opacity-75"},du={key:1,class:"small text-secondary"},cu={key:0,class:"d-flex align-items-center gap-2"},uu={key:0},pu={key:1},fu={class:"text-secondary"},mu={key:2,class:"text-secondary"},vu=["disabled","title"],bu={key:0,class:"alert alert-danger small"},hu={class:"nav nav-tabs mb-3"},gu={class:"nav-item"},yu={class:"nav-item"},wu={class:"nav-item"},ku={class:"nav-item"},xu={key:1},$u={key:0,class:"card"},_u={class:"card-body text-center py-5 text-secondary"},Cu={key:2},Su={key:0,class:"card"},Au={class:"card-body text-center py-5 text-secondary"},Pu={key:3},Tu={key:0,class:"card"},Eu={class:"card-body text-center py-5 text-secondary"},Nu={key:4},Ru={key:0,class:"card"},Lu={class:"card-body text-center py-5 text-secondary"},Iu={__name:"ProjectEditorView",setup(t){const s=Zt(),{t:a}=Ce(),r=_t(),d=Ct(),n=Ke(),{activeProject:u,loading:f,error:y,saving:m}=rt(n),l=["layout","screens","preview","export"];function o(){const M=r.query.tab;return typeof M=="string"&&l.includes(M)?M:"layout"}const v=W(o());ke(v,M=>{r.query.tab!==M&&d.replace({query:M==="layout"?{}:{...r.query,tab:M}})}),ke(()=>r.query.tab,()=>{const M=o();M!==v.value&&(v.value=M)});const g=W(null);ke(m,(M,S)=>{S===!0&&M===!1&&(g.value=new Date)});const h=q(()=>m.value?"저장 중…":g.value?a("designer.allAutoSaved"):a("designer.autoSavedHint"));async function k(){var S;const M=r.params.id;if(M)try{await n.loadById(M)}catch(C){((S=C.response)==null?void 0:S.status)===404&&(Ee("존재하지 않는 프로젝트입니다","목록으로 돌아갑니다."),d.replace({name:"screen-projects"}))}}$t(k),ke(()=>r.params.id,k),He(()=>n.clearActive());function P(){d.push({name:"screen-projects"})}async function w(){var S,C,N;if(!u.value){Jt("저장할 수 없습니다","프로젝트가 아직 로드되지 않았습니다.");return}const M=u.value;console.log("[ProjectEditor] saveNow → PUT /api/admin/screen-projects/"+M.id,{name:M.name,screensCount:(M.screens||[]).length});try{const I=await n.savePatch(M.id,{name:M.name,description:M.description,config:M.config,layout:M.layout,screens:M.screens,vars:M.vars});g.value=new Date,console.log("[ProjectEditor] saveNow ✓ updated id="+((I==null?void 0:I.id)??M.id)),Yt("저장되었습니다",`${M.name} · ID ${M.id} · ${s.time(g.value)}`)}catch(I){const H=(S=I.response)==null?void 0:S.status,R=((N=(C=I.response)==null?void 0:C.data)==null?void 0:N.message)||I.message;console.error("[ProjectEditor] saveNow ✗",H,R),Ee(`저장 실패 (HTTP ${H||"?"})`,R)}}return(M,S)=>(c(),p("div",Zc,[e("div",Xc,[e("div",Qc,[e("button",{class:"btn btn-sm btn-outline-secondary",onClick:P,title:b(a)("projectEditor.k12")},[...S[4]||(S[4]=[e("i",{class:"bi bi-arrow-left"},null,-1)])],8,eu),e("div",null,[e("h5",tu,[S[6]||(S[6]=e("i",{class:"bi bi-easel2 me-2"},null,-1)),b(f)&&!b(u)?(c(),p("span",au,[S[5]||(S[5]=e("span",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(a)("projectEditor.k1")),1)])):b(u)?(c(),p("span",su,i(b(u).name),1)):(c(),p("span",ru,i(b(a)("projectEditor.k2")),1))]),b(u)?(c(),p("div",nu,[b(u).description?(c(),p("span",ou,i(b(u).description)+" · ",1)):D("",!0),S[7]||(S[7]=E(" Project ID: ",-1)),e("code",null,i(b(u).id),1),e("span",iu,[e("i",{class:ne(["bi",b(m)?"bi-arrow-repeat":"bi-check-circle"])},null,2),E(" "+i(h.value)+" ",1),g.value?(c(),p("span",lu," ("+i(b(s).time(g.value))+") ",1)):D("",!0)])])):(c(),p("div",du,[S[8]||(S[8]=E(" Project ID: ",-1)),e("code",null,i(b(r).params.id),1)]))])]),b(u)?(c(),p("div",cu,[e("span",{class:ne(["small save-indicator",{saving:b(m),"just-saved":g.value&&!b(m)}])},[b(m)?(c(),p("span",uu,[S[9]||(S[9]=e("span",{class:"spinner-border spinner-border-sm me-1"},null,-1)),E(i(b(a)("projectEditor.k3")),1)])):g.value?(c(),p("span",pu,[S[10]||(S[10]=e("i",{class:"bi bi-check-circle-fill me-1 text-success"},null,-1)),E(" "+i(b(a)("projectEditor.k4"))+" ",1),e("span",fu,"("+i(b(s).time(g.value))+")",1)])):(c(),p("span",mu,[S[11]||(S[11]=e("i",{class:"bi bi-cloud me-1"},null,-1)),E(i(b(a)("projectEditor.k5")),1)]))],2),e("button",{class:"btn btn-sm btn-outline-primary",onClick:w,disabled:b(m),title:b(a)("projectEditor.k6")},[S[12]||(S[12]=e("i",{class:"bi bi-save me-1"},null,-1)),E(i(b(a)("projectEditor.k6")),1)],8,vu)])):D("",!0)]),b(y)?(c(),p("div",bu,[S[13]||(S[13]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),E(i(b(y)),1)])):D("",!0),e("ul",hu,[e("li",gu,[e("button",{class:ne(["nav-link",{active:v.value==="layout"}]),onClick:S[0]||(S[0]=C=>v.value="layout")},[S[14]||(S[14]=e("i",{class:"bi bi-layout-sidebar me-1"},null,-1)),E(i(b(a)("projectEditor.k7")),1)],2)]),e("li",yu,[e("button",{class:ne(["nav-link",{active:v.value==="screens"}]),onClick:S[1]||(S[1]=C=>v.value="screens")},[S[15]||(S[15]=e("i",{class:"bi bi-collection me-1"},null,-1)),E(i(b(a)("projectEditor.k8")),1)],2)]),e("li",wu,[e("button",{class:ne(["nav-link",{active:v.value==="preview"}]),onClick:S[2]||(S[2]=C=>v.value="preview")},[S[16]||(S[16]=e("i",{class:"bi bi-eye me-1"},null,-1)),E(i(b(a)("projectEditor.k9")),1)],2)]),e("li",ku,[e("button",{class:ne(["nav-link",{active:v.value==="export"}]),onClick:S[3]||(S[3]=C=>v.value="export")},[S[17]||(S[17]=e("i",{class:"bi bi-download me-1"},null,-1)),E(i(b(a)("projectEditor.k10")),1)],2)])]),v.value==="layout"?(c(),p("div",xu,[b(u)?(c(),p(O,{key:1},[Re(za,{project:b(u)},null,8,["project"]),Re(an)],64)):(c(),p("div",$u,[e("div",_u,[S[18]||(S[18]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(a)("projectEditor.k11")),1)])]))])):D("",!0),v.value==="screens"?(c(),p("div",Cu,[b(u)?(c(),Le(Wl,{key:1})):(c(),p("div",Su,[e("div",Au,[S[19]||(S[19]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(a)("projectEditor.k11")),1)])]))])):D("",!0),v.value==="preview"?(c(),p("div",Pu,[b(u)?(c(),Le(Yc,{key:1,project:b(u)},null,8,["project"])):(c(),p("div",Tu,[e("div",Eu,[S[20]||(S[20]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(a)("projectEditor.k11")),1)])]))])):D("",!0),v.value==="export"?(c(),p("div",Nu,[b(u)?(c(),Le($c,{key:1,project:b(u)},null,8,["project"])):(c(),p("div",Ru,[e("div",Lu,[S[21]||(S[21]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),E(i(b(a)("projectEditor.k11")),1)])]))])):D("",!0)]))}},Ku=xe(Iu,[["__scopeId","data-v-c81d52bc"]]);export{Ku as default};
