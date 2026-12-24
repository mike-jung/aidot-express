import{n as Ne,a as Ht,b as Kt}from"./useNotify-CH6C0YAX.js";import{u as Gt}from"./useFormat-f8tKM8R9.js";import{j as z,G as _e,d as l,e as c,g as e,i as P,t as o,c as d,F as M,r as Q,a6 as X,h as ee,v as ae,p as fe,B as q,O as Ye,I as ie,a2 as ce,f as I,l as Ie,z as $t,V as ot,s as Qe,y as je,n as Ve,w as Ke,R as Jt,k as Ue,o as _t,L as vt,Z as Zt,N as Yt,K as Ct,a as St,aD as Xt,q as Qt,aa as ea,ao as Se,_ as ta}from"./index-B1ACPi2G.js";import{u as Ge}from"./screenProjects-BOI30tbo.js";import{r as Je,i as aa,c as bt,t as sa,W as ra}from"./WholeAppPreview-B-GYkHS2.js";import{_ as Ce}from"./_plugin-vue_export-helper-DlAUqK2U.js";import{b as Ze,d as na}from"./useConfirm-Cv4usNts.js";import{c as At,a as Fe,b as oa,d as Be,e as st,n as et,v as ia,i as la,f as Xe,r as da,g as ca,w as it,h as ua,j as gt,p as ge,k as pa,l as ma,m as te,o as fa,q as Tt,s as va,t as ba,u as ga,x as ha,y as lt,z as Pt,A as Et,B as ya,C as ka,D as rt,E as Rt,F as wa,G as xa}from"./previewRuntimes-Bs3oJfKR.js";import{v as ze,a as Nt,d as $a}from"./deriveAutoVars-D18Xv2Pc.js";import{C as _a}from"./ClientOptions-FHnB7Z_H.js";import{e as dt,t as Lt,a as jt,b as Vt,g as It,i as Ca,n as Sa,c as Aa,d as Ta,r as Pa}from"./ClientOptions-DqrKYFkK.js";import{g as Mt,a as Ea}from"./commonGen-Ch92HCJE.js";import{_ as ht}from"./CodeEditor-udL2TeTa.js";import"./toasts-zSHvi5_Z.js";import"./pageRows-CJnBtpE5.js";const Ae={msgSaved:["저장했습니다.","Saved."],msgProjectTheme:["프로젝트 테마","Project theme"],msgBlue:["블루","Blue"],msgViolet:["바이올렛","Violet"],msgNight:["야간","Night"],msgRadius:["모서리","Radius"],msgIncreaseTextContrast:["글자와 배경의 명암 차이를 늘려 보세요.","Increase text contrast."],msgApplyTheme:["테마 적용","Apply theme"],msgRestoreDefaults:["기본값 복원","Restore defaults"],msgAdd:["등록","Add"]},Ra={class:"theme-grid"},Na={class:"tools"},La={class:"bar"},ja=["onClick"],Va={class:"bar"},Ia=["onUpdate:modelValue"],Ma={class:"bar"},Da={role:"status"},Ua=["disabled"],Oa=["disabled"],Fa={__name:"DesignerTheme",props:{project:Object},setup(a){const s=a,t=Ge(),r=z(Je()),m=z(""),n=(i,g)=>fe.value==="ko"?i:g,p=[["#164ba8","#f3f6fb","#ffffff","#142848"],["#6237a9","#f6f2fb","#ffffff","#301f4b"],["#76bffa","#0e192c","#182946","#f4f7fc"]],v=["brand","background","surface","text"],k=q(()=>fe.value==="ko"?["강조","화면","카드","글자"]:["Accent","Page","Panel","Text"]);_e(()=>{var i;return[s.project.id,(i=s.project.config)==null?void 0:i.theme]},()=>{var i;r.value=Je((i=s.project.config)==null?void 0:i.theme)},{immediate:!0});const f=q(()=>Math.min(bt(r.value.text,r.value.background),bt(r.value.text,r.value.surface)));async function u(i=!1){var g;try{await t.savePatch(s.project.id,{config:{...s.project.config,theme:i?{brand:null,background:null,surface:null,text:null,radius:null}:{...(g=s.project.config)==null?void 0:g.theme,...Je(r.value)}}}),i&&(r.value=Je()),m.value=n(...Ae.msgSaved)}catch(b){m.value=b.message}}return(i,g)=>(l(),c("details",{class:"theme",onInput:g[3]||(g[3]=b=>m.value="")},[e("summary",null,[P(o(n(...d(Ae).msgProjectTheme)),1),(l(),c(M,null,Q(v,b=>e("i",{key:b,style:X({background:r.value[b]})},null,4)),64))]),e("div",Ra,[e("div",Na,[e("div",La,[(l(),c(M,null,Q(p,(b,h)=>e("button",{key:h,class:"btn btn-outline-secondary btn-sm",type:"button",onClick:w=>{v.forEach((T,y)=>r.value[T]=b[y]),m.value=""}},o([n(...d(Ae).msgBlue),n(...d(Ae).msgViolet),n(...d(Ae).msgNight)][h]),9,ja)),64))]),e("div",Va,[(l(),c(M,null,Q(v,(b,h)=>e("label",{key:b},[P(o(k.value[h])+" ",1),ee(e("input",{type:"color","onUpdate:modelValue":w=>r.value[b]=w},null,8,Ia),[[ae,r.value[b]]])])),64)),e("label",null,[P(o(n(...d(Ae).msgRadius))+" ",1),ee(e("input",{type:"range",min:"0",max:"32","onUpdate:modelValue":g[0]||(g[0]=b=>r.value.radius=b)},null,512),[[ae,r.value.radius,void 0,{number:!0}]]),P(" "+o(r.value.radius)+"px",1)])]),e("div",Ma,[e("span",Da,o(f.value<4.5?n(...d(Ae).msgIncreaseTextContrast):m.value),1),e("button",{type:"button",class:"btn btn-primary btn-sm",disabled:d(t).saving,onClick:g[1]||(g[1]=b=>u())},o(n(...d(Ae).msgApplyTheme)),9,Ua),e("button",{type:"button",class:"btn btn-light btn-sm",disabled:d(t).saving,onClick:g[2]||(g[2]=b=>u(!0))},o(n(...d(Ae).msgRestoreDefaults)),9,Oa)])]),e("div",{class:"sample",style:X({background:r.value.background,color:r.value.text})},[e("div",{style:X({background:r.value.surface,borderRadius:r.value.radius+"px"})},[e("strong",null,o(a.project.name),1),e("span",{style:X({background:r.value.brand,color:d(aa)(r.value.brand)>.179?"black":"white",borderRadius:r.value.radius+"px"})},o(n(...d(Ae).msgAdd)),5)],4)],4)])],32))}},Ba=Ce(Fa,[["__scopeId","data-v-a6db97b4"]]),za={class:"row g-3"},Wa=["onClick","onKeyup"],qa={class:"schematic"},Ha={viewBox:"0 0 120 70",xmlns:"http://www.w3.org/2000/svg",preserveAspectRatio:"xMidYMid meet"},Ka=["fill"],Ga=["fill"],Ja=["fill"],Za=["fill"],Ya={class:"pick-body"},Xa={class:"d-flex align-items-center mb-1"},Qa={class:"fw-semibold"},es={key:0,class:"badge bg-primary ms-auto"},ts={key:1,class:"badge bg-light text-secondary ms-auto small"},as={class:"small text-secondary mb-0"},ss={__name:"LayoutPicker",props:{modelValue:{type:String,default:"sidebar-left"}},emits:["update:modelValue"],setup(a,{expose:s,emit:t}){const r=a,m=t,{t:n}=Ie(),p=[{kind:"sidebar-left",labelKey:"lay_sidebarLeft",descKey:"lay_sidebarLeftD",category:"admin"},{kind:"sidebar-dark",labelKey:"lay_sidebarDark",descKey:"lay_sidebarDarkD",category:"admin"},{kind:"top-nav",labelKey:"lay_topNav",descKey:"lay_topNavD",category:"web"},{kind:"sidebar-right",labelKey:"lay_sidebarRight",descKey:"lay_sidebarRightD",category:"admin"},{kind:"sidebar-both",labelKey:"lay_sidebarBoth",descKey:"lay_sidebarBothD",category:"admin"},{kind:"top-and-side",labelKey:"lay_topAndSide",descKey:"lay_topAndSideD",category:"admin"},{kind:"hero-landing",labelKey:"lay_heroLanding",descKey:"lay_heroLandingD",category:"web"},{kind:"split-panel",labelKey:"lay_splitPanel",descKey:"lay_splitPanelD",category:"app"},{kind:"card-grid",labelKey:"lay_cardGrid",descKey:"lay_cardGridD",category:"app"}];function v(f){f!==r.modelValue&&m("update:modelValue",f)}const k=q(()=>p.find(f=>f.kind===r.modelValue)||p[0]);return s({currentPreset:k,presets:p}),(f,u)=>(l(),c("div",za,[(l(),c(M,null,Q(p,i=>e("div",{key:i.kind,class:"col-md-4 col-sm-6"},[e("div",{class:ie(["pick-card h-100",{selected:a.modelValue===i.kind}]),onClick:g=>v(i.kind),tabindex:"0",role:"button",onKeyup:Ye(g=>v(i.kind),["enter"])},[e("div",qa,[(l(),c("svg",Ha,[u[8]||(u[8]=e("rect",{width:"120",height:"70",fill:"#f8fafc",rx:"3"},null,-1)),i.kind==="sidebar-left"||i.kind==="sidebar-dark"?(l(),c(M,{key:0},[e("rect",{x:"0",y:"0",width:"30",height:"70",fill:i.kind==="sidebar-dark"?"#1e2a3a":"#e2e8f0",rx:"3"},null,8,Ka),e("rect",{x:"5",y:"8",width:"20",height:"3",rx:"1",fill:i.kind==="sidebar-dark"?"#64748b":"#94a3b8"},null,8,Ga),e("rect",{x:"5",y:"14",width:"20",height:"3",rx:"1",fill:i.kind==="sidebar-dark"?"#64748b":"#94a3b8"},null,8,Ja),e("rect",{x:"5",y:"20",width:"20",height:"3",rx:"1",fill:i.kind==="sidebar-dark"?"#64748b":"#94a3b8"},null,8,Za),u[0]||(u[0]=ce('<rect x="30" y="0" width="90" height="10" fill="#ffffff" data-v-b3652270></rect><line x1="30" y1="10" x2="120" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="36" y="3" width="30" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="36" y="16" width="78" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="36" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="77" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',6))],64)):i.kind==="top-nav"?(l(),c(M,{key:1},[u[1]||(u[1]=ce('<rect x="0" y="0" width="120" height="12" fill="#ffffff" data-v-b3652270></rect><line x1="0" y1="12" x2="120" y2="12" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="4" width="24" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="50" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="66" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="82" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="98" y="5" width="12" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="6" y="18" width="108" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="42" width="52" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="62" y="42" width="52" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',10))],64)):i.kind==="sidebar-right"?(l(),c(M,{key:2},[u[2]||(u[2]=ce('<rect x="0" y="0" width="90" height="10" fill="#ffffff" data-v-b3652270></rect><line x1="0" y1="10" x2="90" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="3" width="30" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="90" y="0" width="30" height="70" fill="#e2e8f0" rx="3" data-v-b3652270></rect><rect x="95" y="8" width="20" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="95" y="14" width="20" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="95" y="20" width="20" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="6" y="16" width="78" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="47" y="40" width="37" height="25" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',10))],64)):i.kind==="sidebar-both"?(l(),c(M,{key:3},[u[3]||(u[3]=ce('<rect x="0" y="0" width="24" height="70" fill="#1e2a3a" rx="3" data-v-b3652270></rect><rect x="4" y="8" width="16" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="14" width="16" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="20" width="16" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="96" y="0" width="24" height="70" fill="#f1f5f9" rx="3" data-v-b3652270></rect><rect x="100" y="8" width="16" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="100" y="14" width="16" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="24" y="0" width="72" height="10" fill="#ffffff" data-v-b3652270></rect><line x1="24" y1="10" x2="96" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="28" y="3" width="22" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="28" y="16" width="64" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="28" y="42" width="64" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',12))],64)):i.kind==="top-and-side"?(l(),c(M,{key:4},[u[4]||(u[4]=ce('<rect x="0" y="0" width="120" height="10" fill="#1e2a3a" data-v-b3652270></rect><rect x="6" y="3" width="22" height="4" rx="1" fill="#fff" data-v-b3652270></rect><rect x="50" y="4" width="10" height="2" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="64" y="4" width="10" height="2" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="78" y="4" width="10" height="2" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="0" y="10" width="28" height="60" fill="#e2e8f0" data-v-b3652270></rect><rect x="4" y="16" width="20" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="22" width="20" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="4" y="28" width="20" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="32" y="14" width="84" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="32" y="38" width="84" height="28" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',11))],64)):i.kind==="hero-landing"?(l(),c(M,{key:5},[u[5]||(u[5]=ce('<rect x="0" y="0" width="120" height="10" fill="#ffffff" data-v-b3652270></rect><rect x="6" y="3" width="18" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="80" y="5" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="92" y="5" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="104" y="4" width="12" height="4" rx="1" fill="#0d6efd" data-v-b3652270></rect><rect x="0" y="10" width="120" height="32" fill="#f1f5f9" data-v-b3652270></rect><rect x="20" y="18" width="80" height="5" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="30" y="26" width="60" height="3" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="42" y="33" width="18" height="5" rx="2" fill="#0d6efd" data-v-b3652270></rect><rect x="62" y="33" width="18" height="5" rx="2" fill="#fff" stroke="#0d6efd" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="46" width="34" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="43" y="46" width="34" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="80" y="46" width="34" height="20" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect>',13))],64)):i.kind==="split-panel"?(l(),c(M,{key:6},[u[6]||(u[6]=ce('<rect x="0" y="0" width="120" height="10" fill="#ffffff" data-v-b3652270></rect><rect x="6" y="3" width="24" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><line x1="0" y1="10" x2="120" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="16" width="52" height="50" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="10" y="20" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="10" y="26" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="10" y="32" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="10" y="38" width="44" height="3" rx="1" fill="#94a3b8" data-v-b3652270></rect><rect x="62" y="16" width="52" height="50" rx="2" fill="#eff6ff" stroke="#bfdbfe" stroke-width="0.5" data-v-b3652270></rect><rect x="66" y="22" width="30" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><rect x="66" y="30" width="44" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="66" y="35" width="44" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="66" y="40" width="44" height="2" rx="1" fill="#64748b" data-v-b3652270></rect>',13))],64)):i.kind==="card-grid"?(l(),c(M,{key:7},[u[7]||(u[7]=ce('<rect x="0" y="0" width="120" height="10" fill="#ffffff" data-v-b3652270></rect><rect x="6" y="3" width="24" height="4" rx="1" fill="#0f172a" data-v-b3652270></rect><line x1="0" y1="10" x2="120" y2="10" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></line><rect x="6" y="16" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="43" y="16" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="80" y="16" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="6" y="42" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="43" y="42" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="80" y="42" width="34" height="22" rx="2" fill="#ffffff" stroke="#e5e7eb" stroke-width="0.5" data-v-b3652270></rect><rect x="10" y="20" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="47" y="20" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="84" y="20" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="10" y="46" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="47" y="46" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect><rect x="84" y="46" width="10" height="2" rx="1" fill="#64748b" data-v-b3652270></rect>',15))],64)):I("",!0)]))]),e("div",Ya,[e("div",Xa,[e("span",Qa,o(d(n)("designer."+i.labelKey)),1),a.modelValue===i.kind?(l(),c("span",es,[...u[9]||(u[9]=[e("i",{class:"bi bi-check-lg"},null,-1)])])):(l(),c("span",ts,o(i.category),1))]),e("p",as,o(d(n)("designer."+i.descKey)),1)])],42,Wa)])),64))]))}},rs=Ce(ss,[["__scopeId","data-v-b3652270"]]),ns={class:"accordion",id:"layoutCustomizerAccordion"},os={class:"accordion-item"},is={class:"accordion-header"},ls={class:"accordion-button",type:"button","data-bs-toggle":"collapse","data-bs-target":"#cAccTitle","aria-expanded":"true"},ds={id:"cAccTitle",class:"accordion-collapse collapse show"},cs={class:"accordion-body"},us={class:"row g-3"},ps={class:"col-md-6"},ms={class:"form-label small"},fs=["placeholder"],vs={class:"col-md-6"},bs={class:"form-label small"},gs={class:"text-secondary"},hs={class:"col-md-4"},ys={class:"form-label small"},ks={class:"input-group input-group-sm"},ws={class:"col-md-4"},xs={class:"form-label small"},$s={class:"input-group input-group-sm"},_s={class:"col-md-4"},Cs={class:"form-label small"},Ss={key:0,class:"accordion-item"},As={class:"accordion-header"},Ts={class:"accordion-button collapsed",type:"button","data-bs-toggle":"collapse","data-bs-target":"#cAccSidebar"},Ps={id:"cAccSidebar",class:"accordion-collapse collapse"},Es={class:"accordion-body"},Rs={key:0,class:"row g-3 mb-3"},Ns={class:"col-md-3"},Ls={class:"form-label small"},js={class:"input-group input-group-sm"},Vs={class:"col-md-3"},Is={class:"form-label small"},Ms={class:"input-group input-group-sm"},Ds={class:"col-md-3"},Us={class:"form-label small"},Os={class:"input-group input-group-sm"},Fs={class:"col-md-3"},Bs={class:"form-label small"},zs={key:1,class:"text-secondary small mb-3"},Ws={class:"d-flex justify-content-between align-items-center mb-2"},qs={class:"form-label small mb-0"},Hs={key:2,class:"text-secondary small py-2"},Ks={key:3,class:"menu-item-list"},Gs=["onUpdate:modelValue"],Js=["value"],Zs=["onUpdate:modelValue","placeholder"],Ys=["onUpdate:modelValue"],Xs={class:"btn-group"},Qs=["onClick","disabled","title"],er=["onClick","disabled","title"],tr=["onClick","title"],ar={class:"accordion-item"},sr={class:"accordion-header"},rr={class:"accordion-button collapsed",type:"button","data-bs-toggle":"collapse","data-bs-target":"#cAccMain"},nr={id:"cAccMain",class:"accordion-collapse collapse"},or={class:"accordion-body"},ir={class:"row g-3"},lr={class:"col-md-6"},dr={class:"form-label small"},cr={class:"input-group input-group-sm"},ur={class:"col-md-6"},pr={class:"form-label small"},mr={__name:"LayoutCustomizer",props:{layout:{type:Object,required:!0}},emits:["update:layout"],setup(a,{emit:s}){const{t}=Ie(),r=a,m=s,n=q({get:()=>r.layout,set:T=>m("update:layout",T)}),p=new Set(["sidebar-left","sidebar-dark","sidebar-right","sidebar-both","top-nav","top-and-side"]),v=new Set(["sidebar-left","sidebar-dark","sidebar-right","sidebar-both"]),k=q(()=>{var T;return p.has((T=r.layout)==null?void 0:T.kind)}),f=q(()=>{var T;return v.has((T=r.layout)==null?void 0:T.kind)}),u=q(()=>{var y;const T=(y=r.layout)==null?void 0:y.kind;return t(T==="top-nav"||T==="top-and-side"?"designer.topNavMenu":"designer.sidebarMenu")}),i=q(()=>{var y;const T=(y=r.layout)==null?void 0:y.kind;return T==="top-nav"||T==="top-and-side"?"bi-menu-button-wide":"bi-layout-sidebar"}),g=["bi-house-door","bi-list","bi-grid","bi-person","bi-gear","bi-file-text","bi-bar-chart","bi-cart","bi-bell","bi-envelope","bi-calendar","bi-folder","bi-images","bi-book"];function b(){n.value.sidebar||(n.value.sidebar={items:[]}),Array.isArray(n.value.sidebar.items)||(n.value.sidebar.items=[]),n.value.sidebar.items.push({icon:"bi-house-door",label:t("layoutCustomizer.k21"),path:"/"})}function h(T){n.value.sidebar.items.splice(T,1)}function w(T,y){const V=n.value.sidebar.items,C=T+y;if(C<0||C>=V.length)return;const[S]=V.splice(T,1);V.splice(C,0,S)}return(T,y)=>{var V,C;return l(),c("div",ns,[e("div",os,[e("h2",is,[e("button",ls,[y[17]||(y[17]=e("i",{class:"bi bi-window me-2"},null,-1)),P(o(d(t)("layoutCustomizer.k1")),1)])]),e("div",ds,[e("div",cs,[e("div",us,[e("div",ps,[e("label",ms,o(d(t)("layoutCustomizer.k2")),1),ee(e("input",{class:"form-control form-control-sm","onUpdate:modelValue":y[0]||(y[0]=S=>n.value.title.text=S),placeholder:d(t)("layoutCustomizer.k16")},null,8,fs),[[ae,n.value.title.text]])]),e("div",vs,[e("label",bs,[P(o(d(t)("layoutCustomizer.k3"))+" ",1),e("span",gs,o(d(t)("layoutCustomizer.k4")),1)]),ee(e("input",{class:"form-control form-control-sm","onUpdate:modelValue":y[1]||(y[1]=S=>n.value.title.logoUrl=S),placeholder:"https://..."},null,512),[[ae,n.value.title.logoUrl]])]),e("div",hs,[e("label",ys,o(d(t)("layoutCustomizer.k5")),1),e("div",ks,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":y[2]||(y[2]=S=>n.value.title.bgColor=S)},null,512),[[ae,n.value.title.bgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":y[3]||(y[3]=S=>n.value.title.bgColor=S)},null,512),[[ae,n.value.title.bgColor]])])]),e("div",ws,[e("label",xs,o(d(t)("layoutCustomizer.k6")),1),e("div",$s,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":y[4]||(y[4]=S=>n.value.title.fgColor=S)},null,512),[[ae,n.value.title.fgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":y[5]||(y[5]=S=>n.value.title.fgColor=S)},null,512),[[ae,n.value.title.fgColor]])])]),e("div",_s,[e("label",Cs,o(d(t)("layoutCustomizer.k7")),1),ee(e("input",{type:"number",class:"form-control form-control-sm",min:"40",max:"120","onUpdate:modelValue":y[6]||(y[6]=S=>n.value.title.height=S)},null,512),[[ae,n.value.title.height,void 0,{number:!0}]])])])])])]),k.value?(l(),c("div",Ss,[e("h2",As,[e("button",Ts,[e("i",{class:ie(["bi me-2",i.value])},null,2),P(o(u.value),1)])]),e("div",Ps,[e("div",Es,[f.value?(l(),c("div",Rs,[e("div",Ns,[e("label",Ls,o(d(t)("layoutCustomizer.k5")),1),e("div",js,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":y[7]||(y[7]=S=>n.value.sidebar.bgColor=S)},null,512),[[ae,n.value.sidebar.bgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":y[8]||(y[8]=S=>n.value.sidebar.bgColor=S)},null,512),[[ae,n.value.sidebar.bgColor]])])]),e("div",Vs,[e("label",Is,o(d(t)("layoutCustomizer.k6")),1),e("div",Ms,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":y[9]||(y[9]=S=>n.value.sidebar.fgColor=S)},null,512),[[ae,n.value.sidebar.fgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":y[10]||(y[10]=S=>n.value.sidebar.fgColor=S)},null,512),[[ae,n.value.sidebar.fgColor]])])]),e("div",Ds,[e("label",Us,o(d(t)("layoutCustomizer.k8")),1),e("div",Os,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":y[11]||(y[11]=S=>n.value.sidebar.activeBg=S)},null,512),[[ae,n.value.sidebar.activeBg]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":y[12]||(y[12]=S=>n.value.sidebar.activeBg=S)},null,512),[[ae,n.value.sidebar.activeBg]])])]),e("div",Fs,[e("label",Bs,o(d(t)("layoutCustomizer.k9")),1),ee(e("input",{type:"number",class:"form-control form-control-sm",min:"160",max:"320","onUpdate:modelValue":y[13]||(y[13]=S=>n.value.sidebar.width=S)},null,512),[[ae,n.value.sidebar.width,void 0,{number:!0}]])])])):(l(),c("div",zs,[y[18]||(y[18]=e("i",{class:"bi bi-info-circle me-1"},null,-1)),P(" "+o(d(t)("layoutCustomizer.k10")),1)])),e("div",Ws,[e("label",qs,o(d(t)("layoutCustomizer.k11")),1),e("button",{class:"btn btn-sm btn-outline-primary",onClick:b},[y[19]||(y[19]=e("i",{class:"bi bi-plus-lg me-1"},null,-1)),P(o(d(t)("layoutCustomizer.k12")),1)])]),(C=(V=n.value.sidebar)==null?void 0:V.items)!=null&&C.length?(l(),c("div",Ks,[(l(!0),c(M,null,Q(n.value.sidebar.items,(S,O)=>(l(),c("div",{key:O,class:"menu-item-row"},[ee(e("select",{"onUpdate:modelValue":U=>S.icon=U,class:"form-select form-select-sm icon-select"},[(l(),c(M,null,Q(g,U=>e("option",{key:U,value:U},o(U),9,Js)),64))],8,Gs),[[$t,S.icon]]),ee(e("input",{"onUpdate:modelValue":U=>S.label=U,class:"form-control form-control-sm",placeholder:d(t)("layoutCustomizer.k17")},null,8,Zs),[[ae,S.label]]),ee(e("input",{"onUpdate:modelValue":U=>S.path=U,class:"form-control form-control-sm",placeholder:"/path"},null,8,Ys),[[ae,S.path]]),e("div",Xs,[e("button",{class:"btn btn-sm btn-outline-secondary",onClick:U=>w(O,-1),disabled:O===0,title:d(t)("layoutCustomizer.k18")},[...y[20]||(y[20]=[e("i",{class:"bi bi-arrow-up"},null,-1)])],8,Qs),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:U=>w(O,1),disabled:O===n.value.sidebar.items.length-1,title:d(t)("layoutCustomizer.k19")},[...y[21]||(y[21]=[e("i",{class:"bi bi-arrow-down"},null,-1)])],8,er),e("button",{class:"btn btn-sm btn-outline-danger",onClick:U=>h(O),title:d(t)("layoutCustomizer.k20")},[...y[22]||(y[22]=[e("i",{class:"bi bi-x-lg"},null,-1)])],8,tr)])]))),128))])):(l(),c("div",Hs,o(d(t)("layoutCustomizer.k13")),1))])])])):I("",!0),e("div",ar,[e("h2",sr,[e("button",rr,[y[23]||(y[23]=e("i",{class:"bi bi-columns me-2"},null,-1)),P(o(d(t)("layoutCustomizer.k14")),1)])]),e("div",nr,[e("div",or,[e("div",ir,[e("div",lr,[e("label",dr,o(d(t)("layoutCustomizer.k5")),1),e("div",cr,[ee(e("input",{type:"color",class:"form-control form-control-color",style:{"max-width":"50px"},"onUpdate:modelValue":y[14]||(y[14]=S=>n.value.mainArea.bgColor=S)},null,512),[[ae,n.value.mainArea.bgColor]]),ee(e("input",{type:"text",class:"form-control","onUpdate:modelValue":y[15]||(y[15]=S=>n.value.mainArea.bgColor=S)},null,512),[[ae,n.value.mainArea.bgColor]])])]),e("div",ur,[e("label",pr,o(d(t)("layoutCustomizer.k15")),1),ee(e("input",{type:"number",class:"form-control form-control-sm",min:"0",max:"64","onUpdate:modelValue":y[16]||(y[16]=S=>n.value.mainArea.padding=S)},null,512),[[ae,n.value.mainArea.padding,void 0,{number:!0}]])])])])])])])}}},fr=Ce(mr,[["__scopeId","data-v-0fdebd42"]]),vr=["src"],br={class:"mini-title-text"},gr={class:"mini-menu-label"},hr={key:0,class:"mini-menu-empty"},yr=["src"],kr={class:"mini-title-text"},wr={class:"mini-topnav"},xr=["src"],$r={class:"mini-title-text"},_r={class:"mini-menu-label"},Cr={key:0,class:"mini-menu-empty"},Sr={class:"mini-menu-label"},Ar={key:0,class:"mini-menu-empty"},Tr={class:"mini-center"},Pr={class:"mini-title-text"},Er={class:"mini-title-text"},Rr={class:"mini-topnav"},Nr={class:"mini-menu-label"},Lr={key:0,class:"mini-menu-empty"},jr={class:"mini-title-text"},Vr={class:"mini-topnav"},Ir={class:"mini-title-text"},Mr={class:"mini-split-list"},Dr={class:"mini-title-text"},yt=400,Re=240,Ur={__name:"LayoutPreview",props:{layout:{type:Object,required:!0}},setup(a){const s=a,t=q(()=>{var h;return((h=s.layout)==null?void 0:h.kind)||"sidebar-left"}),r=q(()=>{var h;return((h=s.layout)==null?void 0:h.title)||{}}),m=q(()=>{var h;return((h=s.layout)==null?void 0:h.sidebar)||{}}),n=q(()=>{var h;return((h=s.layout)==null?void 0:h.mainArea)||{}}),p=q(()=>m.value.items||[]),v=q(()=>Re/600),k=q(()=>yt/1e3),f=q(()=>Math.max(18,(r.value.height||60)*v.value)),u=q(()=>Math.max(40,(m.value.width||220)*k.value)),i=q(()=>Math.max(4,(n.value.padding||16)*k.value)),g=q(()=>{const h=t.value;return h==="sidebar-right"?"sidebar-right":h==="sidebar-both"?"sidebar-both":h==="top-and-side"?"top-and-side":h==="hero-landing"?"hero-landing":h==="split-panel"?"split-panel":h==="card-grid"?"card-grid":h==="top-nav"?"top-nav":"sidebar-left"});function b(h,w){return(h||[]).slice(0,w)}return(h,w)=>(l(),c("div",{class:"mini-wrapper",style:X({width:yt+"px",height:Re+"px"})},[g.value==="sidebar-left"?(l(),c(M,{key:0},[e("div",{class:"mini-title",style:X({height:f.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[r.value.logoUrl?(l(),c("img",{key:0,src:r.value.logoUrl,class:"mini-logo",alt:"logo"},null,8,vr)):I("",!0),e("span",br,o(r.value.text||"My App"),1)],4),e("div",{class:"mini-body",style:X({height:Re-f.value+"px"})},[e("div",{class:"mini-sidebar",style:X({width:u.value+"px",backgroundColor:m.value.bgColor||(t.value==="sidebar-dark"?"#1e2a3a":"#e2e8f0"),color:m.value.fgColor||(t.value==="sidebar-dark"?"#cfd6de":"#334155")})},[(l(!0),c(M,null,Q(b(p.value,8),(T,y)=>(l(),c("div",{key:y,class:ie(["mini-menu-item",{active:y===0}]),style:X({backgroundColor:y===0?m.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ie([T.icon,"mini-menu-icon"])},null,2),e("span",gr,o(T.label),1)],6))),128)),p.value.length?I("",!0):(l(),c("div",hr,"(메뉴 없음)"))],4),e("div",{class:"mini-main",style:X({backgroundColor:n.value.bgColor||"#f5f7fa",padding:i.value+"px"})},[...w[0]||(w[0]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)],4)],64)):g.value==="top-nav"?(l(),c(M,{key:1},[e("div",{class:"mini-title mini-title--nav",style:X({height:f.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[r.value.logoUrl?(l(),c("img",{key:0,src:r.value.logoUrl,class:"mini-logo",alt:"logo"},null,8,yr)):I("",!0),e("span",kr,o(r.value.text||"My App"),1),e("div",wr,[(l(!0),c(M,null,Q(b(p.value,5),(T,y)=>(l(),c("span",{key:y,class:"mini-topnav-item"},o(T.label),1))),128))])],4),e("div",{class:"mini-main mini-main--full",style:X({height:Re-f.value+"px",backgroundColor:n.value.bgColor||"#f5f7fa",padding:i.value+"px"})},[...w[1]||(w[1]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)],64)):g.value==="sidebar-right"?(l(),c(M,{key:2},[e("div",{class:"mini-title",style:X({height:f.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[r.value.logoUrl?(l(),c("img",{key:0,src:r.value.logoUrl,class:"mini-logo",alt:"logo"},null,8,xr)):I("",!0),e("span",$r,o(r.value.text||"My App"),1)],4),e("div",{class:"mini-body",style:X({height:Re-f.value+"px"})},[e("div",{class:"mini-main",style:X({backgroundColor:n.value.bgColor||"#f5f7fa",padding:i.value+"px"})},[...w[2]||(w[2]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4),e("div",{class:"mini-sidebar",style:X({width:u.value+"px",backgroundColor:m.value.bgColor||"#e2e8f0",color:m.value.fgColor||"#334155"})},[(l(!0),c(M,null,Q(b(p.value,8),(T,y)=>(l(),c("div",{key:y,class:ie(["mini-menu-item",{active:y===0}]),style:X({backgroundColor:y===0?m.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ie([T.icon,"mini-menu-icon"])},null,2),e("span",_r,o(T.label),1)],6))),128)),p.value.length?I("",!0):(l(),c("div",Cr,"(메뉴 없음)"))],4)],4)],64)):g.value==="sidebar-both"?(l(),c("div",{key:3,class:"mini-body",style:X({height:Re+"px"})},[e("div",{class:"mini-sidebar",style:X({width:u.value+"px",backgroundColor:m.value.bgColor||"#1e2a3a",color:m.value.fgColor||"#cfd6de"})},[(l(!0),c(M,null,Q(b(p.value,8),(T,y)=>(l(),c("div",{key:y,class:ie(["mini-menu-item",{active:y===0}]),style:X({backgroundColor:y===0?m.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ie([T.icon,"mini-menu-icon"])},null,2),e("span",Sr,o(T.label),1)],6))),128)),p.value.length?I("",!0):(l(),c("div",Ar,"(메뉴 없음)"))],4),e("div",Tr,[e("div",{class:"mini-title",style:X({height:f.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Pr,o(r.value.text||"My App"),1)],4),e("div",{class:"mini-main",style:X({backgroundColor:n.value.bgColor||"#f5f7fa",padding:i.value+"px"})},[...w[3]||(w[3]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)]),e("div",{class:"mini-sidebar mini-sidebar--aux",style:X({width:Math.min(u.value,70)+"px",backgroundColor:"#f1f5f9",color:"#64748b"})},[...w[4]||(w[4]=[ce('<div class="mini-menu-item aux-dim" data-v-582ff2b9><div class="mini-menu-placeholder" data-v-582ff2b9></div></div><div class="mini-menu-item aux-dim" data-v-582ff2b9><div class="mini-menu-placeholder" data-v-582ff2b9></div></div><div class="mini-menu-item aux-dim" data-v-582ff2b9><div class="mini-menu-placeholder short" data-v-582ff2b9></div></div>',3)])],4)],4)):g.value==="top-and-side"?(l(),c(M,{key:4},[e("div",{class:"mini-title mini-title--nav",style:X({height:f.value+"px",backgroundColor:r.value.bgColor||"#1e2a3a",color:r.value.fgColor||"#ffffff"})},[e("span",Er,o(r.value.text||"My App"),1),e("div",Rr,[(l(!0),c(M,null,Q(b(p.value,3),(T,y)=>(l(),c("span",{key:y,class:"mini-topnav-item"},o(T.label),1))),128))])],4),e("div",{class:"mini-body",style:X({height:Re-f.value+"px"})},[e("div",{class:"mini-sidebar",style:X({width:u.value+"px",backgroundColor:m.value.bgColor||"#e2e8f0",color:m.value.fgColor||"#334155"})},[(l(!0),c(M,null,Q(b(p.value.slice(3),6),(T,y)=>(l(),c("div",{key:y,class:ie(["mini-menu-item mini-menu-item--sub",{active:y===0}]),style:X({backgroundColor:y===0?m.value.activeBg||"#0d6efd":"transparent"})},[e("i",{class:ie([T.icon,"mini-menu-icon"])},null,2),e("span",Nr,o(T.label),1)],6))),128)),p.value.length<=3?(l(),c("div",Lr,"(서브 메뉴)")):I("",!0)],4),e("div",{class:"mini-main",style:X({backgroundColor:n.value.bgColor||"#f5f7fa",padding:i.value+"px"})},[...w[5]||(w[5]=[e("div",{class:"mini-card"},null,-1),e("div",{class:"mini-card-row"},[e("div",{class:"mini-card half"}),e("div",{class:"mini-card half"})],-1)])],4)],4)],64)):g.value==="hero-landing"?(l(),c(M,{key:5},[e("div",{class:"mini-title mini-title--nav mini-title--compact",style:X({backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",jr,o(r.value.text||"Landing"),1),e("div",Vr,[(l(!0),c(M,null,Q(b(p.value,4),(T,y)=>(l(),c("span",{key:y,class:"mini-topnav-item"},o(T.label),1))),128)),w[6]||(w[6]=e("span",{class:"mini-topnav-cta"},"시작",-1))])],4),e("div",{class:"mini-hero",style:X({backgroundColor:n.value.bgColor||"#eef2ff"})},[...w[7]||(w[7]=[ce('<div class="mini-hero-title" data-v-582ff2b9></div><div class="mini-hero-sub" data-v-582ff2b9></div><div class="mini-hero-buttons" data-v-582ff2b9><div class="mini-hero-btn primary" data-v-582ff2b9></div><div class="mini-hero-btn" data-v-582ff2b9></div></div>',3)])],4),w[8]||(w[8]=e("div",{class:"mini-landing-features"},[e("div",{class:"mini-landing-card"}),e("div",{class:"mini-landing-card"}),e("div",{class:"mini-landing-card"})],-1))],64)):g.value==="split-panel"?(l(),c(M,{key:6},[e("div",{class:"mini-title",style:X({height:f.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Ir,o(r.value.text||"My App"),1)],4),e("div",{class:"mini-split",style:X({height:Re-f.value+"px",backgroundColor:n.value.bgColor||"#f5f7fa",padding:i.value+"px"})},[e("div",Mr,[(l(),c(M,null,Q(5,T=>e("div",{key:T,class:ie(["mini-split-row",{active:T===1}])},null,2)),64))]),w[9]||(w[9]=ce('<div class="mini-split-detail" data-v-582ff2b9><div class="mini-split-detail-title" data-v-582ff2b9></div><div class="mini-split-detail-line" data-v-582ff2b9></div><div class="mini-split-detail-line" data-v-582ff2b9></div><div class="mini-split-detail-line" data-v-582ff2b9></div></div>',1))],4)],64)):g.value==="card-grid"?(l(),c(M,{key:7},[e("div",{class:"mini-title",style:X({height:f.value+"px",backgroundColor:r.value.bgColor||"#ffffff",color:r.value.fgColor||"#0f172a"})},[e("span",Dr,o(r.value.text||"My App"),1)],4),e("div",{class:"mini-grid",style:X({height:Re-f.value+"px",backgroundColor:n.value.bgColor||"#f5f7fa",padding:i.value+"px"})},[(l(),c(M,null,Q(6,T=>e("div",{key:T,class:"mini-grid-card"},[...w[10]||(w[10]=[e("div",{class:"mini-grid-card-dot"},null,-1),e("div",{class:"mini-grid-card-line"},null,-1)])])),64))],4)],64)):I("",!0)],4))}},Or=Ce(Ur,[["__scopeId","data-v-582ff2b9"]]),Fr={class:"d-flex justify-content-between align-items-center mb-3"},Br={class:"text-secondary small mb-0"},zr={class:"text-muted"},Wr={class:"save-indicator"},qr={key:0,class:"text-secondary small"},Hr={key:1,class:"text-danger small"},Kr={class:"row g-3"},Gr={class:"col-lg-6"},Jr={class:"mb-2"},Zr={class:"col-lg-6"},Yr={class:"right-sticky"},Xr={class:"mb-2"},Qr={class:"mb-2 mt-4"},en=500,tn={__name:"LayoutTab",setup(a){var b;const{t:s}=Ie(),t=Ge(),{activeId:r,activeProject:m,saving:n}=ot(t),p=z("idle"),v=z(null);let k=null;function f(h){const w={...h||{}};return w.kind=w.kind||"sidebar-left",w.title={text:"My App",logoUrl:"",bgColor:"#ffffff",fgColor:"#0f172a",height:60,...w.title||{}},w.sidebar={items:[],bgColor:"#1e2a3a",fgColor:"#cfd6de",width:220,activeBg:"#0d6efd",...w.sidebar||{}},Array.isArray(w.sidebar.items)||(w.sidebar.items=[]),w.mainArea={bgColor:"#f5f7fa",padding:16,...w.mainArea||{}},w}const u=z(f((b=m.value)==null?void 0:b.layout));let i=JSON.stringify(u.value);_e(()=>{var h;return(h=m.value)==null?void 0:h.id},()=>{var h;u.value=f((h=m.value)==null?void 0:h.layout),i=JSON.stringify(u.value),p.value="idle",k&&(clearTimeout(k),k=null)}),_e(u,()=>{r.value&&JSON.stringify(u.value)!==i&&(p.value="pending",k&&clearTimeout(k),k=setTimeout(async()=>{if(k=null,JSON.stringify(u.value)===i){p.value="idle";return}p.value="saving";try{await t.savePatch(r.value,{layout:u.value}),i=JSON.stringify(u.value),p.value="saved",v.value&&clearTimeout(v.value),v.value=setTimeout(()=>{p.value="idle",v.value=null},2e3)}catch{p.value="error"}},en))},{deep:!0}),Qe(async()=>{if(k&&(clearTimeout(k),k=null,r.value&&JSON.stringify(u.value)!==i))try{await t.savePatch(r.value,{layout:u.value})}catch{}v.value&&clearTimeout(v.value)});function g(h){u.value={...u.value,kind:h}}return(h,w)=>(l(),c("div",null,[e("div",Fr,[e("p",Br,[P(o(d(s)("designer.layoutHint"))+" ",1),e("span",zr,o(d(s)("designer.autoSaved")),1)]),e("div",Wr,[p.value==="pending"?(l(),c("span",qr,[w[1]||(w[1]=e("i",{class:"bi bi-pencil-square me-1"},null,-1)),P(o(d(s)("designer.editing")),1)])):p.value==="error"?(l(),c("span",Hr,[w[2]||(w[2]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),P(o(d(s)("designer.saveFailed")),1)])):I("",!0)])]),e("div",Kr,[e("div",Gr,[e("h6",Jr,[w[3]||(w[3]=e("i",{class:"bi bi-grid-1x2 me-1"},null,-1)),P(o(d(s)("designer.pickStructure")),1)]),je(rs,{"model-value":u.value.kind,"onUpdate:modelValue":g},null,8,["model-value"])]),e("div",Zr,[e("div",Yr,[e("h6",Xr,[w[4]||(w[4]=e("i",{class:"bi bi-eye me-1"},null,-1)),P(o(d(s)("designer.preview")),1)]),je(Or,{layout:u.value},null,8,["layout"]),e("h6",Qr,[w[5]||(w[5]=e("i",{class:"bi bi-sliders me-1"},null,-1)),P(o(d(s)("designer.details")),1)]),je(fr,{layout:u.value,"onUpdate:layout":w[0]||(w[0]=T=>u.value=T)},null,8,["layout"])])])])]))}},an=Ce(tn,[["__scopeId","data-v-d21e1ea0"]]),qe={msgCopy:[" 복사본"," copy"],msgLinkedScreens:["화면 연결 확인","Linked screens"],msgUnlinkReferencesToThisScreenBeforeDeletingIt:["먼저 연결 편집에서 이 화면으로 오는 연결을 해제하세요.","Unlink references to this screen before deleting it."],msgDuplicateScreen:["화면 복제","Duplicate screen"],msgCopyVariant:["복제","Copy"]},ve={msgChooseAResourceControllerWithAGETCollection:["GET 목록 경로가 있는 업무 컨트롤러를 선택하세요.","Choose a resource controller with a GET collection route."],msgResourceScreens:["업무 화면 묶음","Resource screens"],msgClose:["닫기","Close"],msgController:["컨트롤러","Controller"],msgChooseAController:["연결할 컨트롤러 선택","Choose a controller"],msgReadingAPIMetadata:["API 구성 확인 중…","Reading API metadata…"],msgResourceName:["업무 이름","Resource name"],msgUniqueFieldInList:["목록의 고유값 필드","Unique field in list"],msgCheckTheRowIdentifier:["목록 응답의 필드명을 확인하세요.","Check the row identifier."],msgRemoveSpecialCharactersFromTheName:["업무 이름에서 특수 기호를 빼 주세요.","Remove special characters from the name."],msgSelectedRow:["선택한 행","Selected row"],msgFormsWithoutFieldsWereSkippedCheckTheService:["입력란을 찾지 못한 폼은 제외했습니다. 연결된 서비스와 SQL을 확인하세요.","Forms without fields were skipped. Check the service and SQL."],msgOnlyScreenDefinitionsAreSaved:["화면만 추가합니다. 업무 데이터는 바뀌지 않습니다.","Only screen definitions are saved."],msgAddScreens:["화면 추가","Add screens"]};function sn(a){const s=String(a.basePath||a.base_path||"").replace(/\/+$/,"");if(!/^\/api\/(?!admin(?:\/|$)|auth(?:\/|$))[a-z0-9_-]+(?:\/[a-z0-9_-]+)*$/i.test(s))return null;const t=(a.routes||[]).map(f=>{const u=String(f.path??"").replace(/\/+$/,""),i=u===s||u.startsWith(s+"/")?u:s+(u?"/"+u.replace(/^\//,""):"");return{method:String(f.method||"").toUpperCase(),path:i,handlerName:f.handler||f.handlerName}}),r=(f,u)=>{const i=t.filter(g=>g.method===f&&g.path===u);return i.length===1?i[0]:void 0},m=r("GET",s);if(!m)return null;const n=t.filter(f=>f.method==="GET"&&/^\/:[A-Za-z_]\w*$/.test(f.path.slice(s.length))),p=n.length===1?n[0]:void 0,v=p==null?void 0:p.path.slice(s.length+2);if(v&&!ze(v))return null;const k=p&&(r("PUT",p.path)||r("PATCH",p.path));return{id:a.id,base:s,key:v,list:m,detail:p,create:r("POST",s),edit:k}}async function rn(a,s){const t=sn(a);return t?(await Promise.all([t.create,t.edit].filter(Boolean).map(async r=>{var i,g;const{method:m,path:n,handlerName:p}=r,v=await Promise.allSettled([s("/api/admin/routes/parameters",{method:m,fullPath:n}),p?s("/api/admin/screen-wizard/analyze",{controllerId:a.name||a.id,handler:p}):null]),k=(((i=v[0].value)==null?void 0:i.parameters)||[]).filter(b=>b.in==="body"),f=v[1].value,u=(f==null?void 0:f.method)===m&&((g=f==null?void 0:f.fullPath)==null?void 0:g.replace(/\/+$/,""))===n?(f.inputs||[]).filter(b=>["body","body-or-query"].includes(b.source)):[];r.fields=Nt([],[...k,...u],n).filter(b=>b.name!==t.key)})),t):null}const kt={ko:["목록","상세","등록","수정","현재 값","저장"],en:["List","Details","Create","Edit","Current values","Save"]};function nn(a,s,t,r=s==null?void 0:s.key,m="ko"){var O,U,K,N;const[n,p,v,k,f,u]=kt[m]||kt.en;if(!(s!=null&&s.list)||!(t!=null&&t.trim())||/[<>{}\x00-\x1f]|\*\//.test(t)||s.detail&&!ze(r))return[];const i="/work/"+s.base.slice(5);let g=i;for(let W=2;a.some(D=>{var L;return D.path===g||((L=D.path)==null?void 0:L.startsWith(g+"/"))});W++)g=i+"-"+W;function b(W,D,L=""){return{...At({title:t.trim()+" "+D,path:g+L}),screenKind:W}}const h=b("list",n),w=s.detail&&b("detail",p,"/detail/:"+s.key),T=((U=(O=s.create)==null?void 0:O.fields)==null?void 0:U.length)&&b("form-new",v,"/new"),y=w&&((N=(K=s.edit)==null?void 0:K.fields)==null?void 0:N.length)&&b("form-edit",k,"/edit/:"+s.key);function V(W,D,L,R){const E=Fe({kind:D});return E.title=L,R&&(E.source=oa("endpoint",{...R,controllerId:s.id}),R.handlerName&&(E.source.handlerName=R.handlerName)),W.rows.push(Be({widgets:[E]})),E}function C(W,D,L){W.onRowClick=st({action:"navigate",target:D.id,params:L?{[s.key]:"row."+L}:{}})}const S=V(h,"list",h.title,s.list);S.config.maxRows=30,w&&(C(S,w,r),V(w,"detail",w.title,s.detail),y&&C(V(w,"button",k),y,s.key),C(V(w,"button",n),h)),T&&C(V(h,"button",v),T);for(const[W,D]of[[T,s.create],[y,s.edit]]){if(!W)continue;W===y&&V(W,"detail",f,s.detail);const L=V(W,"form",W.title,D),R=D.fields.map(E=>{const x={...E};return W===y&&x.default===""&&delete x.default,x});L.config={fields:R,buttonLabel:u,submitLabel:u,confirmBeforeSubmit:!0},C(V(W,"button",n),h)}return[h,w,T,y].filter(Boolean)}const on=["disabled"],ln={id:"resource-title"},dn=["disabled","aria-label"],cn={class:"content"},un=["disabled"],pn={value:"",disabled:""},mn=["value"],fn={key:0,role:"status",class:"text-secondary"},vn={class:"inputs"},bn={key:0},gn={key:0,class:"text-danger"},hn={key:1,class:"text-danger"},yn={key:0},kn={key:2},wn={key:3,class:"text-warning-emphasis"},xn={key:2,class:"text-danger",role:"alert"},$n=["disabled"],_n={__name:"ResourceScreens",props:{screens:Array,saving:Boolean,save:Function},setup(a){const s=a,t=(C,S)=>fe.value==="ko"?C:S,r=z(null),m=z([]),n=z(""),p=z(""),v=z(""),k=z(null),f=z(!1),u=z(!1),i=z("");let g;function b(){g==null||g.abort()}Qe(b);async function h(C){var U,K;b();const S=g=new AbortController;f.value=!0,i.value="";const O=async(N,W={})=>{var L;return(L=(await Ue.get(N,{params:W,signal:S.signal,timeout:9e3})).data)==null?void 0:L.data};try{await C(O,S.signal)}catch(N){S.signal.aborted||(i.value=((K=(U=N.response)==null?void 0:U.data)==null?void 0:K.message)||N.message)}finally{S===g&&(f.value=!1)}}function w(){k.value=null,n.value="",p.value="",m.value=[],r.value.showModal(),h(async(C,S)=>{const O=await C("/api/admin/controllers/paged",{page:1,perPage:200});S.aborted||(m.value=(O||[]).filter(U=>!/^\/api\/(admin|auth)(\/|$)/i.test(U.base_path||U.basePath||"")))})}function T(){var S;k.value=null;const C=m.value.find(O=>O.id===n.value);p.value=((S=C==null?void 0:C.name)==null?void 0:S.replace(/Controller$/,""))||"",h(async(O,U)=>{if(!C)return;const K=await O("/api/admin/controllers/"+encodeURIComponent(C.id));if(U.aborted)return;const N=await rn({...C,...K},O);U.aborted||(N||(i.value=t(...ve.msgChooseAResourceControllerWithAGETCollection)),v.value=(N==null?void 0:N.key)||"",k.value=N)})}const y=q(()=>nn(s.screens,k.value,p.value,v.value.trim(),fe.value));async function V(){var C,S;if(!(!y.value.length||s.saving||f.value||u.value)){u.value=!0;try{await s.save([...s.screens,...y.value]),r.value.close()}catch(O){i.value=((S=(C=O.response)==null?void 0:C.data)==null?void 0:S.message)||O.message}finally{u.value=!1}}}return(C,S)=>(l(),c(M,null,[e("button",{type:"button",class:"btn btn-sm btn-outline-primary me-2",disabled:a.saving,onClick:w},[S[5]||(S[5]=e("i",{class:"bi bi-collection me-1"},null,-1)),P(o(t(...d(ve).msgResourceScreens)),1)],8,on),(l(),Ve(Jt,{to:"body"},[e("dialog",{ref_key:"dialog",ref:r,"aria-labelledby":"resource-title",onCancel:S[4]||(S[4]=Ke(()=>{},["prevent"])),onClose:b},[e("form",{onSubmit:Ke(V,["prevent"])},[e("header",null,[e("strong",ln,o(t(...d(ve).msgResourceScreens)),1),e("button",{type:"button",class:"btn-close",disabled:u.value,"aria-label":t(...d(ve).msgClose),onClick:S[0]||(S[0]=O=>r.value.close())},null,8,dn)]),e("div",cn,[e("label",null,[P(o(t(...d(ve).msgController))+" ",1),ee(e("select",{class:"form-select","onUpdate:modelValue":S[1]||(S[1]=O=>n.value=O),disabled:u.value,onChange:T},[e("option",pn,o(t(...d(ve).msgChooseAController)),1),(l(!0),c(M,null,Q(m.value,O=>(l(),c("option",{key:O.id,value:O.id},o(O.name)+" · "+o(O.base_path||O.basePath),9,mn))),128))],40,un),[[$t,n.value]])]),f.value?(l(),c("div",fn,o(t(...d(ve).msgReadingAPIMetadata)),1)):k.value?(l(),c(M,{key:1},[e("div",vn,[e("label",null,[P(o(t(...d(ve).msgResourceName)),1),ee(e("input",{class:"form-control","onUpdate:modelValue":S[2]||(S[2]=O=>p.value=O),maxlength:"48",required:""},null,512),[[ae,p.value]])]),k.value.detail?(l(),c("label",bn,[P(o(t(...d(ve).msgUniqueFieldInList)),1),ee(e("input",{class:"form-control","onUpdate:modelValue":S[3]||(S[3]=O=>v.value=O),maxlength:"80",required:""},null,512),[[ae,v.value]])])):I("",!0)]),k.value.detail&&!d(ze)(v.value.trim())?(l(),c("div",gn,o(t(...d(ve).msgCheckTheRowIdentifier)),1)):p.value.trim()&&!y.value.length?(l(),c("div",hn,o(t(...d(ve).msgRemoveSpecialCharactersFromTheName)),1)):I("",!0),(l(!0),c(M,null,Q(y.value,O=>(l(),c("article",{key:O.screenKind},[e("strong",null,o(O.title),1),(l(!0),c(M,null,Q(O.rows.flatMap(U=>U.widgets).filter(U=>U.source),U=>{var K;return l(),c("div",{key:U.id},[e("code",null,o(U.source.method)+" "+o(U.source.path),1),(K=U.config.fields)!=null&&K.length?(l(),c("small",yn,o(U.config.fields.map(N=>N.label).join(" · ")),1)):I("",!0)])}),128))]))),128)),k.value.detail&&y.value.length?(l(),c("small",kn,o(t(...d(ve).msgSelectedRow))+" · "+o(v.value)+" → :"+o(k.value.key),1)):I("",!0),k.value.create&&!k.value.create.fields.length||k.value.edit&&!k.value.edit.fields.length?(l(),c("small",wn,o(t(...d(ve).msgFormsWithoutFieldsWereSkippedCheckTheService)),1)):I("",!0)],64)):I("",!0),i.value?(l(),c("div",xn,o(i.value),1)):I("",!0)]),e("footer",null,[e("small",null,o(t(...d(ve).msgOnlyScreenDefinitionsAreSaved)),1),e("button",{type:"submit",class:"btn btn-primary",disabled:u.value||f.value||a.saving||!y.value.length},o(y.value.length?t(y.value.length+"개 화면 추가","Add "+y.value.length+" screens"):t(...d(ve).msgAddScreens)),9,$n)])],32)],544)]))],64))}},Cn=Ce(_n,[["__scopeId","data-v-21de2bf9"]]),ue={msgLinkRemoved:["연결을 해제했습니다.","Link removed."],msgSavedTryThePreview:["저장했습니다. 미리보기에서 확인하세요.","Saved. Try the preview."],msgScreenLinks:["화면 연결","Screen links"],msgCollapse:["접기","Collapse"],msgEditLinks:["연결 편집","Edit links"],msgAddASecondScreenToConnectThem:["화면을 하나 더 만들면 서로 연결할 수 있습니다.","Add a second screen to connect them."],msgEdit:["수정","Edit"],msgFrom:["출발 화면","From"],msgTrigger:["누를 항목","Trigger"],msgNewNavigationButton:["＋ 이동 버튼 추가","＋ New navigation button"],msgButton:["버튼","Button"],msgRowClick:["행 선택","Row click"],msgTo:["도착 화면","To"],msgChooseDestination:["화면 선택","Choose destination"],msgSelectAListRowToPassItsValue:["행의 값이 필요한 화면입니다. 목록에서 행 선택을 사용하세요.","Select a list row to pass its value."],msgButtonLabel:["버튼 이름","Button label"],msgUnlink:["연결 해제","Unlink"],msgSaveLink:["연결 저장","Save link"]},ct=a=>((a==null?void 0:a.rows)||[]).flatMap(s=>s.widgets||[]).filter(s=>la(s.kind));function Dt(a){return a.flatMap(s=>ct(s).filter(t=>{var r;return((r=t.onRowClick)==null?void 0:r.action)==="navigate"}).map(t=>({screen:s,widget:t,target:a.find(r=>r.id===t.onRowClick.target),issues:ia(t,a,s.id)})))}function Sn(a,s,t){var k;const r=JSON.parse(JSON.stringify(a));r.id=et("screen"),r.title+=t,r.header&&(r.header.title=r.title);let m=1;const n=a.path.replace(/^\/([^/:{]+)/,"/$1-copy"),p=n===a.path?"/copy"+n:n;for(r.path=p;s.some(f=>f.path===r.path);)r.path=p.replace(/-copy(?=\/|$)|^\/copy(?=\/|$)/,f=>f+"-"+ ++m);const v=new Map;for(const f of r.rows||[]){f.id=et("row");for(const u of f.widgets)v.set(u.id,et("wdg")),u.id=v.get(u.id)}for(const f of r.rows||[])for(const u of f.widgets)for(const i of["targetWidgetId","refreshTargetWidgetId"])v.has((k=u.config)==null?void 0:k[i])&&(u.config[i]=v.get(u.config[i]));return r}function An(a,s,t,r,m={},n=""){var b;const p=a.find(h=>h.id===s),v=a.find(h=>h.id===r);if(!p||s===r||r&&!v)throw Error("Invalid destination");const k=!t,f=k?Fe({kind:"button"}):ct(p).find(h=>h.id===t);if(!f||k&&!v)throw Error("Invalid trigger");const u={};for(const h of v?Xe(v):[]){const w=(b=m[h.name])==null?void 0:b.trim();if(!(!h.required&&!w)){if(f.kind==="button"&&!Xe(p).some(T=>T.name===w)||!ze(h.name)||!ze(w))throw Error("Invalid row field");u[h.name]="row."+w}}const i=v?st({action:"navigate",target:r,params:u}):st(),g=k?[...p.rows,Be({widgets:[{...f,title:n.trim()||v.title,onRowClick:i}]})]:p.rows.map(h=>({...h,widgets:h.widgets.map(w=>w.id===t?{...w,onRowClick:i}:w)}));return a.map(h=>h===p?{...p,rows:g}:h)}const Tn={class:"flow"},Pn={class:"summary"},En=["aria-expanded"],Rn={key:1},Nn=["onClick"],Ln=["onClick"],jn={key:1,class:"text-danger"},Vn=["onClick"],In={class:"config"},Mn=["value"],Dn=["value"],Un=["value"],On={value:""},Fn=["value"],Bn=["value"],zn={value:""},Wn=["value"],qn={key:0,class:"mb-0"},Hn={key:1,class:"parameters"},Kn={key:0},Gn=["placeholder"],Jn=["onUpdate:modelValue"],Zn={id:"flow-fields"},Yn=["value"],Xn={class:"actions"},Qn={role:"status"},eo=["disabled"],to=["disabled"],ao={__name:"ScreenFlow",props:{screens:Array,saving:Boolean,save:Function},emits:["edit"],setup(a,{emit:s}){const t=a,r=s,m=(D,L)=>fe.value==="ko"?D:L,n=z(""),p=z(""),v=z(""),k=z({}),f=z(""),u=z(!1),i=z(""),g=q(()=>t.screens.find(D=>D.id===n.value)),b=q(()=>ct(g.value)),h=q(()=>b.value.find(D=>D.id===p.value)),w=q(()=>!h.value||h.value.kind==="button"),T=q(()=>t.screens.filter(D=>D!==g.value)),y=q(()=>T.value.find(D=>D.id===v.value)),V=q(()=>y.value?Xe(y.value):[]),C=q(()=>g.value?Xe(g.value).map(D=>D.name):[]),S=q(()=>V.value.some(D=>(D.required||!!k.value[D.name])&&(w.value&&!C.value.includes(k.value[D.name])||!ze(k.value[D.name])))),O=q(()=>Dt(t.screens));function U(D,L){var R;n.value=D,K(L??((R=b.value.find(E=>E.kind!=="button"))==null?void 0:R.id)??"")}function K(D){var R;p.value=D;const L=(R=h.value)==null?void 0:R.onRowClick;N((L==null?void 0:L.target)||"")}function N(D){var R;v.value=D,f.value="";const L=(R=h.value)==null?void 0:R.onRowClick;k.value=Object.fromEntries(V.value.map(E=>{var x,$;return[E.name,(L==null?void 0:L.target)===D&&(($=(x=L.params)==null?void 0:x[E.name])!=null&&$.startsWith("row."))?L.params[E.name].slice(4):!E.required&&w.value&&!C.value.includes(E.name)?"":E.name]}))}_e(()=>t.screens,D=>{var L;(!g.value||p.value&&!h.value)&&U(((L=D[0])==null?void 0:L.id)||""),y.value||(v.value="")},{immediate:!0});async function W(D=!1){try{const L=An(t.screens,n.value,p.value,D?"":v.value,k.value,f.value),R=p.value||L.find(E=>E.id===n.value).rows.at(-1).widgets[0].id;await t.save(L),K(R),i.value=m(...D?ue.msgLinkRemoved:ue.msgSavedTryThePreview)}catch(L){i.value=L.message}}return(D,L)=>{var R,E;return l(),c("section",Tn,[e("div",Pn,[e("strong",null,[L[8]||(L[8]=e("i",{class:"bi bi-diagram-3"},null,-1)),P(" "+o(m(...d(ue).msgScreenLinks))+" · "+o(O.value.length),1)]),a.screens.length>1?(l(),c("button",{key:0,type:"button",class:"btn btn-sm btn-outline-primary","aria-expanded":u.value,onClick:L[0]||(L[0]=x=>{u.value=!u.value,i.value=""})},o(u.value?m(...d(ue).msgCollapse):m(...d(ue).msgEditLinks)),9,En)):(l(),c("small",Rn,o(m(...d(ue).msgAddASecondScreenToConnectThem)),1))]),(l(!0),c(M,null,Q(O.value,x=>(l(),c("div",{key:x.screen.id+x.widget.id,class:"link-row"},[e("button",{type:"button",onClick:$=>r("edit",x.screen)},o(x.screen.title),9,Nn),e("span",null,o(x.widget.title||x.widget.kind),1),L[9]||(L[9]=P(" → ",-1)),x.target?(l(),c("button",{key:0,type:"button",onClick:$=>r("edit",x.target)},o(x.target.title),9,Ln)):I("",!0),x.issues.length?(l(),c("small",jn,o(x.issues[0].message),1)):I("",!0),e("button",{type:"button",class:"ms-auto",onClick:$=>{u.value=!0,U(x.screen.id,x.widget.id),i.value=""}},o(m(...d(ue).msgEdit)),9,Vn)]))),128)),u.value&&a.screens.length>1?(l(),c("div",{key:0,class:"link-editor",onInput:L[7]||(L[7]=x=>i.value="")},[e("div",In,[e("label",null,[P(o(m(...d(ue).msgFrom))+" ",1),e("select",{class:"form-select form-select-sm",value:n.value,onChange:L[1]||(L[1]=x=>U(x.target.value))},[(l(!0),c(M,null,Q(a.screens,x=>(l(),c("option",{value:x.id,key:x.id},o(x.title)+" · "+o(x.path),9,Dn))),128))],40,Mn)]),e("label",null,[P(o(m(...d(ue).msgTrigger))+" ",1),e("select",{class:"form-select form-select-sm",value:p.value,onChange:L[2]||(L[2]=x=>K(x.target.value))},[e("option",On,o(m(...d(ue).msgNewNavigationButton)),1),(l(!0),c(M,null,Q(b.value,(x,$)=>(l(),c("option",{key:x.id,value:x.id},o($+1)+". "+o(x.title||x.kind)+" · "+o(x.kind==="button"?m(...d(ue).msgButton):m(...d(ue).msgRowClick)),9,Fn))),128))],40,Un)]),e("label",null,[P(o(m(...d(ue).msgTo))+" ",1),e("select",{class:"form-select form-select-sm",value:v.value,onChange:L[3]||(L[3]=x=>N(x.target.value))},[e("option",zn,o(m(...d(ue).msgChooseDestination)),1),(l(!0),c(M,null,Q(T.value,x=>(l(),c("option",{key:x.id,value:x.id},o(x.title)+" · "+o(x.path),9,Wn))),128))],40,Bn)])]),w.value&&S.value?(l(),c("p",qn,o(m(...d(ue).msgSelectAListRowToPassItsValue)),1)):y.value?(l(),c("div",Hn,[p.value?I("",!0):(l(),c("label",Kn,[P(o(m(...d(ue).msgButtonLabel))+" ",1),ee(e("input",{class:"form-control form-control-sm","onUpdate:modelValue":L[4]||(L[4]=x=>f.value=x),placeholder:y.value.title},null,8,Gn),[[ae,f.value]])])),!w.value||C.value.length?(l(),c(M,{key:1},[(l(!0),c(M,null,Q(V.value,x=>(l(),c("label",{key:x.name},[P(o(x.name)+o(x.required?" *":"")+" ← row. ",1),ee(e("input",{"onUpdate:modelValue":$=>k.value[x.name]=$,class:"form-control form-control-sm",list:"flow-fields"},null,8,Jn),[[ae,k.value[x.name],void 0,{trim:!0}]])]))),128)),e("datalist",Zn,[(l(!0),c(M,null,Q(w.value?C.value:d(da)(h.value),x=>(l(),c("option",{key:x,value:x},null,8,Yn))),128))])],64)):I("",!0)])):I("",!0),e("div",Xn,[e("span",Qn,o(i.value),1),(E=(R=h.value)==null?void 0:R.onRowClick)!=null&&E.target?(l(),c("button",{key:0,type:"button",class:"btn btn-sm btn-outline-secondary ms-auto",disabled:a.saving,onClick:L[5]||(L[5]=x=>W(!0))},o(m(...d(ue).msgUnlink)),9,eo)):I("",!0),e("button",{type:"button",class:"btn btn-sm btn-primary",disabled:a.saving||!y.value||S.value,onClick:L[6]||(L[6]=x=>W())},o(m(...d(ue).msgSaveLink)),9,to)])],32)):I("",!0)])}}},so=Ce(ao,[["__scopeId","data-v-72103d54"]]),ro={class:"modal-content"},no={class:"modal-header"},oo={class:"modal-title"},io={key:0,class:"text-muted fs-6"},lo={key:0,class:"modal-body"},co={class:"text-muted small mb-3"},uo={class:"row g-3"},po=["onClick","onMouseenter"],mo={class:"kind-icon"},fo={viewBox:"0 0 80 60",xmlns:"http://www.w3.org/2000/svg"},vo=["x1","x2"],bo=["y1","y2"],go={class:"kind-body"},ho={class:"kind-label"},yo={class:"kind-desc"},ko={key:1,class:"modal-body"},wo={class:"mb-3"},xo={class:"form-label"},$o=["placeholder"],_o={class:"form-text"},Co={class:"mb-3"},So={class:"form-label"},Ao={class:"form-text"},To={key:0,class:"form-text text-primary d-flex align-items-start gap-1 mt-1"},Po=["innerHTML"],Eo={key:1,class:"alert alert-warning py-2 px-2 small mt-2 mb-0"},Ro=["innerHTML"],No={class:"alert alert-info small mb-0 py-2"},Lo={key:0,class:"text-danger small mt-2"},jo={class:"modal-footer"},Vo={__name:"ScreenCreateModal",emits:["close","created"],setup(a,{emit:s}){const{t}=Ie(),r=s,m=[{kind:"fileTransfer",label:fe.value==="ko"?"파일 전송":"File transfer",description:fe.value==="ko"?"사진과 파일 업로드 · 조회 · 공개 링크":"Upload, download and share files",category:"form",icon:"fileTransfer"},{kind:"list",label:t("screenCreate.k1"),description:t("screenCreate.k2"),category:"data",icon:"list"},{kind:"detail",label:t("screenCreate.k3"),description:t("screenCreate.k4"),category:"data",icon:"detail"},{kind:"form-new",label:t("screenCreate.k5"),description:t("screenCreate.k6"),category:"form",icon:"form-new"},{kind:"form-edit",label:t("screenCreate.k7"),description:t("screenCreate.k8"),category:"form",icon:"form-edit"},{kind:"dashboard",label:t("screenCreate.k9"),description:t("screenCreate.k10"),category:"summary",icon:"dashboard"},{kind:"kanban",label:t("screenCreate.k11"),description:t("screenCreate.k12"),category:"summary",icon:"kanban"},{kind:"calendar",label:t("screenCreate.k13"),description:t("screenCreate.k14"),category:"summary",icon:"calendar"},{kind:"chart",label:t("screenCreate.k15"),description:t("screenCreate.k16"),category:"summary",icon:"chart"},{kind:"report",label:t("screenCreate.k17"),description:t("screenCreate.k18"),category:"summary",icon:"report"},{kind:"empty",label:t("screenCreate.k19"),description:t("screenCreate.k20"),category:"blank",icon:"empty"}],n=z(1),p=z("list"),v=q(()=>m.find(x=>x.kind===p.value)||m[0]),k=z(""),f=z(""),u=z(!1),i=z(null),g=z(null),b={학생:"student",사용자:"user",회원:"member",관리자:"admin",상품:"product",주문:"order",결제:"payment",배송:"shipping",게시판:"board",게시글:"post",댓글:"comment",공지:"notice",공지사항:"notice",문의:"inquiry",알림:"notification",고객:"customer",직원:"employee",부서:"department",팀:"team",회사:"company",교사:"teacher",강사:"instructor",과목:"subject",수업:"lesson",카테고리:"category",태그:"tag",파일:"file",이미지:"image",정산:"settlement",재고:"inventory",매출:"sales",통화:"currency",보고서:"report",리포트:"report",책:"book",도서:"book",간식:"snack",학교:"school",선생님:"teacher",친구:"friend",반:"class",숙제:"homework",점수:"score",시험:"exam",급식:"meal",동아리:"club",환자:"patient",진료:"care",진료과:"department",처방:"prescription",병동:"ward",의사:"doctor",간호사:"nurse",예약:"reservation",목록:"list",리스트:"list",상세:"detail",조회:"view",보기:"view",확인:"view",추가:"add",등록:"register",생성:"create",신규:"new",수정:"edit",편집:"edit",변경:"change",삭제:"delete",제거:"remove",검색:"search",필터:"filter",정렬:"sort",가져오기:"import",내보내기:"export",업로드:"upload",다운로드:"download",로그인:"login",로그아웃:"logout",가입:"signup",회원가입:"signup",인증:"auth",권한:"permission",대시보드:"dashboard",홈:"home",메뉴:"menu",네비:"nav",설정:"settings",환경설정:"settings",프로필:"profile",계정:"account",비밀번호:"password",통계:"stats",차트:"chart",그래프:"graph",분석:"analytics",리뷰:"review",평가:"rating",캘린더:"calendar",일정:"schedule",관리:"manage",페이지:"page",화면:"screen",탭:"tab",및:"and",또는:"or",모든:"all",전체:"all",나의:"my",내:"my"},h=["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"],w=["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","yi","i"],T=["","g","kk","gs","n","nj","nh","d","l","lg","lm","lb","ls","lt","lp","lh","m","b","bs","s","ss","ng","j","ch","k","t","p","h"];function y(x){const $=x.charCodeAt(0);if($<44032||$>55203)return null;const A=$-44032,_=Math.floor(A/588),H=Math.floor(A%588/28),G=A%28;return h[_]+w[H]+T[G]}function V(x){const $=x.charCodeAt(0);return $>=44032&&$<=55203}function C(x){return x?b[x]?b[x]:[...x].some(V)?[...x].map(A=>V(A)?y(A):A).join("-"):x:""}function S(x){const $=String(x||"").trim();return $?$.split(/\s+/).map(C).join("-").toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-+|-+$/g,"").slice(0,60):""}const O=new Set(["detail","form-edit"]),U=q(()=>O.has(p.value)),K=q(()=>/:[A-Za-z_]\w*/.test(f.value||""));function N(x,$){const A=S(x);return A?O.has($)?`/${A}/:id`:`/${A}`:""}function W(){u.value||(f.value=N(k.value,p.value))}function D(){u.value=!0}function L(x){p.value=x,u.value||(f.value=N(k.value,x)),n.value=2,vt(()=>{var $;return($=g.value)==null?void 0:$.focus()})}function R(){n.value=1,i.value=null}function E(){const x=k.value.trim();if(!x){i.value=t("designer.titleRequired");return}let $=f.value.trim()||"/untitled";$.startsWith("/")||($="/"+$);const A=ca(p.value,{title:x,path:$});r("created",it({screens:[A]},fe.value).screens[0]),r("close")}return _t(async()=>{var x;await vt(),(x=g.value)==null||x.focus()}),(x,$)=>(l(),c("div",{class:"modal-backdrop-custom",onMousedown:$[4]||($[4]=Ke(()=>{},["self","prevent"])),tabindex:"-1"},[e("div",{class:"modal-dialog modal-dialog-centered",style:X({maxWidth:n.value===1?"900px":"560px"})},[e("div",ro,[e("div",no,[e("h5",oo,[$[5]||($[5]=e("i",{class:"bi bi-plus-square me-2"},null,-1)),P(" "+o(d(t)("screenCreate.title"))+" ",1),n.value===2?(l(),c("span",io,"— "+o(v.value.label),1)):I("",!0)]),e("button",{type:"button",class:"btn-close",onClick:$[0]||($[0]=A=>r("close"))})]),n.value===1?(l(),c("div",lo,[e("p",co,o(d(t)("screenCreate.pickKind")),1),e("div",uo,[(l(),c(M,null,Q(m,A=>e("div",{key:A.kind,class:"col-md-4 col-sm-6"},[e("button",{class:ie(["kind-card",{selected:p.value===A.kind}]),onClick:_=>L(A.kind),onMouseenter:_=>p.value=A.kind},[e("div",mo,[(l(),c("svg",fo,[$[23]||($[23]=e("rect",{width:"80",height:"60",fill:"#f8fafc",rx:"3"},null,-1)),A.icon==="list"?(l(),c(M,{key:0},[$[6]||($[6]=ce('<rect x="6" y="8" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="6" y="20" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="6" y="32" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="6" y="44" width="68" height="10" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="10" y="12" width="16" height="2" fill="#94a3b8" data-v-61dfd86a></rect><rect x="10" y="24" width="24" height="2" fill="#94a3b8" data-v-61dfd86a></rect><rect x="10" y="36" width="20" height="2" fill="#94a3b8" data-v-61dfd86a></rect>',7))],64)):A.icon==="detail"?(l(),c(M,{key:1},[$[7]||($[7]=ce('<rect x="6" y="6" width="68" height="48" rx="3" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="12" y="14" width="16" height="2" fill="#94a3b8" data-v-61dfd86a></rect><rect x="32" y="14" width="36" height="3" fill="#0f172a" data-v-61dfd86a></rect><rect x="12" y="22" width="12" height="2" fill="#94a3b8" data-v-61dfd86a></rect><rect x="32" y="22" width="30" height="3" fill="#0f172a" data-v-61dfd86a></rect><rect x="12" y="30" width="14" height="2" fill="#94a3b8" data-v-61dfd86a></rect><rect x="32" y="30" width="26" height="3" fill="#0f172a" data-v-61dfd86a></rect><rect x="12" y="38" width="18" height="2" fill="#94a3b8" data-v-61dfd86a></rect><rect x="32" y="38" width="32" height="3" fill="#0f172a" data-v-61dfd86a></rect>',9))],64)):A.icon==="form-new"?(l(),c(M,{key:2},[$[8]||($[8]=ce('<rect x="10" y="8" width="60" height="8" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="10" y="20" width="60" height="8" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="10" y="32" width="60" height="8" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="46" y="46" width="24" height="9" rx="2" fill="#198754" data-v-61dfd86a></rect><rect x="52" y="49" width="12" height="3" fill="#fff" data-v-61dfd86a></rect>',5))],64)):A.icon==="form-edit"?(l(),c(M,{key:3},[$[9]||($[9]=ce('<rect x="10" y="8" width="60" height="8" rx="2" fill="#eff6ff" stroke="#bfdbfe" data-v-61dfd86a></rect><rect x="14" y="11" width="20" height="2" fill="#0f172a" data-v-61dfd86a></rect><rect x="10" y="20" width="60" height="8" rx="2" fill="#eff6ff" stroke="#bfdbfe" data-v-61dfd86a></rect><rect x="14" y="23" width="30" height="2" fill="#0f172a" data-v-61dfd86a></rect><rect x="10" y="32" width="60" height="8" rx="2" fill="#eff6ff" stroke="#bfdbfe" data-v-61dfd86a></rect><rect x="14" y="35" width="24" height="2" fill="#0f172a" data-v-61dfd86a></rect><rect x="46" y="46" width="24" height="9" rx="2" fill="#0d6efd" data-v-61dfd86a></rect><rect x="53" y="49" width="10" height="3" fill="#fff" data-v-61dfd86a></rect>',8))],64)):A.icon==="dashboard"?(l(),c(M,{key:4},[$[10]||($[10]=ce('<rect x="4" y="6" width="17" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="23" y="6" width="17" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="42" y="6" width="17" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="61" y="6" width="15" height="20" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="8" y="14" width="8" height="6" fill="#0d6efd" data-v-61dfd86a></rect><rect x="27" y="14" width="8" height="6" fill="#198754" data-v-61dfd86a></rect><rect x="46" y="14" width="8" height="6" fill="#ffc107" data-v-61dfd86a></rect><rect x="65" y="14" width="7" height="6" fill="#dc3545" data-v-61dfd86a></rect><rect x="4" y="30" width="72" height="24" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><polyline points="10,50 20,42 30,46 40,36 50,40 60,32 70,38" stroke="#0d6efd" stroke-width="1.5" fill="none" data-v-61dfd86a></polyline>',10))],64)):A.icon==="kanban"?(l(),c(M,{key:5},[$[11]||($[11]=ce('<rect x="4" y="6" width="22" height="48" rx="2" fill="#f1f5f9" data-v-61dfd86a></rect><rect x="29" y="6" width="22" height="48" rx="2" fill="#f1f5f9" data-v-61dfd86a></rect><rect x="54" y="6" width="22" height="48" rx="2" fill="#f1f5f9" data-v-61dfd86a></rect><rect x="7" y="12" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="7" y="22" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="32" y="12" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="32" y="22" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="32" y="32" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="57" y="12" width="16" height="6" rx="1" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect>',9))],64)):A.icon==="fileTransfer"?(l(),c(M,{key:6},[$[12]||($[12]=ce('<rect x="9" y="6" width="42" height="48" rx="5" fill="#e4edff" stroke="#5277ce" data-v-61dfd86a></rect><path d="M18 38l9-11 9 10 6-7 7 10H18Z" fill="#81a4ee" data-v-61dfd86a></path><circle cx="22" cy="19" r="4" fill="#5277ce" data-v-61dfd86a></circle><circle cx="54" cy="38" r="17" fill="#2859bb" data-v-61dfd86a></circle><path d="M54 47V30m-7 7 7-7 7 7" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" data-v-61dfd86a></path>',5))],64)):A.icon==="calendar"?(l(),c(M,{key:7},[$[13]||($[13]=e("rect",{x:"4",y:"6",width:"72",height:"48",rx:"3",fill:"#fff",stroke:"#cbd5e1"},null,-1)),$[14]||($[14]=e("rect",{x:"4",y:"6",width:"72",height:"10",fill:"#f1f5f9"},null,-1)),(l(),c(M,null,Q(6,_=>e("line",{key:"vl"+_,x1:4+_*12,y1:"6",x2:4+_*12,y2:"54",stroke:"#e2e8f0","stroke-width":"0.5"},null,8,vo)),64)),(l(),c(M,null,Q(3,_=>e("line",{key:"hl"+_,x1:"4",y1:16+_*10,x2:"76",y2:16+_*10,stroke:"#e2e8f0","stroke-width":"0.5"},null,8,bo)),64)),$[15]||($[15]=e("circle",{cx:"28",cy:"30",r:"2",fill:"#0d6efd"},null,-1)),$[16]||($[16]=e("circle",{cx:"52",cy:"40",r:"2",fill:"#198754"},null,-1)),$[17]||($[17]=e("circle",{cx:"16",cy:"50",r:"2",fill:"#ffc107"},null,-1))],64)):A.icon==="chart"?(l(),c(M,{key:8},[$[18]||($[18]=ce('<rect x="4" y="6" width="72" height="48" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><line x1="10" y1="46" x2="70" y2="46" stroke="#94a3b8" data-v-61dfd86a></line><line x1="10" y1="12" x2="10" y2="46" stroke="#94a3b8" data-v-61dfd86a></line><rect x="14" y="30" width="8" height="16" fill="#0d6efd" data-v-61dfd86a></rect><rect x="26" y="20" width="8" height="26" fill="#198754" data-v-61dfd86a></rect><rect x="38" y="26" width="8" height="20" fill="#ffc107" data-v-61dfd86a></rect><rect x="50" y="14" width="8" height="32" fill="#dc3545" data-v-61dfd86a></rect><rect x="62" y="22" width="8" height="24" fill="#6610f2" data-v-61dfd86a></rect>',8))],64)):A.icon==="report"?(l(),c(M,{key:9},[$[19]||($[19]=ce('<rect x="4" y="6" width="72" height="48" rx="2" fill="#fff" stroke="#cbd5e1" data-v-61dfd86a></rect><rect x="10" y="10" width="40" height="4" fill="#0f172a" data-v-61dfd86a></rect><rect x="10" y="17" width="24" height="2" fill="#94a3b8" data-v-61dfd86a></rect><line x1="10" y1="23" x2="70" y2="23" stroke="#e2e8f0" data-v-61dfd86a></line><rect x="10" y="26" width="60" height="4" fill="#f1f5f9" data-v-61dfd86a></rect><rect x="10" y="32" width="60" height="3" rx="0.5" fill="#e2e8f0" data-v-61dfd86a></rect><rect x="10" y="37" width="60" height="3" rx="0.5" fill="#f1f5f9" data-v-61dfd86a></rect><rect x="10" y="42" width="60" height="3" rx="0.5" fill="#e2e8f0" data-v-61dfd86a></rect><rect x="10" y="47" width="60" height="3" rx="0.5" fill="#f1f5f9" data-v-61dfd86a></rect>',9))],64)):A.icon==="empty"?(l(),c(M,{key:10},[$[20]||($[20]=e("rect",{x:"8",y:"10",width:"64",height:"40",rx:"3",fill:"none",stroke:"#cbd5e1","stroke-width":"1.5","stroke-dasharray":"3 2"},null,-1)),$[21]||($[21]=e("circle",{cx:"40",cy:"30",r:"4",fill:"#cbd5e1"},null,-1)),$[22]||($[22]=e("rect",{x:"36",y:"28",width:"8",height:"4",fill:"#cbd5e1"},null,-1))],64)):I("",!0)]))]),e("div",go,[e("div",ho,o(A.label),1),e("div",yo,o(A.description),1)])],42,po)])),64))])])):(l(),c("div",ko,[e("div",wo,[e("label",xo,[P(o(d(t)("screenCreate.screenTitle"))+" ",1),$[24]||($[24]=e("span",{class:"text-danger"},"*",-1))]),ee(e("input",{ref_key:"nameInput",ref:g,"onUpdate:modelValue":$[1]||($[1]=A=>k.value=A),onInput:W,type:"text",class:"form-control",placeholder:d(t)("screenCreate.titlePlaceholder"),maxlength:"100",onKeyup:Ye(E,["enter"])},null,40,$o),[[ae,k.value]]),e("div",_o,o(d(t)("screenCreate.titleHint")),1)]),e("div",Co,[e("label",So,o(d(t)("screenCreate.pathLabel")),1),ee(e("input",{"onUpdate:modelValue":$[2]||($[2]=A=>f.value=A),onInput:D,type:"text",class:"form-control",placeholder:"/dashboard",maxlength:"100"},null,544),[[ae,f.value]]),e("div",Ao,o(d(t)("screenCreate.pathHint")),1),U.value?(l(),c("div",To,[$[25]||($[25]=e("i",{class:"bi bi-info-circle mt-1"},null,-1)),e("span",{innerHTML:d(t)("screenCreate.idParamHint")},null,8,Po)])):I("",!0),U.value&&!K.value?(l(),c("div",Eo,[$[26]||($[26]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),e("span",{innerHTML:d(t)("screenCreate.noIdWarn")},null,8,Ro)])):I("",!0)]),e("div",No,[$[27]||($[27]=e("i",{class:"bi bi-info-circle me-1"},null,-1)),P(" "+o(d(t)("screenCreate.createdAs",{label:v.value.label}))+" "+o(d(t)("designer.wizardHint")),1)]),i.value?(l(),c("div",Lo,[$[28]||($[28]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),P(o(i.value),1)])):I("",!0)])),e("div",jo,[n.value===2?(l(),c("button",{key:0,class:"btn btn-link me-auto",onClick:R},[$[29]||($[29]=e("i",{class:"bi bi-arrow-left me-1"},null,-1)),P(o(d(t)("screenCreate.pickAgain")),1)])):I("",!0),e("button",{class:"btn btn-secondary",onClick:$[3]||($[3]=A=>r("close"))},o(d(t)("common.cancel")),1),n.value===2?(l(),c("button",{key:1,class:"btn btn-primary",onClick:E},[$[30]||($[30]=e("i",{class:"bi bi-check2 me-1"},null,-1)),P(o(d(t)("screenCreate.create")),1)])):I("",!0)])])],4)],32))}},Io=Ce(Vo,[["__scopeId","data-v-61dfd86a"]]),Mo={class:"wizard-modal"},Do={class:"wizard-header"},Uo={class:"mb-0"},Oo={class:"wizard-steps"},Fo={class:"step-num"},Bo={class:"step-label"},zo={class:"wizard-body"},Wo={key:0,class:"step-pane"},qo={class:"step-title"},Ho={class:"input-group input-group-sm mb-2"},Ko=["placeholder"],Go={key:0,class:"alert alert-danger small"},Jo={key:1,class:"text-center py-4 text-secondary small"},Zo={key:2,class:"ctrl-list"},Yo={key:0,class:"empty-state"},Xo={class:"fw-semibold mb-1"},Qo={class:"text-secondary small mb-3"},ei={class:"text-secondary small mt-3"},ti=["checked","onChange"],ai={class:"flex-grow-1"},si={class:"fw-semibold"},ri={class:"text-secondary small"},ni={key:0,class:"text-secondary small text-center py-3"},oi={key:1,class:"step-pane"},ii={class:"step-title"},li={class:"small text-secondary mb-2"},di={key:0,class:"text-secondary small text-center py-3"},ci=["checked","onChange"],ui={class:"route-path"},pi={class:"text-secondary small ms-auto"},mi={key:1,class:"alert alert-warning small mt-3"},fi={key:2,class:"step-pane"},vi={class:"step-title"},bi={class:"route-summary mb-3"},gi={class:"ms-2"},hi={key:0,class:"text-center py-3 text-secondary small"},yi={key:1},ki={key:0,class:"text-secondary small mb-3"},wi={class:"form-label small mb-1"},xi={key:0,class:"text-danger"},$i={class:"text-secondary ms-1"},_i=["onUpdate:modelValue","placeholder"],Ci=["onUpdate:modelValue","placeholder"],Si={key:2,class:"form-text"},Ai={key:1,class:"deps-summary"},Ti={class:"section-label mt-3"},Pi={class:"small text-secondary"},Ei={key:0,class:"ms-2"},Ri={key:3,class:"step-pane"},Ni={class:"step-title"},Li={class:"route-summary mb-3"},ji={class:"ms-2"},Vi={key:0,class:"text-center py-4"},Ii=["disabled"],Mi={key:0,class:"spinner-border spinner-border-sm me-1"},Di={key:1,class:"bi bi-play-fill me-1"},Ui={class:"small text-secondary mt-2"},Oi={key:1},Fi={key:0,class:"alert alert-danger small"},Bi={class:"fw-semibold"},zi={class:"mt-1"},Wi={key:1},qi={class:"alert alert-success small py-2"},Hi={key:0},Ki={key:0,class:"mb-3"},Gi={class:"section-label"},Ji={class:"output-fields"},Zi={class:"text-secondary"},Yi={key:0,class:"text-secondary ms-1"},Xi={class:"mb-3"},Qi={class:"small text-secondary",style:{cursor:"pointer"}},el={class:"sample-json"},tl={class:"wizard-footer"},al=["disabled"],sl=["disabled"],rl={key:0,class:"spinner-border spinner-border-sm me-1"},nl={__name:"ScreenWizardModal",props:{show:{type:Boolean,default:!1}},emits:["close","create"],setup(a,{emit:s}){const{t}=Ie(),r=a,m=s,n=z(1),p=z([]),v=z(!1),k=z(null),f=z(""),u=z(null),i=z(null),g=z(!1),b=z(null),h=z({});function w(){const A=new Date,_=(Z,oe=2)=>String(Z).padStart(oe,"0"),H=`${A.getFullYear()}${_(A.getMonth()+1)}${_(A.getDate())}-${_(A.getHours())}${_(A.getMinutes())}${_(A.getSeconds())}`,G=Math.floor(Math.random()*65536).toString(16).padStart(4,"0");return`req-${H}-${G}`}const T=z(!1),y=z(null),V=z(!1),C=q(()=>{const A=f.value.trim().toLowerCase();return A?p.value.filter(_=>[_.name,_.base_path,_.basePath,_.description].filter(Boolean).join(" ").toLowerCase().includes(A)):p.value}),S=q(()=>i.value?["POST","PUT","PATCH","DELETE"].includes((i.value.method||"GET").toUpperCase()):!1),O=q(()=>n.value===1?!!u.value:n.value===2?!!i.value:n.value===3?!!b.value:n.value===4?!!y.value&&y.value.ok:!1);function U(A){const _=(A||"GET").toUpperCase();return{GET:"bg-success",POST:"bg-warning text-dark",PUT:"bg-info text-dark",PATCH:"bg-info text-dark",DELETE:"bg-danger"}[_]||"bg-secondary"}function K(A){const _=A.type||"string",H=A.source||"";return H==="path"?t("designer.valueIn").replace("{type}",_):H==="query"?t("designer.valueQuery").replace("{type}",_):t("designer.valuePlain").replace("{type}",_)}function N(){n.value=1,u.value=null,i.value=null,b.value=null,h.value={},y.value=null,V.value=!1}function W(){N(),m("close")}async function D(){var A,_,H;v.value=!0,k.value=null;try{const G=await Ue.get("/api/admin/controllers/paged",{params:{page:1,perPage:200}});p.value=((A=G.data)==null?void 0:A.data)||[]}catch(G){k.value=((H=(_=G.response)==null?void 0:_.data)==null?void 0:H.message)||G.message}finally{v.value=!1}}async function L(A){var _,H,G,Z;y.value=null,b.value=null,u.value=A,i.value=null;try{const oe=await Ue.get(`/api/admin/controllers/${encodeURIComponent(A.id)}`);if(((_=u.value)==null?void 0:_.id)!==A.id)return;const re=((H=oe.data)==null?void 0:H.data)||{};Array.isArray(re.routes)&&(re.routes=re.routes.map(ne=>({...ne,handler:ne.handler||ne.handlerName||null}))),u.value={...A,...re}}catch(oe){k.value=`${t("designer.ctrlDetailFailed")}: ${((Z=(G=oe.response)==null?void 0:G.data)==null?void 0:Z.message)||oe.message}`}}function R(A){y.value=null,b.value=null,i.value=A}async function E(){var _,H,G,Z;if(!u.value||!i.value)return;const A=i.value;g.value=!0,b.value=null;try{const re=(_=(await Ue.get("/api/admin/screen-wizard/analyze",{params:{controllerId:u.value.name||u.value.id,handler:i.value.handler}})).data)==null?void 0:_.data;if(!re||A!==i.value)return;if(re.inputs||(re.inputs=[]),S.value&&re.fullPath)try{const Y=await Ue.get("/api/admin/routes/parameters",{params:{method:re.method,fullPath:re.fullPath},timeout:6e3});if(A!==i.value)return;const de=(((G=(H=Y.data)==null?void 0:H.data)==null?void 0:G.parameters)||[]).filter($e=>$e.in==="body");re.inputs=Nt(re.inputs,de,re.fullPath)}catch{}b.value=re;const ne={};for(const Y of((Z=b.value)==null?void 0:Z.inputs)||[])Y.default!=null&&(ne[Y.name]=Y.default);ne.requestCode=w(),b.value&&!b.value.inputs.some(Y=>Y.name==="requestCode")&&b.value.inputs.unshift({name:"requestCode",type:"string",source:"auto",required:!1,default:ne.requestCode,desc:t("screenWizard.k10")}),h.value=ne}catch(oe){Ne(t("designer.analyzeFailed"),oe)}finally{g.value=!1}}async function x(){var A,_,H,G;if(!(S.value&&!await Ze({title:t("designer.runRouteTitle").replace("{m}",i.value.method),message:t("designer.runRouteMsg").replace(/\{m\}/g,i.value.method),detail:t("designer.runRouteDetail"),confirmText:t("screenWizard.k11"),variant:"danger",icon:"bi-exclamation-triangle"}))){T.value=!0,y.value=null;try{const Z={};for(const re of((A=b.value)==null?void 0:A.inputs)||[]){let ne=h.value[re.name];ne===""||ne==null||(re.type==="number"&&(ne=Number(ne)),re.type==="boolean"&&(ne=ne===!0||ne==="true"),Z[re.name]=ne)}const oe=await Ue.post("/api/admin/screen-wizard/probe",{controllerId:u.value.name||u.value.id,handler:i.value.handler,params:Z});y.value=((_=oe.data)==null?void 0:_.data)||null}catch(Z){y.value={ok:!1,error:((G=(H=Z.response)==null?void 0:H.data)==null?void 0:G.message)||Z.message,outputFields:[]}}finally{T.value=!1}}}function $(A=!1){const _=b.value,H=y.value;if(!_)return;const G=(_.method||"GET").toUpperCase(),Z=G==="POST"||G==="PUT"||G==="PATCH"||G==="DELETE";if(!(H!=null&&H.ok)&&!(A===!0&&Z))return;let oe=_.suggestedWidget||"text";(H==null?void 0:H.shape)==="pagedRows"||(H==null?void 0:H.shape)==="rowsArray"?oe="list":(H==null?void 0:H.shape)==="object"&&(oe="detail");const re=_.handler.replace(/([A-Z])/g," $1").replace(/^./,se=>se.toUpperCase()).trim(),ne=`${_.controllerName.replace(/Controller$/i,"")} ${re}`.trim(),Y=`/${_.handler.toLowerCase()}`.replace(/[^a-z0-9\-/]/g,"-"),de=(H==null?void 0:H.listPath)||null,$e=(_.inputs||[]).filter(se=>se.name!=="requestCode"),F=$e.filter(se=>se.source==="path"),he=$e.filter(se=>se.source!=="path"),ke=u.value.name||u.value.id,Me=At({title:ne,path:Y}),ye=(_.fullPath||"").replace(/:([a-zA-Z_][a-zA-Z0-9_]*)/g,"{$1}");if(Z){const se=Fe({kind:"formDialog"});se.title=ne,se.source={type:"endpoint",method:G,path:ye,controllerId:ke,handlerName:_.handler};const De=G==="DELETE"?"danger":G==="POST"?"success":"primary",we=t(G==="POST"?"designer.actCreate":G==="DELETE"?"designer.actDelete":"designer.actUpdate");se.config={buttonLabel:we,buttonVariant:De,dialogTitle:`${ne} — ${we}`,fields:$e.map(Te=>({name:Te.name,label:Te.name,type:Te.type||"string",required:!!Te.required,default:Te.default!=null?Te.default:"",placeholder:K(Te)})),confirmBeforeSubmit:G==="DELETE",refreshTargetWidgetId:null},Me.rows=[Be({widths:[12],widgets:[se]})]}else if(F.length>0||he.length>0&&oe==="detail"){const se=Fe({kind:oe});se.title=ne+" 결과",se.source={type:"endpoint",method:G,path:ye,resultKey:de,controllerId:ke,handlerName:_.handler},oe==="list"?se.config={maxRows:20}:oe==="stat"&&(se.config={format:"number",color:"primary"});const De=Fe({kind:"queryForm"});De.title=ne+" 조회",De.source={type:"endpoint",method:G,path:ye,resultKey:de,controllerId:ke,handlerName:_.handler},De.config={endpointHint:`${G} ${ye}`,fields:$e.map(we=>({name:we.name,label:we.name,type:we.type||"string",required:!!we.required,default:we.default!=null?we.default:"",placeholder:K(we)})),submitLabel:"조회",targetWidgetId:se.id},Me.rows=[Be({widths:[12],widgets:[De]}),Be({widths:[12],widgets:[se]})]}else{const se=Fe({kind:oe});se.title=ne,se.source={type:"endpoint",method:G,path:_.fullPath,resultKey:de,controllerId:ke,handlerName:_.handler},oe==="list"?se.config={maxRows:20}:oe==="stat"&&(se.config={format:"number",color:"primary"}),Me.rows=[Be({widths:[12],widgets:[se]})]}m("create",Me),W()}return _e(()=>r.show,A=>{A&&(N(),p.value.length||D())}),(A,_)=>{var G,Z,oe,re,ne,Y,de,$e;const H=Zt("router-link");return a.show?(l(),c("div",{key:0,class:"wizard-backdrop",onMousedown:_[7]||(_[7]=Ke(()=>{},["self","prevent"]))},[e("div",Mo,[e("div",Do,[e("h5",Uo,[_[8]||(_[8]=e("i",{class:"bi bi-magic me-2"},null,-1)),P(o(d(t)("wizard.title")),1)]),e("button",{class:"btn btn-sm btn-link text-secondary",onClick:W},[..._[9]||(_[9]=[e("i",{class:"bi bi-x-lg"},null,-1)])])]),e("div",Oo,[(l(),c(M,null,Q(4,F=>e("div",{key:F,class:ie(["step-item",{active:n.value===F,done:n.value>F}])},[e("span",Fo,o(F),1),e("span",Bo,o([d(t)("screenWizard.k2"),d(t)("screenWizard.k5"),d(t)("screenWizard.k6"),d(t)("screenWizard.k7")][F-1]),1)],2)),64))]),e("div",zo,[n.value===1?(l(),c("div",Wo,[e("div",qo,o(d(t)("wizard.step1")),1),e("div",Ho,[_[10]||(_[10]=e("span",{class:"input-group-text"},[e("i",{class:"bi bi-search"})],-1)),ee(e("input",{"onUpdate:modelValue":_[0]||(_[0]=F=>f.value=F),class:"form-control",placeholder:d(t)("wiz2.searchByNameOrPath")},null,8,Ko),[[ae,f.value]])]),k.value?(l(),c("div",Go,o(k.value),1)):I("",!0),v.value?(l(),c("div",Jo,[_[11]||(_[11]=e("span",{class:"spinner-border spinner-border-sm me-1"},null,-1)),P(o(d(t)("wizard.loading")),1)])):(l(),c("div",Zo,[p.value.length?(l(),c(M,{key:1},[(l(!0),c(M,null,Q(C.value,F=>{var he,ke;return l(),c("label",{key:F.id,class:ie(["ctrl-item",{selected:((he=u.value)==null?void 0:he.id)===F.id}])},[e("input",{type:"radio",checked:((ke=u.value)==null?void 0:ke.id)===F.id,onChange:Me=>L(F)},null,40,ti),e("div",ai,[e("div",si,o(F.name),1),e("div",ri,[e("code",null,o(F.base_path||F.basePath||"-"),1)])])],2)}),128)),C.value.length?I("",!0):(l(),c("div",ni,[_[15]||(_[15]=e("i",{class:"bi bi-search me-1"},null,-1)),P('"'+o(f.value)+'" 로 검색한 결과가 없습니다 ',1)]))],64)):(l(),c("div",Yo,[_[14]||(_[14]=e("div",{class:"empty-icon"},[e("i",{class:"bi bi-collection"})],-1)),e("div",Xo,o(d(t)("wizard.noControllers")),1),e("div",Qo,[P(o(d(t)("wizard.intro")),1),_[12]||(_[12]=e("br",null,null,-1)),P(" "+o(d(t)("screenWizard.k1"))+" ",1),e("strong",null,o(d(t)("screenWizard.k2")),1),P(" "+o(d(t)("screenWizard.k3")),1)]),je(H,{to:{name:"controllers"},class:"btn btn-sm btn-primary",onClick:_[1]||(_[1]=F=>m("close"))},{default:Yt(()=>[_[13]||(_[13]=e("i",{class:"bi bi-arrow-right me-1"},null,-1)),P(o(d(t)("wizard.goControllers")),1)]),_:1}),e("div",ei,o(d(t)("screenWizard.k4")),1)]))]))])):n.value===2?(l(),c("div",oi,[e("div",ii,o(d(t)("wizard.step2")),1),e("div",li,[e("strong",null,o((G=u.value)==null?void 0:G.name),1),P(" "+o(d(t)("wiz2.routesOf")),1)]),(oe=(Z=u.value)==null?void 0:Z.routes)!=null&&oe.length?I("",!0):(l(),c("div",di,o(d(t)("wizard.noRoutesFor")),1)),(l(!0),c(M,null,Q(((re=u.value)==null?void 0:re.routes)||[],F=>{var he,ke;return l(),c("label",{key:F.handler,class:ie(["route-item",{selected:((he=i.value)==null?void 0:he.handler)===F.handler}])},[e("input",{type:"radio",checked:((ke=i.value)==null?void 0:ke.handler)===F.handler,onChange:Me=>R(F)},null,40,ci),e("span",{class:ie(["badge route-method-badge",U(F.method)])},o((F.method||"GET").toUpperCase()),3),e("code",ui,o(F.path||"/"),1),e("span",pi,o(F.handler),1)],2)}),128)),i.value&&S.value?(l(),c("div",mi,[_[16]||(_[16]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),e("strong",null,o(i.value.method),1),P(" 라우트를 선택했습니다. 이 타입은 서버 데이터를 변경할 수 있으며, "+o(d(t)("wiz2.next"))+" 단계에서 실제 호출 시 경고 대화상자가 표시됩니다. ",1)])):I("",!0)])):n.value===3?(l(),c("div",fi,[e("div",vi,o(d(t)("wizard.step3")),1),e("div",bi,[e("span",{class:ie(["badge",U(i.value.method)])},o(i.value.method),3),e("code",gi,o(((ne=b.value)==null?void 0:ne.fullPath)||(((Y=u.value)==null?void 0:Y.base_path)||((de=u.value)==null?void 0:de.basePath)||"")+i.value.path),1)]),g.value?(l(),c("div",hi,[_[17]||(_[17]=e("span",{class:"spinner-border spinner-border-sm me-1"},null,-1)),P(o(d(t)("wiz2.analyzing")),1)])):b.value?(l(),c("div",yi,[b.value.inputs.length?I("",!0):(l(),c("div",ki,o(d(t)("wizard.noInputParams")),1)),(l(!0),c(M,null,Q(b.value.inputs,F=>(l(),c("div",{key:F.name,class:"input-field mb-2"},[e("label",wi,[e("strong",null,o(F.name),1),F.required?(l(),c("span",xi,"*")):I("",!0),e("span",$i,"("+o(F.type)+", "+o(F.source)+")",1)]),F.type==="number"?ee((l(),c("input",{key:0,type:"number",class:"form-control form-control-sm","onUpdate:modelValue":he=>h.value[F.name]=he,placeholder:String(F.default??"")},null,8,_i)),[[ae,h.value[F.name]]]):ee((l(),c("input",{key:1,type:"text",class:"form-control form-control-sm","onUpdate:modelValue":he=>h.value[F.name]=he,placeholder:F.desc||String(F.default??"")},null,8,Ci)),[[ae,h.value[F.name]]]),F.desc?(l(),c("div",Si,o(F.desc),1)):I("",!0)]))),128)),b.value.dependencies?(l(),c("div",Ai,[e("div",Ti,o(d(t)("wiz2.reference")),1),e("div",Pi,[_[18]||(_[18]=P(" Services: ",-1)),e("strong",null,o(b.value.dependencies.services.length),1),_[19]||(_[19]=P(" · SQL files: ",-1)),e("strong",null,o(b.value.dependencies.sqls.length),1),b.value.dependencies.services.length?(l(),c("span",Ei," ("+o(b.value.dependencies.services.map(F=>F.name).join(", "))+") ",1)):I("",!0)])])):I("",!0)])):I("",!0)])):n.value===4?(l(),c("div",Ri,[e("div",Ni,o(d(t)("wizard.step4")),1),e("div",Li,[e("span",{class:ie(["badge",U(i.value.method)])},o(i.value.method),3),e("code",ji,o(($e=b.value)==null?void 0:$e.fullPath),1)]),y.value?(l(),c("div",Oi,[y.value.ok?(l(),c("div",Wi,[e("div",qi,[_[23]||(_[23]=e("i",{class:"bi bi-check-circle me-1"},null,-1)),P(" "+o(d(t)("wiz2.responseOk"))+" ",1),e("code",null,o(y.value.shape),1),y.value.listPath?(l(),c("span",Hi,[_[22]||(_[22]=P(", listPath: ",-1)),e("code",null,o(y.value.listPath),1)])):I("",!0)]),y.value.outputFields.length?(l(),c("div",Ki,[e("div",Gi,"추출된 Output 필드 ("+o(y.value.outputFields.length)+"개)",1),e("div",Ji,[(l(!0),c(M,null,Q(y.value.outputFields,F=>(l(),c("div",{key:F.name,class:"field-tag"},[e("strong",null,o(F.name),1),e("span",Zi,": "+o(F.type),1),F.sample!=null?(l(),c("span",Yi," ≈ "+o(typeof F.sample=="string"&&F.sample.length>24?F.sample.slice(0,24)+"...":F.sample),1)):I("",!0)]))),128))])])):I("",!0),e("details",Xi,[e("summary",Qi,o(d(t)("wiz2.viewRawJson")),1),e("pre",el,[e("code",null,o(JSON.stringify(y.value.sample,null,2).slice(0,2e3)),1)])]),e("button",{class:"btn btn-success w-100",onClick:$},[_[24]||(_[24]=e("i",{class:"bi bi-magic me-1"},null,-1)),P(" "+o(d(t)("wiz2.buildFromThis"))+" (widget: ",1),e("strong",null,o(b.value.suggestedWidget),1),_[25]||(_[25]=P(") ",-1))])])):(l(),c("div",Fi,[e("div",Bi,[_[20]||(_[20]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),P(o(d(t)("wiz2.runFailed")),1)]),e("div",zi,o(y.value.error),1),e("button",{class:"btn btn-sm btn-outline-secondary mt-2",onClick:_[2]||(_[2]=F=>y.value=null)},[_[21]||(_[21]=e("i",{class:"bi bi-arrow-counterclockwise me-1"},null,-1)),P(o(d(t)("wiz2.retry")),1)])]))])):(l(),c("div",Vi,[e("button",{class:ie(["btn btn-primary",{"btn-warning text-dark":S.value}]),disabled:T.value,onClick:x},[T.value?(l(),c("span",Mi)):(l(),c("i",Di)),P(" "+o(S.value?"⚠️ "+i.value.method+d(t)("screenWizard.k8"):d(t)("screenWizard.k9")),1)],10,Ii),e("div",Ui,o(d(t)("wizard.step4Hint")),1)]))])):I("",!0)]),e("div",tl,[n.value>1?(l(),c("button",{key:0,class:"btn btn-outline-secondary btn-sm",onClick:_[3]||(_[3]=F=>n.value=n.value-1)},[_[26]||(_[26]=e("i",{class:"bi bi-arrow-left me-1"},null,-1)),P(o(d(t)("wiz2.prev")),1)])):I("",!0),_[30]||(_[30]=e("span",{class:"ms-auto"},null,-1)),n.value===3&&S.value&&b.value?(l(),c("button",{key:1,type:"button",class:"btn btn-primary btn-sm build-form",onClick:_[4]||(_[4]=F=>$(!0))},o(d(fe)==="ko"?"호출 없이 입력 화면 만들기":"Build form without sending"),1)):I("",!0),n.value<4&&n.value!==3?(l(),c("button",{key:2,class:"btn btn-primary btn-sm",disabled:!O.value,onClick:_[5]||(_[5]=F=>n.value=n.value+1)},[P(o(d(t)("wiz2.next"))+" ",1),_[27]||(_[27]=e("i",{class:"bi bi-arrow-right ms-1"},null,-1))],8,al)):I("",!0),n.value===3&&!b.value?(l(),c("button",{key:3,class:"btn btn-primary btn-sm",disabled:!i.value||g.value,onClick:E},[g.value?(l(),c("span",rl)):I("",!0),P(" "+o(d(t)("wiz2.analyze"))+" ",1),_[28]||(_[28]=e("i",{class:"bi bi-search ms-1"},null,-1))],8,sl)):n.value===3&&b.value?(l(),c("button",{key:4,class:ie(["btn btn-sm",S.value?"btn-outline-secondary":"btn-primary"]),onClick:_[6]||(_[6]=F=>n.value=4)},[P(o(S.value?d(fe)==="ko"?"호출 시험으로":"Test request":d(t)("wiz2.next"))+" ",1),_[29]||(_[29]=e("i",{class:"bi bi-arrow-right ms-1"},null,-1))],2)):I("",!0)])])],32)):I("",!0)}}},ol=Ce(nl,[["__scopeId","data-v-f99ed337"]]),il={class:"d-flex justify-content-between align-items-center mb-3"},ll={class:"mb-1"},dl={class:"badge bg-secondary ms-2"},cl={class:"text-secondary small mb-0"},ul=["disabled"],pl=["disabled"],ml={key:1,class:"card"},fl={class:"card-body text-center py-5 text-secondary"},vl={class:"mb-2"},bl={class:"small"},gl={key:2,class:"card"},hl={class:"table-responsive"},yl={class:"table table-hover mb-0"},kl={class:"table-light"},wl={style:{width:"110px"}},xl={style:{width:"240px"}},$l={class:"text-secondary small"},_l={key:0,class:"d-flex gap-1"},Cl=["onKeyup"],Sl=["onClick","title"],Al=["title"],Tl=["onClick"],Pl={class:"small"},El={class:"small text-secondary"},Rl={class:"small text-secondary"},Nl=["onClick","title"],Ll=["disabled","onClick","title"],jl={class:"btn-group me-1"},Vl=["onClick","disabled","title"],Il=["onClick","disabled","title"],Ml=["onClick","title"],Dl=["onClick","disabled","title"],Ul={key:0,class:"spinner-border spinner-border-sm"},Ol={key:1,class:"bi bi-trash"},Fl={__name:"ScreensTab",setup(a){const{t:s,catalogLabel:t}=Ie();Ct();const r=St(),m=Ge(),{activeId:n,activeProject:p,saving:v}=ot(m),k=z(!1),f=z(!1),u=z(null),i=z(null),g=z(""),b=q(()=>{var R;return((R=p.value)==null?void 0:R.screens)||[]});async function h(R){if(!p.value)return;const E=R.path;let x=2;for(;b.value.some(A=>A.path===R.path);)R.path=E+"-"+x++;const $=[...b.value,R];try{await m.savePatch(n.value,{screens:$})}catch(A){Ne("화면 생성 실패",A)}}async function w(R){if(!p.value)return;const E=R.path;let x=2;for(;b.value.some(A=>A.path===R.path);)R.path=E+"-"+x++;const $=[...b.value,R];try{await m.savePatch(n.value,{screens:$}),r.push({name:"screen-studio",params:{id:n.value,screenId:R.id}})}catch(A){Ne("화면 생성 실패",A)}}const T=(R,E)=>fe.value==="ko"?R:E,y=R=>m.savePatch(n.value,{screens:R});async function V(R){await h(Sn(R,b.value,T(...qe.msgCopy)))}async function C(R){if(Dt(b.value).filter($=>{var A;return((A=$.target)==null?void 0:A.id)===R.id}).length){Ne(T(...qe.msgLinkedScreens),new Error(T(...qe.msgUnlinkReferencesToThisScreenBeforeDeletingIt)));return}if(!await na(R.title,{title:s("screensTab.k21")}))return;u.value=R.id;const x=b.value.filter($=>$.id!==R.id);try{await m.savePatch(n.value,{screens:x})}catch($){Ne("삭제 실패",$)}finally{u.value=null}}function S(R){i.value=R.id,g.value=R.title}function O(){i.value=null,g.value=""}async function U(R){const E=g.value.trim();if(!E){O();return}if(E===R.title){O();return}const x=b.value.map($=>$.id===R.id?{...$,title:E,header:{...$.header||{},title:E}}:$);try{await m.savePatch(n.value,{screens:x})}catch($){Ne("이름 변경 실패",$)}finally{O()}}async function K(R,E){const x=b.value.findIndex(H=>H.id===R.id),$=x+E;if(x<0||$<0||$>=b.value.length)return;const A=[...b.value],[_]=A.splice(x,1);A.splice($,0,_);try{await m.savePatch(n.value,{screens:A})}catch(H){Ne("이동 실패",H)}}function N(R){r.push({name:"screen-studio",params:{id:n.value,screenId:R.id}})}function W(R){return R.kind!=="composite"||!Array.isArray(R.rows)?0:R.rows.reduce((E,x)=>{var $;return E+((($=x.widgets)==null?void 0:$.length)||0)},0)}function D(R){return Array.isArray(R==null?void 0:R.rows)?R.rows.length:0}function L(R){var x;const E=((x=R.header)==null?void 0:x.kind)||"page-title";return t("header",ua(E))}return(R,E)=>(l(),c("div",null,[e("div",il,[e("div",null,[e("h6",ll,[E[5]||(E[5]=e("i",{class:"bi bi-collection me-1"},null,-1)),P(o(d(s)("screensTab.k1"))+" ",1),e("span",dl,o(b.value.length),1)]),e("p",cl,o(d(s)("screensTab.k2")),1)]),je(Cn,{screens:b.value,saving:d(v),save:y},null,8,["screens","saving"]),e("button",{class:"btn btn-outline-primary btn-sm me-2",onClick:E[0]||(E[0]=x=>f.value=!0),disabled:d(v)},[E[6]||(E[6]=e("i",{class:"bi bi-magic me-1"},null,-1)),P(o(d(s)("screensTab.k3")),1)],8,ul),e("button",{class:"btn btn-primary btn-sm",onClick:E[1]||(E[1]=x=>k.value=!0),disabled:d(v)},[E[7]||(E[7]=e("i",{class:"bi bi-plus-lg me-1"},null,-1)),P(o(d(s)("screensTab.k4")),1)],8,pl)]),b.value.length?(l(),Ve(so,{key:0,screens:b.value,saving:d(v),save:y,onEdit:N},null,8,["screens","saving"])):I("",!0),b.value.length===0?(l(),c("div",ml,[e("div",fl,[E[8]||(E[8]=e("i",{class:"bi bi-collection fs-1 d-block mb-3 opacity-50"},null,-1)),e("div",vl,o(d(s)("screensTab.k5")),1),e("div",bl,[P(o(d(s)("screensTab.k6"))+" ",1),e("em",null,o(d(s)("screensTab.k7")),1),P(" "+o(d(s)("screensTab.k8")),1)])])])):(l(),c("div",gl,[e("div",hl,[e("table",yl,[e("thead",kl,[e("tr",null,[E[9]||(E[9]=e("th",{style:{width:"40px"}},"#",-1)),e("th",null,o(d(s)("screensTab.k9")),1),e("th",null,o(d(s)("screensTab.k10")),1),e("th",wl,o(d(s)("screensTab.k11")),1),E[10]||(E[10]=e("th",{style:{width:"90px"}},"Row / Widget",-1)),e("th",xl,o(d(s)("screensTab.k12")),1)])]),e("tbody",null,[(l(!0),c(M,null,Q(b.value,(x,$)=>(l(),c("tr",{key:x.id},[e("td",$l,o($+1),1),e("td",null,[i.value===x.id?(l(),c("div",_l,[ee(e("input",{"onUpdate:modelValue":E[2]||(E[2]=A=>g.value=A),class:"form-control form-control-sm",onKeyup:[Ye(A=>U(x),["enter"]),Ye(O,["escape"])],ref_for:!0,ref:"renameInputEl"},null,40,Cl),[[ae,g.value]]),e("button",{class:"btn btn-sm btn-success",onClick:A=>U(x),title:d(s)("screensTab.k14")},[...E[11]||(E[11]=[e("i",{class:"bi bi-check-lg"},null,-1)])],8,Sl),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:O,title:d(s)("screensTab.k15")},[...E[12]||(E[12]=[e("i",{class:"bi bi-x-lg"},null,-1)])],8,Al)])):(l(),c("a",{key:1,href:"#",class:"text-decoration-none",onClick:Ke(A=>N(x),["prevent"])},[e("strong",null,o(x.title),1)],8,Tl))]),e("td",Pl,[e("code",null,o(x.path),1)]),e("td",El,o(L(x)),1),e("td",Rl,o(D(x))+" / "+o(W(x)),1),e("td",null,[e("button",{class:"btn btn-sm btn-outline-primary me-1",onClick:A=>N(x),title:d(s)("screensTab.k16")},[E[13]||(E[13]=e("i",{class:"bi bi-pencil-square"},null,-1)),P(" "+o(d(s)("screensTab.k13")),1)],8,Nl),e("button",{type:"button",class:"btn btn-sm btn-outline-secondary me-1",disabled:d(v),onClick:A=>V(x),title:T(...d(qe).msgDuplicateScreen)},[E[14]||(E[14]=e("i",{class:"bi bi-copy"},null,-1)),P(" "+o(T(...d(qe).msgCopyVariant)),1)],8,Ll),e("div",jl,[e("button",{class:"btn btn-sm btn-outline-secondary",onClick:A=>K(x,-1),disabled:$===0,title:d(s)("screensTab.k17")},[...E[15]||(E[15]=[e("i",{class:"bi bi-arrow-up"},null,-1)])],8,Vl),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:A=>K(x,1),disabled:$===b.value.length-1,title:d(s)("screensTab.k18")},[...E[16]||(E[16]=[e("i",{class:"bi bi-arrow-down"},null,-1)])],8,Il)]),e("button",{class:"btn btn-sm btn-outline-secondary me-1",onClick:A=>S(x),title:d(s)("screensTab.k19")},[...E[17]||(E[17]=[e("i",{class:"bi bi-pencil"},null,-1)])],8,Ml),e("button",{class:"btn btn-sm btn-outline-danger",onClick:A=>C(x),disabled:u.value===x.id,title:d(s)("screensTab.k20")},[u.value===x.id?(l(),c("span",Ul)):(l(),c("i",Ol))],8,Dl)])]))),128))])])])])),k.value?(l(),Ve(Io,{key:3,onClose:E[3]||(E[3]=x=>k.value=!1),onCreated:h})):I("",!0),je(ol,{show:f.value,onClose:E[4]||(E[4]=x=>f.value=!1),onCreate:w},null,8,["show"])]))}},Oe={msgProjectDefaultsSaved:["프로젝트 기본값을 저장했습니다.","Project defaults saved."],msgSaveAsDefault:["프로젝트 기본값으로 저장","Save as default"],msgPreparingFiles:["소스 준비 중…","Preparing files…"],msgFinishEditingToChangeTheExport:["편집을 마치면 출력 설정을 바꿀 수 있습니다.","Finish editing to change the export."],msgFindFile:["파일 찾기","Find file"]};function tt(a){const s=a==null?void 0:a.onRowClick;return!s||s.action!=="navigate"||!s.target?"":` :row-clickable="true" @row-click="onRowClick_${a.id}"`}function Bl(a,s=[]){const t=[];let r=!1;for(const m of(a==null?void 0:a.rows)||[])for(const n of m.widgets||[]){const p=n==null?void 0:n.onRowClick;if(!p||p.action!=="navigate"||!p.target)continue;r=!0;const v=s.find(u=>u.id===p.target),k=v?ge(We(v)):ge(p.target),f=Object.entries(p.params||{}).filter(([,u])=>u).map(([u,i])=>/^row\.([\w$]+)$/.test(i)?`${u}: row.${/^row\.([\w$]+)$/.exec(i)[1]}`:`${u}: ${JSON.stringify(i)}`);t.push(""),t.push(`/** 화면 디자이너: '${n.title||n.kind}' 행 클릭 → ${(v==null?void 0:v.title)||p.target} */`),t.push(`function onRowClick_${n.id}(row) {`),t.push(`  router.push({ name: '${k}'${f.length?`, params: { ${f.join(", ")} }`:""} });`),t.push("}")}return{needsRouter:r,lines:t}}function zl(a,{resourceCollector:s=new Map,screens:t=[]}={}){var k;const r=Ot(a,s);r.rowClick=Bl(a,t),r.lifecycle=ql(r),r.formFields=new Map;for(const f of(a.rows||[]).flatMap(u=>u.widgets||[]))["formDialog","form","queryForm"].includes(f.kind)&&r.formFields.set(f.id,{name:`formFields${r.formFields.size+1}`,fields:((k=f.config)==null?void 0:k.fields)||[]});const m=Kl(r),n=Hl(r,m),p=Wl(r,n,m);return{path:`src/views/${We(a)}.vue`,content:pa({imports:p,setup:n,template:m,style:Xl}),source:"screen",specId:a.id,kind:"composite"}}function He(a){const s=String((a==null?void 0:a.path)||"/").replace(/\/+$/,"")||"/",t=Array.isArray(a==null?void 0:a.params)?a.params:[];if(!t.length)return(a==null?void 0:a.path)||"/";const r=new Set([...String((a==null?void 0:a.path)||"").matchAll(/(?:^|\/):([A-Za-z_][A-Za-z0-9_]*)\??/g)].map(n=>n[1])),m=t.filter(n=>!r.has(n.name)).map(n=>`:${n.name}${n.required===!1?"?":""}`);return m.length?`${s==="/"?"":s}/${m.join("/")}`:(a==null?void 0:a.path)||"/"}function We(a){if(a.generatedViewName)return a.generatedViewName;const s=gt(ge(a.title||""));if(s.toLowerCase()!=="screen")return s+"View";const t=gt(ge(String(a.path||"").replace(/:/g,"").split("/").filter(Boolean).join("-")));if(t.toLowerCase()!=="screen")return t+"View";const r=String(a.id||"").replace(/[^\w]/g,"").slice(-6)||"Main";return"Screen"+ge(r)+"View"}function Ut(a,s){const t=a.flatMap(m=>(m.rows||[]).flatMap(n=>n.widgets||[])).filter(m=>{var n;return((n=m.source)==null?void 0:n.type)==="endpoint"}),r=m=>["GET","HEAD"].includes(String(m.source.method||"GET").toUpperCase())?/[{:]/.test(m.source.path||"")?2:["list","listPaged"].includes(m.kind)?0:1:3;t.sort((m,n)=>r(m)-r(n)),Ot({rows:[{widgets:t}]},s)}function Ot(a,s){var f;const t=new Map,r=new Map,m=[],n=new Set;let p=0;function v(u,i){let g=lt(u);if(!g)return null;if(i){const h=T=>JSON.stringify([T.method.toUpperCase(),T.endpointPath,T.resultKey||null]),w=[...s.entries()].find(([,T])=>h(T)===h(i));if(w)g=w[0];else if(s.has(g)){const T=ge(i.method.toLowerCase())+ge(i.endpointPath.replace(/[^A-Za-z0-9]+/g,"-").replace(/^-|-$/g,"")),y=g+T;g=y;let V=2;for(;s.has(g);)g=y+V++}}s.has(g)||s.set(g,{key:g,Pascal:ge(g),endpointPath:(i==null?void 0:i.endpointPath)||`/api/${g}s`,method:(i==null?void 0:i.method)||"GET",resultKey:(i==null?void 0:i.resultKey)||null,realtime:!!(i!=null&&i.realtime)&&!!(i!=null&&i.streamPath),streamPath:(i==null?void 0:i.streamPath)||null});const b=s.get(g);return i!=null&&i.realtime&&i.streamPath&&(b.realtime=!0,b.streamPath=i.streamPath),t.set(g,b),g}function k(u){const i={primary:"null",rowsExpr:"[]",loading:"false",error:"''"},g=u.source;if(!g||u.kind==="fileTransfer")return i;if(g.type==="endpoint"){const b=va(g.path||""),h=v(b,{endpointPath:g.path,method:g.method||"GET",resultKey:g.resultKey||null,realtime:g.realtime,streamPath:g.streamPath});if(!h)return i;const w=!!(g.realtime&&g.streamPath);return{storePrefix:h,primary:`${h}CurrentItem`,rowsExpr:`${h}Rows`,loading:`${h}Loading`,error:`${h}Error`,realtime:w,realtimeConnectedExpr:w?`${h}Store.realtimeConnected`:null}}if(g.type==="storeState"){if(!g.resourceKey||!g.stateName)return i;const b=v(g.resourceKey,null);if(!b)return i;const h=`${b}${ge(g.stateName)}`;return{storePrefix:b,primary:h,rowsExpr:`${b}Rows`,loading:`${b}Loading`,error:`${b}Error`}}if(g.type==="storeCompute"){if(!g.resourceKey||!g.stateName)return i;const b=v(g.resourceKey,null);if(!b)return i;const h=`${b}${ge(g.stateName)}`,w=`c${++p}`;return m.push(`const ${w} = computed(() => ${Yl(h,g)});`),{storePrefix:b,primary:w,rowsExpr:h,loading:`${b}Loading`,error:`${b}Error`}}return g.type==="customVar"&&g.varName?{primary:g.varName,rowsExpr:g.varName,loading:"false",error:"''"}:i}for(const u of a.rows||[])for(const i of u.widgets||[])((f=i.source)==null?void 0:f.type)==="endpoint"&&r.set(i.id,k(i));for(const u of a.rows||[])for(const i of u.widgets||[])r.has(i.id)||r.set(i.id,k(i));return{spec:a,usedResources:t,widgetBindings:r,computedDecls:m,exposed:n}}function Wl(a,s,t){var p;const r=[],m=["ref","computed","watch","onMounted","onBeforeUnmount"].filter(v=>new RegExp(`\\b${v}\\s*\\(`).test(s));m.length&&r.push(`import { ${m.join(", ")} } from 'vue';`),(p=a.rowClick)!=null&&p.needsRouter&&r.push("import { useRouter } from 'vue-router';"),s.includes("storeToRefs(")&&r.push("import { storeToRefs } from 'pinia';");for(const[v,k]of a.usedResources)r.push(`import { use${k.Pascal}Store } from '@/stores/${v}Store';`);const n=["StatWidget","ListWidget","ListPagedWidget","DetailWidget","TextWidget","MarkdownWidget","QueryFormWidget","FormDialogWidget","VisualWidget","FileTransferWidget"];for(const v of n)new RegExp(`<${v}\\s`).test(t)&&r.push(`import ${v} from '@/components/widgets/${v}.vue';`);return r}function ql(a){var k;const s=(k=a.spec.params)!=null&&k.length?a.spec.params:ma(a.spec.path),t=f=>(a.spec.rows||[]).flatMap(u=>u.widgets||[]).filter(u=>{var i;return((i=a.widgetBindings.get(u.id))==null?void 0:i.storePrefix)===f}),r=f=>s.some(u=>new RegExp(`(\\{${u.name}\\}|/:${u.name}(?![A-Za-z0-9_]))`).test(f.endpointPath||"")),m=[...a.usedResources].filter(([f])=>t(f).some(u=>!["formDialog","form","button"].includes(u.kind))),n=m.filter(([f,u])=>["GET","HEAD"].includes(u.method.toUpperCase())&&t(f).some(i=>i.kind!=="queryForm")&&(!/[{:]/.test(u.endpointPath)||r(u))),p=m.filter(([,f])=>f.realtime&&["GET","HEAD"].includes(f.method.toUpperCase())).map(([f])=>f),v=(a.spec.rows||[]).some(f=>(f.widgets||[]).some(u=>["formDialog","form"].includes(u.kind)));return{screenParams:s,widgetsFor:t,usesParam:r,autoResources:n,realtimeKeys:p,cleanupKeys:m.map(([f])=>f),refreshAfterSave:v&&n.length>0}}function Hl(a,s){var w,T,y,V,C,S,O,U,K;const t=[];a.searchable&&t.push(`const screenSearch = ref('');
function filterRows(rows) {
  const term = screenSearch.value.trim().toLocaleLowerCase();
  if (!Array.isArray(rows)) return [];
  return term ? rows.filter(row => JSON.stringify(row)?.toLocaleLowerCase().includes(term)) : rows;
}
`);for(const N of(a.spec.rows||[]).flatMap(W=>W.widgets||[])){if(N.kind!=="button"||((w=N.onRowClick)==null?void 0:w.action)==="navigate")continue;const W=(T=a.widgetBindings.get(N.id))==null?void 0:T.storePrefix;if(!W)continue;const D=String(((y=N.source)==null?void 0:y.method)||"GET").toUpperCase(),L=D==="GET"?`${W}Store.fetchList()`:`${W}Store.submitForm(${JSON.stringify(D)}, {})`;t.push(`async function runButton_${N.id}() {
  ${D==="DELETE"?"if (!window.confirm('삭제할까요?')) return;":""}
  try {
    await ${L};
    if (${W}Store.error) window.alert(${W}Store.error);
  } catch (error) {
    window.alert(error.message);
  }
}`)}(V=a.rowClick)!=null&&V.needsRouter&&t.push("const router = useRouter();","");const r=[...(a.spec.customFns||[]).map(N=>N.body),...(a.spec.customVars||[]).map(N=>N.expression),...a.computedDecls].join(`
`),m=s+`
`+r,n=["rows","currentItem","loading","error","total","page","perPage","totalPages"];a.usedResources.size&&t.push("// 화면에 필요한 상태만 Store에서 꺼낸다. storeToRefs는 반응성을 유지한다.");for(const[N,W]of a.usedResources){t.push(`const ${N}Store = use${W.Pascal}Store();`);const D=n.filter(L=>new RegExp(`\\b${N}${ge(L)}\\b`).test(m));if(D.length){t.push("const {");for(const L of D)t.push(`  ${L}: ${N}${ge(L)},`);t.push(`} = storeToRefs(${N}Store);`)}t.push("")}for(const{name:N,fields:W}of a.formFields.values()){t.push("// 폼의 필드 이름은 서버가 받는 파라미터 이름과 맞춘다.");const D=JSON.stringify(W,null,2).replace(/</g,"\\u003c");t.push(`const ${N} = ${D};`,"")}if((C=a.spec.customFns)!=null&&C.length){t.push(""),t.push("// 디자이너에서 추가한 사용자 함수");for(const N of a.spec.customFns){const W=(N.params||[]).join(", "),D=(N.body||"return null;").split(`
`).map(L=>"  "+L).join(`
`);t.push(`function ${N.name}(${W}) {`),t.push(D),t.push("}")}}if((S=a.spec.customVars)!=null&&S.length){t.push(""),t.push("// 다른 상태에서 계산한 화면 값");for(const N of a.spec.customVars)t.push(`const ${N.name} = computed(() => (${N.expression||"null"}));`)}if(a.computedDecls.length){t.push(""),t.push("// 위젯에서 사용하는 계산 값");for(const N of a.computedDecls)t.push(N)}const{screenParams:p,widgetsFor:v,usesParam:k,autoResources:f,realtimeKeys:u,cleanupKeys:i,refreshAfterSave:g}=a.lifecycle,b=f.some(([,N])=>k(N));if(p.length&&(b||/\bprops\b/.test(m))){t.push("// router의 props: true 설정으로 경로 파라미터를 전달받는다."),t.push("const props = defineProps({");for(const N of p)t.push(`  ${N.name}: {`),t.push("    type: [String, Number],"),t.push("    default: null,"),t.push("  },");t.push("});","")}const h=[];for(const[N,W]of f)if(p.length&&k(W)){const D=p.map(L=>`${L.name}: props.${L.name}`).join(", ");t.push("// 같은 상세 화면에서 id만 바뀌는 경우에도 다시 조회한다."),t.push("watch("),t.push(`  () => [${p.map(L=>`props.${L.name}`).join(", ")}],`),t.push("  () => {"),t.push(`    ${N}Store.fetchOne({ ${D} });`),t.push("  },"),t.push("  { immediate: true },"),t.push(");","")}else{const D=v(N).every(E=>["detail","queryForm"].includes(E.kind)),L=v(N).find(E=>E.kind==="listPaged"),R=L?`{ perPage: ${Math.max(1,Number((O=L.config)==null?void 0:O.perPage)||10)} }`:"";h.push(`  ${N}Store.${D?"fetchOne":"fetchList"}(${R});`)}for(const N of u)h.push(`  ${N}Store.subscribeRealtime();`);if(h.length&&(t.push("// 화면이 열리면 조회한다. 조회 오류는 Store의 error 상태에 표시된다."),t.push("onMounted(() => {",...h,"});","")),i.length){t.push("// 화면을 떠나면 진행 중인 조회와 실시간 구독을 정리한다."),t.push("onBeforeUnmount(() => {");for(const N of i)t.push(`  ${N}Store.cancelReads();`);for(const N of u)t.push(`  ${N}Store.unsubscribeRealtime();`);t.push("});","")}if(g){if(t.push("// 저장이 성공한 뒤 현재 화면의 데이터를 갱신한다."),t.push("function refreshData() {"),f.length===1)t.push(`  return ${f[0][0]}Store.refresh();`);else{t.push("  return Promise.all([");for(const[N]of f)t.push(`    ${N}Store.refresh(),`);t.push("  ]);")}t.push("}","")}return(K=(U=a.rowClick)==null?void 0:U.lines)!=null&&K.length&&t.push(...a.rowClick.lines),t.join(`
`).replace(/\n{3,}/g,`

`).trim()}function Kl(a){var r,m,n;const{spec:s}=a;a.searchable=(r=s.rows)==null?void 0:r.some(p=>p.widgets.some(v=>v.kind==="search"));const t=[];if(t.push('<div class="container-fluid py-3">'),s.header&&s.header.kind!=="none"){const p=te(s.header.title||s.title||""),v=te(s.header.subtitle||"");t.push('  <div class="mb-3 pb-2 border-bottom">'),t.push(`    <h2 class="h4 mb-1 fw-semibold">${p}</h2>`),v&&t.push(`    <div class="text-muted small">${v}</div>`),t.push("  </div>")}if(!((m=s.rows)!=null&&m.length))return t.push('  <div class="text-muted text-center py-4">(빈 화면)</div>'),t.push("</div>"),t.join(`
`);for(const p of s.rows){const v=p.style||{},k=v.gap!=null&&v.gap!==16,f=k?"row mb-3":"row g-3 mb-3",u=[];k&&u.push(fa(v.gap)),v.padding&&u.push(`padding: ${v.padding}px`),v.bgColor&&u.push(`background-color: ${v.bgColor}`);const i=u.length?` style="${u.join("; ")}"`:"";t.push(`  <div class="${f}"${i}>`);for(let g=0;g<p.widgets.length;g++){const b=p.widgets[g],h=Tt(p,g),w=a.widgetBindings.get(b.id)||{primary:"null",rowsExpr:"[]",loading:"false",error:"''"},T=Jl(b);t.push(`    <div class="${h}"${T}>`);const y=Zl(b,a.searchable?{...w,rowsExpr:`filterRows(${w.rowsExpr})`}:w,a.usedResources.keys().next().value||null,a.lifecycle.refreshAfterSave,(n=a.formFields.get(b.id))==null?void 0:n.name,a);t.push(...Gl(y).split(`
`).map(V=>"      "+V)),t.push("    </div>")}t.push("  </div>")}return t.push("</div>"),t.join(`
`)}function Gl(a){const s=/^<([A-Z][A-Za-z0-9]*)\s+([\s\S]*?)\s*\/>$/.exec(a);if(!s||a.length<100)return a;const t=s[2].match(/[^\s=]+(?:=(?:"[^"]*"|'[^']*'))?/g)||[];return[`<${s[1]}`,...t.map(r=>"  "+r),"/>"].join(`
`)}function Jl(a){const s=a.style||{},t=[];return s.height&&s.height!=="auto"&&t.push(`min-height: ${s.height}px`),t.length?` style="${t.join("; ")}"`:""}function Zl(a,s,t,r,m,n){var u,i,g;if(a.kind==="fileTransfer")return ba(a);const p=te(a.title||""),v=a.config||{},k=ga(a,{rows:s.rowsExpr,value:s.primary,click:tt(a),state:` :error="${s.error}" :loading="${s.loading}"`});if(k)return k;const f=s.realtime?` :realtime="true" :realtime-connected="${s.realtimeConnectedExpr}"`:"";switch(a.kind){case"search":return ha(a);case"stat":return`<StatWidget label="${p}" :value="${s.primary}" format="${te(v.format||"number")}" color="${te(v.color||"primary")}" />`;case"list":return`<ListWidget title="${p}" ${Array.isArray(v.columns)&&v.columns.length?`:columns="${te(JSON.stringify(v.columns))}"`:""} :rows="${s.rowsExpr}" :loading="${s.loading}" :error="${s.error}" :max-rows="${Number(v.maxRows)||5}"${f}${tt(a)} />`;case"listPaged":{const b=Number(v.perPage)||10,h=/^[A-Za-z_$][\w$]*Rows$/.test(String(s.rowsExpr))?String(s.rowsExpr).replace(/Rows$/,""):null,w=s.storePrefix||h||t;return w?`<ListPagedWidget title="${p}" ${Array.isArray(v.columns)&&v.columns.length?`:columns="${te(JSON.stringify(v.columns))}"`:""} :rows="${s.rowsExpr}" :loading="${s.loading}" :error="${s.error}" :page="${w}Page" :per-page="${w}PerPage" :total-pages="${w}TotalPages" :total="${w}Total" :default-per-page="${b}" @change-page="(p) => ${w}Store.fetchList({ page: p, perPage: ${w}PerPage })"${f}${tt(a)} />`:`<ListPagedWidget title="${p}" ${Array.isArray(v.columns)&&v.columns.length?`:columns="${te(JSON.stringify(v.columns))}"`:""} :rows="${s.rowsExpr}" :default-per-page="${b}" />`}case"detail":return`<DetailWidget title="${p}" :record="${s.primary}" :loading="${s.loading}" :error="${s.error}" />`;case"text":return`<TextWidget label="${p}" :value="${s.primary}" format="${te(v.format||"auto")}" />`;case"queryForm":{const b=s.storePrefix||t,h=m||te(JSON.stringify(v.fields||[])),w=te(v.submitLabel||"조회"),T=v.endpointHint?` endpoint-hint="${te(v.endpointHint)}"`:"",y=b?` @submit="(params) => ${b}Store.fetchOne(params)"`:"";return`<QueryFormWidget title="${p}" :fields="${h}" submit-label="${w}"${T} ${y} />`}case"form":case"formDialog":{const b=s.storePrefix||t,h=m||te(JSON.stringify(v.fields||[])),w=te(v.buttonLabel||"실행"),T=te(v.buttonVariant||"primary"),y=te(v.dialogTitle||a.title||w),V=!!v.confirmBeforeSubmit,C=te(((u=a.source)==null?void 0:u.method)||"POST"),S=((i=a.source)==null?void 0:i.path)||"",O=new Set(Array.from(S.matchAll(/(?:\/:|\{)(\w+)/g),R=>R[1])),U=n.lifecycle.screenParams.filter(({name:R})=>O.has(R)).map(({name:R})=>`${R}: props.${R}`),K=U.length?`{ ...params, ${U.join(", ")} }`:"params",N=/^(PUT|PATCH)$/i.test(C)&&S&&n.spec.rows.flatMap(R=>R.widgets).find(R=>{var E;return R.kind==="detail"&&((E=R.source)==null?void 0:E.path)===S&&/^(GET)$/i.test(R.source.method||"GET")}),W=N&&((g=n.widgetBindings.get(N.id))==null?void 0:g.primary),D=W?` :initial-record="${W}"`:"",L=b?` :submit-action="(params) => ${b}Store.submitForm('${C}', ${K})"`:"";return`<FormDialogWidget${a.kind==="form"?" inline":""} title="${p}" button-label="${w}" button-variant="${T}" dialog-title="${y}" :fields="${h}" :confirm-before-submit="${V}" method="${C}"${D}${L}${r?' @success="refreshData"':""} />`}case"button":{const b=te(a.title||v.label||"버튼").replaceAll("{","&#123;"),h=te(v.variant||"primary"),w=a.onRowClick,T=n.lifecycle.screenParams.length?"props":"{}",y=(w==null?void 0:w.action)==="navigate"&&w.target?` @click="onRowClick_${a.id}(${T})"`:s.storePrefix?` @click="runButton_${a.id}"`:"";return`<button type="button" class="btn btn-${h}"${y}>${b}</button>`}default:return`<!-- unknown widget kind: ${a.kind} -->`}}function Yl(a,s){const t=s.op||"count",r=s.field,m=s.value,n=a+".value",p=k=>String(k).replace(/[^a-zA-Z0-9_$]/g,""),v=k=>{const f=String(k??"");return f==="true"?"true":f==="false"?"false":f!==""&&!isNaN(Number(f))?String(Number(f)):JSON.stringify(f)};switch(t){case"count":return`(${n} || []).length`;case"sum":return r?`(${n} || []).reduce((a, r) => a + Number(r?.${p(r)} || 0), 0)`:"0";case"avg":return r?`((${n} || []).length === 0 ? 0 : (${n} || []).reduce((a, r) => a + Number(r?.${p(r)} || 0), 0) / (${n} || []).length)`:"0";case"min":return r?`Math.min(...((${n} || []).map((r) => Number(r?.${p(r)} || 0))))`:"0";case"max":return r?`Math.max(...((${n} || []).map((r) => Number(r?.${p(r)} || 0))))`:"0";case"filterCount":return r?`(${n} || []).filter((r) => r?.${p(r)} === ${v(m)}).length`:`(${n} || []).length`;case"pluck":return r?`((${n} || {})?.${p(r)})`:n;case"custom":return s.fnName?`${s.fnName}(${n})`:"null";default:return"null"}}const Xl="",Ql=Object.freeze({"@eonasdan/tempus-dominus":"6.10.4","@fortawesome/fontawesome-free":"7.3.1",axios:"1.20.0",bootstrap:"5.3.8","bootstrap-icons":"1.13.1","chart.js":"4.5.1","chartjs-plugin-annotation":"3.1.0",moment:"2.31.0",pinia:"4.0.3",vue:"3.5.43","vue-chartjs":"5.3.4","vue-router":"5.3.1"}),ed=Object.freeze({"@vitejs/plugin-vue":"6.0.9",vite:"8.3.0"}),be=(a,s)=>({path:a,content:s,source:"scaffold"}),wt=a=>String(a).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]);function td(a,s){var m;const t=((m=a.config)==null?void 0:m.cssFramework)==="metronic",r=String(a.name||"generated-app").toLowerCase().replace(/[^a-z0-9._-]+/g,"-").replace(/^[._-]+|[._-]+$/g,"").slice(0,80)||"generated-app";return[be("package.json",JSON.stringify({name:r,version:"0.1.0",private:!0,type:"module",engines:{node:">=22.19.0"},scripts:{dev:"vite",build:"vite build",preview:"vite preview"},dependencies:Ql,devDependencies:ed},null,2)+`
`),be("index.html",`<!DOCTYPE html>
<html lang="${String(s||"ko").startsWith("en")?"en":"ko"}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${wt(a.name||"App")}</title>
${t?`  <!-- Copy your licensed Metronic assets to public/assets, as in WT-frontend. -->
  <link rel="stylesheet" href="%BASE_URL%assets/plugins/global/plugins.bundle.css" />
  <link rel="stylesheet" href="%BASE_URL%assets/css/style.bundle.css" />`:""}
</head>
<body${t?' id="kt_app_body" class="app-default"':""}>
  <div id="app"></div>
  <script type="module" src="/src/main.js"><\/script>
</body>
</html>
`),be("vite.config.js",`import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_');
  const target = env.VITE_API_PROXY_TARGET || '${dt(a)}';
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
${Pt(a)}${Lt(a)}        [proxyPath]: {
          target,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
`),be("jsconfig.json",JSON.stringify({compilerOptions:{baseUrl:".",paths:{"@/*":["./src/*"]}},exclude:["node_modules","dist"]},null,2)+`
`),be(".gitignore",`node_modules/
dist/
.env.local
.env.*.local
*.log
`),be(".env",xt(a)),be(".env.example",xt(a)),be("src/main.js",`import 'bootstrap/dist/css/bootstrap.min.css';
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
`),be("src/App.vue",`<template>
  <AppLayout>
    <RouterView />
  </AppLayout>
</template>

<script setup>
import { RouterView } from 'vue-router';
import AppLayout from '@/components/AppLayout.vue';
<\/script>
`),be("src/assets/base.css",`:root { font-family: "Segoe UI", "Malgun Gothic", sans-serif; color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0; min-width: 320px; }
button, input, select, textarea { font: inherit; }
button:focus-visible, a:focus-visible { outline: 3px solid #93b4fa; outline-offset: 3px; }
`),be("src/assets/main.css",`@import './base.css';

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
`),be("public/assets/README.md",`# Static assets

Keep images, fonts and theme bundles here, matching WT-frontend.
They are served from /assets (or the configured VITE_APP_BASE).

For Metronic, copy your licensed WT-frontend public/assets contents here.
Required CSS: plugins/global/plugins.bundle.css and css/style.bundle.css.
The generator uses Vue for navigation and dialog state; do not add duplicate
Bootstrap, jQuery, charts or unused CDN scripts to index.html.
`),be("src/views/WelcomeView.vue",`<script setup>
// The initial route when the project has no parameter-free screen.
<\/script>

<template><section class="card"><div class="card-body"><h1 class="h5">${wt(a.name||"App")}</h1><p class="text-secondary mb-0">${String(s||"").startsWith("en")?"Choose a screen from the menu.":"메뉴에서 화면을 선택해 주세요."}</p></div></section></template>
`),sd(a,s)]}function xt(a){var m;let s=dt(a),t="/api";const r=String(((m=a.config)==null?void 0:m.apiBaseUrl)||"").trim();if(r)if(/^https?:\/\//i.test(r)){const n=new URL(r);if(n.username||n.password||n.search||n.hash)throw new Error("API URL must not include credentials, query or fragment");s=n.origin,n.pathname!=="/"&&n.pathname!=="/api"&&n.pathname!=="/api/"&&(t=n.origin+n.pathname.replace(/\/$/,""))}else if(/^\/(?!\/)[^\r\n#'"`]*$/.test(r))t=r.replace(/\/$/,"")||"/api";else throw new Error("Use an HTTP(S) server URL or an absolute API path");return`# Public client configuration only; never put secrets in VITE_* variables.
VITE_API_BASE_URL=${t}
VITE_API_PROXY_TARGET=${s}
VITE_API_TIMEOUT=15000
VITE_AUTH_ENABLED=false
VITE_APP_BASE=/
# HTTPS private CA, if required for the Vite proxy: set NODE_EXTRA_CA_CERTS before npm run dev.
${jt(a)}`}function ad(a=[]){const s=a.map(t=>`    {
      path: ${JSON.stringify(He(t))},
      name: ${JSON.stringify(ge(We(t)))},
      props: true,
      component: () => import('../views/${We(t)}.vue'),
    },`);if(!a.some(t=>He(t)==="/")){const t=a.find(r=>!He(r).includes(":"));s.unshift(t?`    { path: '/', redirect: ${JSON.stringify(He(t))} },`:`    {
      path: '/',
      name: 'Welcome',
      component: () => import('../views/WelcomeView.vue'),
    },`)}return be("src/router/index.js",`import { createRouter, createWebHistory } from 'vue-router';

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
`)}function sd(a,s){const r=String(s||"").startsWith("en")?`# ${a.name||"Generated project"}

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
`;return be("README.md",r+Vt(a,s)+Et(a,s))}const ut=new Set(["sidebar-left","sidebar-dark","sidebar-right","sidebar-both","top-and-side"]),pt=new Set(["top-nav","top-and-side","hero-landing"]),mt=new Set(["sidebar-both"]);function rd(a,s="bootstrap"){const t=a||{},r=t.kind||"sidebar-left",m=t.title||{},n=t.sidebar||{},p=t.mainArea||{},v=s==="metronic",k=[];return k.push(nd(r,m,n,p,v)),k.push(dd(m,v,r)),ut.has(r)&&k.push(cd(n,r==="sidebar-dark"||r==="sidebar-both",v)),pt.has(r)&&k.push(ud(n,v,r)),mt.has(r)&&k.push(pd(v)),k.map(f=>({...f,path:f.path.replace("src/layouts/components/","src/components/").replace("src/layouts/","src/components/"),content:f.content.replaceAll("from './components/","from './").replaceAll("<RouterView />","<slot />")}))}function nd(a,s,t,r,m){return m?id(a):od(a,s,t,r)}function od(a,s,t,r){const m=Math.max(160,Math.min(320,Number(t.width)||220)),n=r.bgColor||"#f5f7fa",p=Math.max(0,Math.min(48,Number(r.padding)||16)),v=["AppHeader"];ut.has(a)&&v.push("AppSidebar"),pt.has(a)&&v.push("AppTopNav"),mt.has(a)&&v.push("AppAuxPanel");const k=v.map(i=>`import ${i} from './components/${i}.vue';`).join(`
`);let f;switch(a){case"sidebar-left":case"sidebar-dark":{f=`
    <AppHeader />
    <div class="d-flex flex-grow-1">
      <aside class="border-end flex-shrink-0" style="width: ${m}px;">
        <AppSidebar />
      </aside>
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${p}px;">
        <RouterView />
      </main>
    </div>`;break}case"sidebar-right":{f=`
    <AppHeader />
    <div class="d-flex flex-grow-1">
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${p}px;">
        <RouterView />
      </main>
      <aside class="border-start flex-shrink-0" style="width: ${m}px;">
        <AppSidebar />
      </aside>
    </div>`;break}case"sidebar-both":{const i=Math.round(m*.6);f=`
    <AppHeader />
    <div class="d-flex flex-grow-1">
      <aside class="border-end flex-shrink-0" style="width: ${m}px;">
        <AppSidebar />
      </aside>
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${p}px;">
        <RouterView />
      </main>
      <aside class="border-start flex-shrink-0" style="width: ${i}px;">
        <AppAuxPanel />
      </aside>
    </div>`;break}case"top-nav":{f=`
    <AppTopNav />
    <main class="flex-grow-1" style="background-color: ${n}; padding: ${p}px;">
      <RouterView />
    </main>`;break}case"top-and-side":{f=`
    <AppTopNav />
    <div class="d-flex flex-grow-1">
      <aside class="border-end flex-shrink-0" style="width: ${m}px;">
        <AppSidebar />
      </aside>
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${p}px;">
        <RouterView />
      </main>
    </div>`;break}case"hero-landing":{f=`
    <AppTopNav />
    <main class="flex-grow-1" style="background-color: ${n};">
      <RouterView />
    </main>`;break}case"split-panel":{f=`
    <AppHeader />
    <main class="flex-grow-1 d-flex" style="background-color: ${n}; padding: ${p}px;">
      <RouterView />
    </main>`;break}case"card-grid":{f=`
    <AppHeader />
    <main class="flex-grow-1 container-fluid" style="background-color: ${n}; padding: ${p}px;">
      <RouterView />
    </main>`;break}default:f=`
    <AppHeader />
    <div class="d-flex flex-grow-1">
      <aside class="border-end flex-shrink-0" style="width: ${m}px;">
        <AppSidebar />
      </aside>
      <main class="flex-grow-1" style="background-color: ${n}; padding: ${p}px;">
        <RouterView />
      </main>
    </div>`}return{path:"src/layouts/AppLayout.vue",content:`<script setup>
${k}
<\/script>

<template>
  <div class="d-flex flex-column min-vh-100" data-layout-kind="${a}">${f}
  </div>
</template>
`,source:"scaffold"}}function id(a,s,t,r){const m=["AppHeader"];ut.has(a)&&m.push("AppSidebar"),pt.has(a)&&m.push("AppTopNav"),mt.has(a)&&m.push("AppAuxPanel");const n=m.map(u=>`import ${u} from './components/${u}.vue';`).join(`
`),p=ld(a);let v;switch(a){case"sidebar-left":case"sidebar-dark":v=`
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
      </div>`;break;case"sidebar-right":v=`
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
      </div>`;break;case"sidebar-both":v=`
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
      </div>`;break;case"top-nav":v=`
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
      </div>`;break;case"top-and-side":v=`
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
      </div>`;break;case"hero-landing":v=`
      <AppTopNav />
      <div class="flex-column-fluid" id="kt_app_content">
        <RouterView />
      </div>`;break;case"split-panel":v=`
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
      </div>`;break;case"card-grid":v=`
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
      </div>`;break;default:v=`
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
      </div>`}const k=Object.entries(p).map(([u,i])=>`[${JSON.stringify(u)}, ${JSON.stringify(i)}]`).join(", ");return{path:"src/layouts/AppLayout.vue",content:`<script setup>
// Metronic 은 body 의 data-kt-app-* attribute 조합으로 layout 모양을 결정합니다.
// demo38 의 body 를 참고하여 mount 시점에 적절한 속성을 설정합니다.
import { onMounted, onBeforeUnmount } from 'vue';
${n}

const BODY_ATTRS = [${k}];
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
    <div class="app-page flex-column flex-column-fluid" id="kt_app_page">${v}
    </div>
  </div>
</template>
`,source:"scaffold"}}function ld(a){const s={"data-kt-app-layout":"dark-sidebar","data-kt-app-header-fixed":"true","data-kt-app-header-fixed-mobile":"true","data-kt-app-sidebar-enabled":"true","data-kt-app-sidebar-fixed":"true","data-kt-app-sidebar-hoverable":"true","data-kt-app-sidebar-push-header":"true","data-kt-app-sidebar-push-toolbar":"true","data-kt-app-sidebar-push-footer":"true","data-kt-app-toolbar-enabled":"true"};switch(a){case"sidebar-left":return{...s,"data-kt-app-layout":"light-sidebar"};case"sidebar-dark":return{...s,"data-kt-app-layout":"dark-sidebar"};case"sidebar-right":return{...s,"data-kt-app-layout":"light-sidebar","data-kt-app-sidebar-position":"end"};case"sidebar-both":return{...s,"data-kt-app-layout":"dark-sidebar","data-kt-app-aside-enabled":"true"};case"top-nav":return{"data-kt-app-layout":"dark-header","data-kt-app-header-fixed":"true","data-kt-app-sidebar-enabled":"false","data-kt-app-toolbar-enabled":"true"};case"top-and-side":return{...s,"data-kt-app-layout":"dark-header"};case"hero-landing":return{"data-kt-app-layout":"blank","data-kt-app-sidebar-enabled":"false","data-kt-app-header-fixed":"false"};case"split-panel":return{...s,"data-kt-app-layout":"light-sidebar","data-kt-app-sidebar-enabled":"false"};case"card-grid":return{...s,"data-kt-app-layout":"light-sidebar","data-kt-app-sidebar-enabled":"false"};default:return s}}function dd(a,s,t){const r=a.text||"",m=a.logoUrl||"",n=Math.max(40,Math.min(120,Number(a.height)||60));if(s)return t==="hero-landing"?{path:"src/layouts/components/AppHeader.vue",content:`<script setup><\/script>

<template>
  <div class="landing-header" data-kt-sticky="true" data-kt-sticky-name="landing-header" data-kt-sticky-offset="{default: '200px', lg: '300px'}">
    <div class="container">
      <div class="d-flex align-items-center justify-content-between">
        <div class="d-flex align-items-center flex-equal">
          ${m?`<img alt="logo" src="${te(m)}" class="h-40px" />`:""}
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
        ${m?`<img src="${te(m)}" alt="logo" class="h-40px me-3" />`:""}
        <h3 class="app-header-title m-0 fw-bold">${r}</h3>
      </div>
    </div>
  </div>
</template>
`,source:"scaffold"};const p=a.bgColor||"#ffffff",v=a.fgColor||"#0f172a";return{path:"src/layouts/components/AppHeader.vue",content:`<script setup><\/script>

<template>
  <header class="d-flex align-items-center border-bottom px-3"
          style="height: ${n}px; background-color: ${p}; color: ${v};">
    ${m?`<img src="${te(m)}" alt="logo" class="me-2" style="max-height: ${n-16}px;" />`:""}
    <h1 class="h5 m-0">${r}</h1>
  </header>
</template>
`,source:"scaffold"}}function cd(a,s,t){const r=Array.isArray(a.items)?a.items:[];if(t){const v=r.map(f=>{const u=te(f.label||""),i=te(f.path||"#"),g=f.icon||"bi-circle";return`        <div class="menu-item">
          <RouterLink to="${i}" class="menu-link">
            <span class="menu-icon">
              <i class="bi ${g}"></i>
            </span>
            <span class="menu-title">${u}</span>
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
        <span class="fs-3 fw-bold ${s?"text-white":"text-body"}">${te(a.brand||"App")}</span>
      </RouterLink>
    </div>
    <div class="app-sidebar-menu overflow-hidden flex-column-fluid">
      <div id="kt_app_sidebar_menu_wrapper"
           class="app-sidebar-wrapper hover-scroll-overlay-y my-5">
        <div class="menu menu-column menu-rounded menu-sub-indention px-3">
${v||"          <!-- 메뉴 항목 없음 -->"}
        </div>
      </div>
    </div>
  </div>
</template>
`,source:"scaffold"}}const m=s?"bg-dark text-white":"bg-light",n=r.map(v=>{const k=te(v.label||""),f=te(v.path||"#"),u=v.icon||"bi-file-earmark";return`    <li class="nav-item">
      <RouterLink to="${f}" class="nav-link ${s?"text-white-50":""}">
        <i class="bi ${u} me-2"></i>${k}
      </RouterLink>
    </li>`}).join(`
`);return{path:"src/layouts/components/AppSidebar.vue",content:`<script setup>
import { RouterLink } from 'vue-router';
<\/script>

<template>
  <nav class="d-flex flex-column h-100 ${m} p-2">
    <ul class="nav flex-column">
${n||"      <!-- 메뉴 항목 없음 -->"}
    </ul>
  </nav>
</template>
`,source:"scaffold"}}function ud(a,s,t){const r=Array.isArray(a.items)?a.items:[];if(s)return t==="hero-landing"?{path:"src/layouts/components/AppTopNav.vue",content:`<script setup>
import { RouterLink } from 'vue-router';
<\/script>

<template>
  <div class="landing-menu-wrapper d-flex align-items-center flex-equal flex-lg-end" data-kt-drawer="true" data-kt-drawer-name="landing-menu">
    <div class="menu menu-rounded menu-column menu-lg-row menu-title-gray-500 menu-state-title-primary fw-semibold fs-6" id="kt_landing_menu">
${r.map(u=>{const i=te(u.label||"");return`      <div class="menu-item">
        <RouterLink to="${te(u.path||"#")}" class="menu-link nav-link py-3 px-4 px-xxl-6">
          <span class="menu-title">${i}</span>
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
${r.map(k=>{const f=te(k.label||"");return`      <div class="menu-item">
        <RouterLink to="${te(k.path||"#")}" class="menu-link">
          <span class="menu-title">${f}</span>
        </RouterLink>
      </div>`}).join(`
`)||"      <!-- 메뉴 항목 없음 -->"}
    </div>
  </div>
</template>
`,source:"scaffold"};const m=r.map(p=>{const v=te(p.label||"");return`      <li class="nav-item">
        <RouterLink to="${te(p.path||"#")}" class="nav-link">${v}</RouterLink>
      </li>`}).join(`
`);return t==="hero-landing"?{path:"src/layouts/components/AppTopNav.vue",content:`<script setup>
import { RouterLink } from 'vue-router';
<\/script>

<template>
  <nav class="navbar navbar-expand-lg bg-body-tertiary border-bottom sticky-top">
    <div class="container">
      <div class="navbar-nav d-flex flex-row gap-3">
${m||"        <!-- 메뉴 항목 없음 -->"}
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
${m||"      <!-- 메뉴 항목 없음 -->"}
    </ul>
  </nav>
</template>
`,source:"scaffold"}}function pd(a){return a?{path:"src/layouts/components/AppAuxPanel.vue",content:`<script setup><\/script>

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
`,source:"scaffold"}}const md={loading:"불러오는 중…",noData:"데이터가 없습니다.",noSelection:"선택된 항목이 없습니다.",yes:"예",no:"아니오",done:"완료되었습니다.",confirmProceed:"계속 진행할까요?",configureApi:"API 연결을 설정해 주세요.",live:"실시간",disconnected:"연결 끊김",refreshed:"갱신됨",moreCount:"{n}개 더",totalCount:"총 {n}건",submitQuery:"조회",submitRun:"실행",valueRequired:" 값을 입력하세요.",close:"닫기",cancel:"취소",first:"맨앞",prev:"이전",next:"다음",last:"맨뒤"},fd={loading:"Loading…",noData:"No data.",noSelection:"Nothing selected.",yes:"Yes",no:"No",done:"Done.",confirmProceed:"Go ahead?",configureApi:"Configure the API connection.",live:"Live",disconnected:"Disconnected",refreshed:"Updated",moreCount:"{n} more",totalCount:"{n} total",submitQuery:"Search",submitRun:"Run",valueRequired:" is required.",close:"Close",cancel:"Cancel",first:"First",prev:"Previous",next:"Next",last:"Last"};function vd(a){return String(a||"").startsWith("en")?fd:md}function bd(a){const s=vd(a);return[{path:"src/components/widgets/VisualWidget.vue",content:ya,source:"widget"},{path:"src/components/widgets/StatWidget.vue",content:gd,source:"widget"},{path:"src/components/widgets/ListWidget.vue",content:hd(s),source:"widget"},{path:"src/components/widgets/ListPagedWidget.vue",content:xd(s),source:"widget"},{path:"src/components/widgets/DetailWidget.vue",content:yd(s),source:"widget"},{path:"src/components/widgets/TextWidget.vue",content:kd(s),source:"widget"},{path:"src/components/widgets/MarkdownWidget.vue",content:wd,source:"widget"},{path:"src/components/widgets/QueryFormWidget.vue",content:$d(s),source:"widget"},{path:"src/components/widgets/FormDialogWidget.vue",content:_d(s),source:"widget"}]}const gd=`<script setup>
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
    .filter((k) => first[k] == null || typeof first[k] !== 'object')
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
`,yd=a=>`<script setup>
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
`,kd=a=>`<script setup>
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
`,xd=a=>`<script setup>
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
  realtime: { type: Boolean, default: false },
  realtimeConnected: { type: Boolean, default: false },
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
    .filter((k) => first[k] == null || typeof first[k] !== 'object')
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
    <div v-if="title || realtime" class="card-header d-flex align-items-center flex-wrap">
      <h3 class="card-title fs-6 fw-bold mb-0">{{ title }}</h3>
      <span v-if="!error && (!loading || total > 0)" class="badge bg-secondary ms-2">${a.totalCount.replace("{n}","{{ total }}")}</span>
      <span v-if="realtime" role="status" class="badge ms-2" :class="realtimeConnected ? 'bg-success' : 'bg-secondary'">
        {{ realtimeConnected ? '${a.live}' : '${a.disconnected}' }}
      </span>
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
`,$d=a=>`<script setup>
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
`,_d=a=>`<script setup>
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
      throw new Error('${a.configureApi}');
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
`,Cd=String.raw`import { useEffect, useRef, useState } from 'react';
import { generatePath, useNavigate, useParams } from 'react-router';
import api, { apiUrl, watchChanges, getAccessToken, requestPath, unwrapResponse, resultValue, errorMessage, isCanceled } from '@/api/axios';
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
        const url = apiUrl(safePath(slot.streamPath));
        const stream = getAccessToken() ? watchChanges(url, getAccessToken) : new EventSource(url, { withCredentials: true });
        let timer;
        let wasOffline = false;
        stream.onopen = () => {
          update(key, { connected: true });
          if (wasOffline) refresh(key);
          wasOffline = false;
        };
        stream.onerror = () => { wasOffline = true; update(key, { connected: false }); };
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
`,Td=String.raw`import { lazy, Suspense, useEffect, useRef, useState } from 'react';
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

${ka}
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
`,Rd=String.raw`body { margin: 0; font-family: system-ui, "Malgun Gothic", sans-serif; background: #f4f7fb; color: #172338; }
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
`,le=(a,s,t="scaffold")=>({path:a,content:s,source:t}),Le=a=>JSON.stringify(a,(s,t)=>["__proto__","prototype","constructor"].includes(s)?void 0:t,2).replace(/[<>\u2028\u2029]/g,s=>"\\u"+s.charCodeAt(0).toString(16).padStart(4,"0")),nt=(a,s)=>Object.fromEntries(s.filter(t=>(a==null?void 0:a[t])!=null).map(t=>[t,a[t]])),Ft=a=>JSON.stringify([String(a.method||"GET").toUpperCase(),a.path,a.resultKey||null]),Bt=a=>({method:a.method.toUpperCase(),path:a.endpointPath,resultKey:a.resultKey,...a.realtime&&a.streamPath?{streamPath:a.streamPath}:{}});function Nd(a){const s=new Set;return(a.screens||[]).filter(t=>t.kind==="composite").map((t,r)=>{const m=String(t.path||"/").replace(/\/\{(\w+)\}/g,"/:$1"),n=He({...t,path:m});if(!/^\/(?!\/)/.test(n)||/[\\#\x00-\x1f*]/.test(n)||n.split("/").some(f=>[".",".."].includes(f)))throw new Error("화면 경로를 확인해 주세요. "+n);const p=We(t).replace(/[^A-Za-z0-9_]/g,"").replace(/View$/,"").slice(0,64),v=/^[A-Za-z]/.test(p)?p:"Screen"+r;let k=v+"View";for(let f=2;s.has(k.toLowerCase());f++)k=v+f+"View";return s.add(k.toLowerCase()),{...t,route:n,name:k,id:t.id??"screen"+r}})}function Ld(a,s,t){var k,f;const r=new Map($a(a).map(u=>[u.widgetId,u.name])),m=Object.create(null),n=(a.rows||[]).map((u,i)=>({style:u.style||{},widgets:u.widgets.map((g,b)=>{var T;const h=g.kind==="fileTransfer"?{}:g.source||{};let w;if(h.type==="endpoint"&&h.path&&(w=t.get(Ft(h))),["storeState","storeCompute"].includes(h.type)&&h.resourceKey&&(w=lt(h.resourceKey),s.has(w)||s.set(w,{method:"GET",endpointPath:"/api/"+encodeURIComponent(w)+"s"})),w){const y=m[w]??(m[w]=Bt(s.get(w)));["queryForm","formDialog","form","button","search"].includes(g.kind)||(y.auto=!0),g.kind==="listPaged"&&(y.perPage=Math.max(1,+((T=g.config)==null?void 0:T.perPage)||10))}return{id:g.id??"field-"+i+"-"+b,kind:g.kind,title:g.title||"",key:w,config:g.config||{},style:g.style||{},autoName:r.get(g.id),source:nt(h,["type","stateName","op","value","field","fnName","varName"]),action:nt(g.onRowClick,["action","target","params"])}})})),p=n.flatMap(u=>u.widgets),v=new Map(p.map(u=>[u.id,u]));for(const u of p){const i=m[u.key];if(!["form","formDialog"].includes(u.kind)||!/^(PUT|PATCH)$/.test(i==null?void 0:i.method))continue;const g=p.find(b=>{var h;return b.kind==="detail"&&((h=m[b.key])==null?void 0:h.method)==="GET"&&m[b.key].path===i.path});g&&(u.initialKey=g.key)}for(const u of p){if(u.kind!=="queryForm")continue;const i=v.get(u.config.targetWidgetId);u.key=(i==null?void 0:i.key)||u.key||((k=p.find(g=>g.key&&/^(GET|HEAD)$/.test(m[g.key].method)))==null?void 0:k.key),i&&!i.key&&(i.key=u.key),u.key&&((f=u.config.fields)!=null&&f.some(g=>g.required))&&(m[u.key].queryFields=u.config.fields)}return{title:a.title||"",header:a.header||{kind:"page-title"},rows:n,slots:m,customVars:a.customVars||[],customFns:a.customFns||[]}}function jd(a,s,t){const r=s.rows.map((n,p)=>{const v=n.widgets.map((k,f)=>`        <div className=${Le(Tt(a.rows[p],f))}>
          <Widget screen={screen} widget={rows[${p}].widgets[${f}]} />
        </div>`).join(`
`);return`      <div className="row mb-3" style={rowStyle(rows[${p}].style)}>
${v}
      </div>`}).join(`
`),m=`import { useScreen } from '@/hooks/useScreen';
import { ScreenHeader, Widget, rowStyle } from '@/components/Widgets';

// ${t?"This view maps API inputs to widgets by matching each widget key to a slot.":"이 화면이 사용하는 API와 입력 필드다. 연결은 위젯의 key와 slots의 이름으로 정한다."}
const plan = ${Le(s)};
const { rows } = plan;

export default function ${a.name}() {
  const screen = useScreen(plan);

  return (
    <section className="designer-view">
      <ScreenHeader plan={plan} />
${r||'      <p className="text-secondary">{screen.t("빈 화면", "Empty screen")}</p>'}
    </section>
  );
}
`;return{...le("src/views/"+a.name+".jsx",m,"screen"),specId:a.id,kind:"composite"}}function Vd(a){const s=a.map(t=>`  { ...routes[${Le(String(t.id))}], View: lazy(() => import('../views/${t.name}.jsx')) },`);return le("src/router/index.jsx",`import { lazy, Suspense } from 'react';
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
`,"router")}function Id(a){const s=a.config||{};let t=dt(a),r="/api";const m=String(s.apiBaseUrl||"").trim();if(m){if(!/^(?:https?:\/\/[^/]|\/(?!\/))/i.test(m)||/[\s\\?#'"\x60$\x00-\x1f]/.test(m))throw new Error("API 주소에는 서버 또는 /로 시작하는 경로만 입력해 주세요.");const n=new URL(m,t);if(n.username||n.password)throw new Error("API 주소에 인증 정보를 넣을 수 없습니다.");t=n.origin,r=n.pathname.replace(/\/$/,"")||"/api"}return`# 브라우저에 공개되는 값이다. 비밀번호나 토큰은 기록하지 않는다.
VITE_API_BASE_URL=${r}
VITE_API_PROXY_TARGET=${t}
VITE_API_TIMEOUT=15000
VITE_AUTH_ENABLED=${s.authEnabled===!0}
VITE_APP_BASE=/
${jt(a)}`}function Md(a){return`import { fileURLToPath } from 'node:url';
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
${Pt(a)}${Lt(a)}        [base.startsWith('/') ? base : '/api']: { target, changeOrigin: true, secure: true },
      },
    },
  };
});
`}function Dd(a,s){return(String(s||"ko").startsWith("en")?`# React app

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
`)+Vt(a,s)+Et(a,s)}function Ud(a,s="ko"){var g,b;if(!a)throw new Error("프로젝트가 필요합니다.");a=it(a,s);const t=Nd(a),r=new Map;Ut(t,r);const m=new Map(Array.from(r,([h,w])=>[Ft(Bt(w)),h])),n=Object.fromEntries(t.map(h=>[h.id,{id:h.id,path:h.route,label:h.title}])),p=t.some(h=>h.route==="/")?"/":((g=t.find(h=>!h.route.includes(":")))==null?void 0:g.route)||"/",v=String(a.name||"App"),k=String(s).startsWith("en"),f=((b=a.config)==null?void 0:b.cssFramework)==="metronic",u=Id(a),i={name:v.toLowerCase().replace(/[^a-z0-9._-]+/g,"-").replace(/^[._-]+|[._-]+$/g,"").slice(0,80)||"react-app",version:"0.1.0",private:!0,type:"module",engines:{node:">=22.22.0"},scripts:{dev:"vite",build:"vite build",preview:"vite preview"},dependencies:{react:"19.3.1","react-dom":"19.3.1","react-router":"8.5.4",axios:"1.22.0",bootstrap:"5.3.9","bootstrap-icons":"1.13.2",acorn:"8.19.2","chart.js":"4.5.1","react-markdown":"10.1.0"},devDependencies:{vite:"8.4.2","@vitejs/plugin-react":"6.3.1"}};return[le("package.json",Le(i)+`
`),le(".env",u),le(".env.example",u),le(".gitignore",`node_modules/
dist/
.env.local
.env.*.local
*.log
`),le("vite.config.js",Md(a)),le("jsconfig.json",Le({compilerOptions:{jsx:"react-jsx",baseUrl:".",paths:{"@/*":["./src/*"]}},exclude:["node_modules","dist"]})+`
`),le("README.md",Dd(a,s)),le("public/assets/README.md",`Use this folder for images and fonts. For Metronic, copy your licensed plugins/global/plugins.bundle.css and css/style.bundle.css here.
`),le("index.html",`<!doctype html>
<html lang="${k?"en":"ko"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${te(v).replaceAll("%","&#37;")}</title>
${f?`  <link rel="stylesheet" href="%BASE_URL%assets/plugins/global/plugins.bundle.css" />
  <link rel="stylesheet" href="%BASE_URL%assets/css/style.bundle.css" />
`:""}</head>
<body${f?' id="kt_app_body" class="app-default"':""}>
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
export const appName = ${Le(v)};
export const home = ${Le(p)};
export const layout = ${Le(nt(a.layout,["kind","title","mainArea","sidebar"]))};
export const routes = ${Le(n)};
export const t = (ko, en) => ${k?"en":"ko"};
`),Vd(t),le("src/App.jsx",Pd),le("src/assets/main.css",Rd),le("src/components/Auth.jsx",Ed,"common"),le("src/components/Widgets.jsx",(rt(a)?`import FileTransferWidget from './FileTransferWidget';
`:`const FileTransferWidget = null;
`)+Td,"widget"),...rt(a)?[le("src/components/FileTransferWidget.jsx",wa,"widget"),le("src/api/imageTransfer.js",Rt(s),"common")]:[],le("src/components/Fields.jsx",Ad,"widget"),le("src/hooks/useScreen.js",Cd,"store"),le("src/hooks/expressions.js",Sd,"store"),Mt(a),...It(a),...t.map(h=>jd(h,Ld(h,r,m),k))].sort((h,w)=>h.path.localeCompare(w.path))}function Od(a){const{key:s,endpointPath:t,method:r="GET",resultKey:m=null,realtime:n=!1,streamPath:p=null}=a,v=lt(s),k=String(r).toLowerCase(),f=n&&!!p,u=["post","put","patch"].includes(k)?`api.${k}(url, values, { signal })`:["get","head","delete","options"].includes(k)?`api.${k}(url, {
      params: values,
      signal,
    })`:`api.request({
      url,
      method: ${JSON.stringify(k)},
      params: values,
      signal,
    })`,i=`import { ref, computed, onScopeDispose } from 'vue';
import { defineStore } from 'pinia';
import api, {
  unwrapResponse,
  errorMessage,
  isCanceled,
  requestPath,
  resultValue,${f?`
  apiUrl, getAccessToken, watchChanges,`:""}
} from '@/api/axios';

// 서버 주소와 인증 처리는 공통 Axios 클라이언트에서 담당한다.
const ENDPOINT = ${JSON.stringify(t)};

export const use${ge(s)}Store = defineStore('${v}', () => {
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
    const response = await ${u};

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
      // 쪽을 바꾸는 도중에 알림이 와도 마지막으로 요청한 쪽을 유지한다.
      page: options.page ?? (changesFilter ? 1 : query.value.page ?? page.value),
      perPage: options.perPage ?? query.value.perPage ?? perPage.value,
    };
    lastRead = 'list';

    const { version, signal } = beginRead();

    try {
      const body = await requestData(query.value, signal, { paged: true });

      if (version !== readVersion) {
        return;
      }

      // API가 배열 또는 페이지 정보가 포함된 객체를 반환하는 경우를 처리한다.
      const data = resultValue(body, ${JSON.stringify(m)});
      const list = Array.isArray(data)
        ? data
        : (data?.rows ?? data?.items ?? data?.records ?? data?.data ?? []);

      if (!Array.isArray(list)) {
        throw new Error('목록 응답이 배열이 아닙니다. resultKey를 확인하세요.');
      }

      const meta = Array.isArray(data) ? body : data;

      const count = Math.max(0, Number(meta?.total ?? list.length) || 0);
      const size = Math.max(1, Number(meta?.perPage ?? query.value.perPage) || 10);
      const pages = Math.max(1, Number(meta?.totalPages) || Math.ceil(count / size));
      const requested = Math.max(1, Number(query.value.page) || 1);

      // 마지막 쪽의 모든 행이 삭제됐다면 남아 있는 마지막 쪽을 다시 읽는다.
      if (!list.length && count > 0 && requested > pages) {
        return fetchList({ page: pages, perPage: size });
      }

      rows.value = list;
      currentItem.value = list[0] ?? null;
      total.value = count;
      perPage.value = size;
      totalPages.value = pages;
      page.value = Math.min(pages, Math.max(1, Number(meta?.page) || requested));
      query.value.page = page.value;
      query.value.perPage = size;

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

      const data = resultValue(body, ${JSON.stringify(m)});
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
${f?`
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
      eventSource = getAccessToken()
        ? watchChanges(apiUrl(${JSON.stringify(p)}), getAccessToken)
        : new EventSource(apiUrl(${JSON.stringify(p)}), {
        withCredentials: true,
      });

      const stream = eventSource;
      let reconnecting = false;

      function queueRefresh() {
        if (eventSource !== stream || refreshTimer) {
          return;
        }

        // 짧은 시간에 여러 알림이 도착하면 한 번만 조회한다.
        refreshTimer = setTimeout(() => {
          refreshTimer = null;
          if (eventSource === stream) refresh();
        }, 250);
      }

      stream.addEventListener('change', queueRefresh);
      stream.onopen = () => {
        if (eventSource !== stream) return;
        realtimeConnected.value = true;
        // 최초 조회는 화면에서 한다. 재연결 때만 놓친 변경을 한 번 확인한다.
        if (reconnecting) {
          reconnecting = false;
          queueRefresh();
        }
      };

      stream.onerror = () => {
        if (eventSource !== stream) return;
        realtimeConnected.value = false;
        reconnecting = true;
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
    cancelReads,${f?`

    realtimeConnected,
    subscribeRealtime,
    unsubscribeRealtime,`:""}
  };
});
`;return{path:`src/stores/${v}Store.js`,content:i,source:"store",resourceKey:v}}function Fd(a){return a.map(Od)}function Bd(a,s){var f,u;if(!a)throw new Error("project 가 필요합니다");function t(i){var b;const g=sa((b=a.config)==null?void 0:b.theme);return g?i.map(h=>h.path==="src/assets/main.css"?{...h,content:h.content+g}:h):i}if(((f=a.config)==null?void 0:f.clientFramework)==="react")return t(Ud(a,s));a=it(a,s);const r=[],m=new Map;r.push(...td(a,s)),r.push(...rd(a.layout||{},(u=a.config)==null?void 0:u.cssFramework)),r.push(...bd(s)),rt(a)&&r.push({path:"src/api/imageTransfer.js",content:Rt(s),source:"common"},{path:"src/components/widgets/FileTransferWidget.vue",content:xa(s),source:"widget"}),r.push(Mt(a),...It(a)),r.push(Ea());const n=new Set(["WelcomeView"]),p=(a.screens||[]).filter(i=>i.kind==="composite").map(i=>{const g=We(i);let b=g,h=2;for(;n.has(b);)b=g.replace(/View$/,"")+h+++"View";return n.add(b),{...i,generatedViewName:b}});Ut(p,m);for(const i of p)r.push(zl(i,{resourceCollector:m,screens:p}));if(r.push(ad(p)),m.size>0){const i=[...m.values()];r.push(...Fd(i))}const v=new Map;for(const i of r)v.set(i.path,i);const k=[...v.values()];return k.sort((i,g)=>i.path.localeCompare(g.path)),t(k)}const zt="aidot.screen-designer.fileEdits";function zd(){try{const a=sessionStorage.getItem(zt);if(!a)return{};const s=JSON.parse(a);return s&&typeof s=="object"?s:{}}catch{return{}}}function at(a){try{sessionStorage.setItem(zt,JSON.stringify(a))}catch(s){console.warn("[fileEdits] storage save failed:",s)}}const Wd=Xt("fileEdits",{state:()=>({edits:zd()}),getters:{forProject:a=>s=>a.edits[String(s)]||{}},actions:{get(a,s){const t=this.edits[String(a)];return t?t[s]??null:null},set(a,s,t){const r=String(a);this.edits[r]||(this.edits[r]={}),this.edits[r][s]=t,at(this.edits)},clear(a,s){const t=String(a),r=this.edits[t];r&&(delete r[s],Object.keys(r).length===0&&delete this.edits[t],at(this.edits))},clearAll(a){delete this.edits[String(a)],at(this.edits)},applyTo(a,s){const t=String(a),r=this.edits[t];return r?s.map(m=>r[m.path]!=null?{...m,content:r[m.path],edited:!0}:m):s},listEditedPaths(a){const s=this.edits[String(a)];return new Set(s?Object.keys(s):[])}}}),qd={class:"code-export-panel"},Hd={class:"export-options"},Kd=["disabled"],Gd={key:1,role:"status",class:"small text-secondary"},Jd={key:0,class:"alert alert-warning small"},Zd={class:"export-header d-flex justify-content-between align-items-start mb-3"},Yd={class:"mb-1"},Xd={class:"small text-secondary"},Qd={key:0,class:"text-warning ms-1"},ec={class:"d-flex gap-2"},tc=["title"],ac=["disabled","title"],sc=["disabled"],rc={key:0,class:"spinner-border spinner-border-sm me-1"},nc={key:1,class:"bi bi-file-earmark-zip me-1"},oc={key:1,class:"alert alert-danger small"},ic={key:2,class:"alert alert-danger small"},lc={class:"mt-1 text-secondary"},dc={key:3,class:"export-split"},cc={class:"file-tree"},uc=["placeholder","aria-label"],pc={class:"tree-title d-flex justify-content-between"},mc={class:"code-viewer"},fc={key:0,class:"viewer-empty"},vc={class:"viewer-header"},bc={class:"small flex-grow-1 text-truncate"},gc={class:"badge bg-light text-dark border ms-2"},hc={key:0,class:"badge bg-warning text-dark ms-1"},yc=["title"],kc={class:"viewer-editor-wrap"};function wc(a){return a.endsWith(".vue")?"bi bi-filetype-js text-success":a.endsWith(".js")?"bi bi-filetype-js text-warning":a.endsWith(".json")?"bi bi-filetype-json":a.endsWith(".html")?"bi bi-filetype-html text-danger":a.endsWith(".md")?"bi bi-filetype-md":a.endsWith(".css")?"bi bi-filetype-css text-primary":"bi bi-file-earmark"}const Wt=ea({name:"TreeNode",props:{node:Object,parentPath:String,selected:String,isExpanded:Function,isEdited:Function},emits:["toggle","select"],setup(a,{emit:s}){const{t}=Ie();return()=>{const{node:r,parentPath:m,selected:n,isExpanded:p,isEdited:v}=a;if(r.type==="dir"){const f=m?m+"/"+r.name:r.name,u=p(f),i=Se("button",{class:"tree-dir",onClick:()=>s("toggle",f)},[Se("i",{class:`bi ${u?"bi-folder2-open":"bi-folder"} me-1`}),Se("span",{class:"tree-name"},r.name)]),g=u?Se("div",{class:"tree-children"},r.children.map(b=>Se(Wt,{key:b.type==="file"?b.path:b.name,node:b,parentPath:f,selected:n,isExpanded:p,isEdited:v,onToggle:h=>s("toggle",h),onSelect:h=>s("select",h)}))):null;return Se("div",{class:"tree-dir-wrap"},[i,g])}const k=v(r.path);return Se("button",{class:["tree-file",{selected:n===r.path,edited:k}],onClick:()=>s("select",r.path)},[Se("i",{class:wc(r.name)+" me-1"}),Se("span",{class:"tree-name"},r.name),k?Se("span",{class:"edit-dot ms-auto",title:t("designer.editedMark")},"●"):null])}}}),xc={__name:"CodeExportPanel",props:{project:{type:Object,required:!0}},setup(a){const{t:s}=Ie(),t=a,r=Wd(),m=z([]),n=z(null),p=Ge(),v=Qt(),k=(B,j)=>fe.value==="ko"?B:j,f=q(()=>{var B,j;return{clientFramework:((B=t.project.config)==null?void 0:B.clientFramework)==="react"?"react":"vue",apiTransport:((j=t.project.config)==null?void 0:j.apiTransport)==="bxp"?"bxp":"http"}}),u=z(null),i=q(()=>u.value||f.value),g=q(()=>JSON.stringify(f.value)!==JSON.stringify(i.value)),b=z(!1),h=z(""),w=z(""),T=q(()=>t.project.id),y=q(()=>{const{clientFramework:B,apiTransport:j}=i.value;return B==="vue"&&j==="http"?T.value:[T.value,B,j].join(":")});let V=0,C;function S(B){Y.value||ye.value||(u.value=B,h.value="")}async function O(){try{await p.savePatch(T.value,{config:{...t.project.config,...i.value}}),u.value=null,h.value=k(...Oe.msgProjectDefaultsSaved)}catch(B){h.value=B.message}}async function U(){var J,xe,Pe,Ee;const B=++V;C==null||C.abort(),C=new AbortController;const j={...t.project,config:{...t.project.config,...i.value}};n.value=null,b.value=!0,m.value=[];try{if(Sa(j)){if(!Aa||!v.enterpriseActive)throw Error(k(...Ta.msgBxpUnavailable));const me=await Pa(Ue,C.signal);if(B!==V||!v.enterpriseActive)return;j.bxpSdk=me}const pe=Bd(j,fe.value);if(B!==V)return;m.value=pe,pe.some(me=>me.path===x.value)||(x.value=((J=pe.find(me=>me.path.startsWith("src/views/")&&!me.path.includes("Welcome")))==null?void 0:J.path)||((xe=pe.find(me=>me.path==="README.md"))==null?void 0:xe.path))}catch(pe){B===V&&(n.value=((Ee=(Pe=pe.response)==null?void 0:Pe.data)==null?void 0:Ee.message)||String(pe.message||pe))}finally{B===V&&(b.value=!1)}}Qe(()=>{V++,C==null||C.abort()});const K=q(()=>r.applyTo(y.value,m.value)),N=q(()=>r.listEditedPaths(y.value)),W=q(()=>{const B=new Set(m.value.map(j=>j.path));return[...N.value].filter(j=>!B.has(j))});function D(){const B={projectId:y.value,edits:r.forProject(y.value)},j=URL.createObjectURL(new Blob([JSON.stringify(B,null,2)],{type:"application/json"})),J=document.createElement("a");J.href=j,J.download="screen-designer-edited-files.json",J.click(),setTimeout(()=>URL.revokeObjectURL(j),1e3)}const L=q(()=>R(K.value.filter(B=>B.path.toLowerCase().includes(w.value.trim().toLowerCase()))));function R(B){const j={type:"dir",name:"",children:[]};for(const J of B){const xe=J.path.split("/");let Pe=j;for(let Ee=0;Ee<xe.length-1;Ee++){const pe=xe[Ee];let me=Pe.children.find(ft=>ft.type==="dir"&&ft.name===pe);me||(me={type:"dir",name:pe,children:[]},Pe.children.push(me)),Pe=me}Pe.children.push({type:"file",name:xe[xe.length-1],path:J.path,source:J.source})}return E(j),j}function E(B){if(B.type==="dir"){B.children.sort((j,J)=>j.type!==J.type?j.type==="dir"?-1:1:j.name.localeCompare(J.name));for(const j of B.children)E(j)}}const x=z(null),$=z(new Set(["","src","src/assets","src/views","src/stores","src/components","src/api","src/router"]));function A(B){$.value.has(B)?$.value.delete(B):$.value.add(B),$.value=new Set($.value)}function _(B){return!!w.value||$.value.has(B)}function H(B){return N.value.has(B)}async function G(B){Y.value&&de.value!==ne(Y.value)&&de.value!==r.get(y.value,Y.value)&&!await Ze({title:s("designer.unsavedEdits"),message:`편집 중인 변경사항이 있습니다.
저장 없이 이동할까요?`,detail:`편집 중: ${Y.value}`,confirmText:"이동",cancelText:"계속 편집",variant:"danger"})||(x.value=B,Y.value=null,de.value="")}const Z=q(()=>K.value.find(B=>B.path===x.value)||null);function oe(B){if(!B)return"javascript";const j=B.toLowerCase();return j.endsWith(".jsx")?"jsx":j.endsWith(".sql")?"sql":"javascript"}const re=q(()=>{var B;return oe((B=Z.value)==null?void 0:B.path)});function ne(B){const j=m.value.find(J=>J.path===B);return(j==null?void 0:j.content)||""}const Y=z(null),de=z("");function $e(){Z.value&&(Y.value=Z.value.path,de.value=Z.value.content)}function F(){Y.value&&(r.set(y.value,Y.value,de.value),Y.value=null,de.value="")}function he(){Y.value=null,de.value=""}async function ke(){Z.value&&await Ze({title:s("codeExportPanel.k15"),message:s("codeExportPanel.k16"),detail:Z.value.path,confirmText:s("codeExportPanel.k17"),variant:"danger"})&&r.clear(y.value,Z.value.path)}async function Me(){N.value.size&&await Ze({title:s("designer.resetEdits"),message:`이 프로젝트의 편집 ${N.value.size}개를 모두 초기화할까요?`,detail:"되돌릴 수 없습니다.",confirmText:"초기화",variant:"danger"})&&(r.clearAll(y.value),Y.value=null,de.value="")}const ye=z(!1),se=z(null);async function De(){var B;if(!(ye.value||Y.value||b.value)){ye.value=!0,se.value=null;try{if(i.value.apiTransport==="bxp"&&await U(),!K.value.length||n.value)return;const j=V,J=await we(),xe=new J;for(const me of K.value)xe.file(me.path,me.content);const Pe=await xe.generateAsync({type:"blob",compression:"DEFLATE"});if(j!==V||i.value.apiTransport==="bxp"&&!v.enterpriseActive)return;const Ee=URL.createObjectURL(Pe),pe=document.createElement("a");pe.href=Ee,pe.download=Te([(B=t.project)==null?void 0:B.name,i.value.clientFramework,i.value.apiTransport].join("-")),document.body.appendChild(pe),pe.click(),document.body.removeChild(pe),URL.revokeObjectURL(Ee)}catch(j){se.value=String(j.message||j)}finally{ye.value=!1}}}async function we(){const B=await ta(()=>import("./jszip.min-DvbXqdIg.js").then(j=>j.j),[]);return B.default||B}function Te(B){const j=String(B||"project").replace(/[^a-zA-Z0-9가-힣_\-]/g,"_").slice(0,40)||"project",J=new Date,xe=[J.getFullYear(),String(J.getMonth()+1).padStart(2,"0"),String(J.getDate()).padStart(2,"0"),"-",String(J.getHours()).padStart(2,"0"),String(J.getMinutes()).padStart(2,"0"),String(J.getSeconds()).padStart(2,"0")].join("");return`${j}-${xe}.zip`}_e([T,()=>v.enterpriseActive],([B],[j])=>{B!==j&&(u.value=null),Y.value=null,de.value="",h.value="",w.value=""},{flush:"sync"}),_e([()=>t.project,i,fe,()=>v.enterpriseActive],U,{deep:!0,immediate:!0});const qt=q(()=>K.value.reduce((B,j)=>B+new Blob([j.content||""]).size,0));return(B,j)=>(l(),c("div",qd,[e("section",Hd,[je(_a,{options:i.value,disabled:!!Y.value||ye.value||d(p).saving,onChange:S},null,8,["options","disabled"]),g.value?(l(),c("button",{key:0,type:"button",class:"btn btn-sm btn-outline-primary",disabled:b.value||!!Y.value||!!n.value||d(p).saving,onClick:O},o(k(...d(Oe).msgSaveAsDefault)),9,Kd)):I("",!0),h.value||b.value||Y.value?(l(),c("span",Gd,o(b.value?k(...d(Oe).msgPreparingFiles):Y.value?k(...d(Oe).msgFinishEditingToChangeTheExport):h.value),1)):I("",!0)]),W.value.length?(l(),c("div",Jd,[P(o(d(fe).startsWith("en")?"Some edited file paths changed. Back up your edits and move them to the new files.":"구조 변경으로 경로가 달라진 편집 파일이 있습니다. 편집본을 백업한 뒤 새 파일에 옮겨 주세요.")+" ",1),(l(!0),c(M,null,Q(W.value,J=>(l(),c("div",{key:J},[e("code",null,o(J),1)]))),128))])):I("",!0),e("div",Zd,[e("div",null,[e("h6",Yd,[j[2]||(j[2]=e("i",{class:"bi bi-download me-1"},null,-1)),P(o(d(s)("codeExportPanel.k1")),1)]),e("div",Xd,[P(o(d(s)("codeExportPanel.k2")),1),e("strong",null,o(K.value.length),1),P(" "+o(d(s)("designer.fileCount").replace("{n}",""))+" · "+o((qt.value/1024).toFixed(1))+" KB) ",1),N.value.size>0?(l(),c("span",Qd,[j[3]||(j[3]=P(" · ",-1)),j[4]||(j[4]=e("i",{class:"bi bi-pencil-fill"},null,-1)),P(" "+o(d(s)("designer.editedCount").replace("{n}",N.value.size)),1)])):I("",!0)])]),e("div",ec,[N.value.size?(l(),c("button",{key:0,class:"btn btn-sm btn-outline-secondary",onClick:D},o(d(fe).startsWith("en")?"Back up edits":"편집본 백업"),1)):I("",!0),N.value.size>0?(l(),c("button",{key:1,class:"btn btn-sm btn-outline-danger",onClick:Me,title:d(s)("codeExportPanel.k12")},[j[5]||(j[5]=e("i",{class:"bi bi-arrow-counterclockwise"},null,-1)),P(" "+o(d(s)("codeExportPanel.k3")),1)],8,tc)):I("",!0),e("button",{class:"btn btn-sm btn-outline-secondary",onClick:U,disabled:b.value||!!Y.value||ye.value,title:d(s)("codeExportPanel.k13")},[j[6]||(j[6]=e("i",{class:"bi bi-arrow-clockwise"},null,-1)),P(" "+o(d(s)("codeExportPanel.k4")),1)],8,ac),e("button",{class:"btn btn-sm btn-primary",onClick:De,disabled:!!Y.value||b.value||ye.value||K.value.length===0},[ye.value?(l(),c("span",rc)):(l(),c("i",nc)),P(" "+o(d(s)("codeExportPanel.k5")),1)],8,sc)])]),n.value?(l(),c("div",oc,[j[7]||(j[7]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),P(o(d(s)("designer.genFailed"))+": "+o(n.value),1)])):I("",!0),se.value?(l(),c("div",ic,[j[8]||(j[8]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),P(o(d(s)("designer.downloadFailed"))+": "+o(se.value)+" ",1),e("div",lc,o(d(s)("codeExportPanel.k6")),1)])):I("",!0),n.value?I("",!0):(l(),c("div",dc,[e("div",cc,[ee(e("input",{"onUpdate:modelValue":j[0]||(j[0]=J=>w.value=J),type:"search",class:"form-control form-control-sm mb-2",placeholder:k(...d(Oe).msgFindFile),"aria-label":k(...d(Oe).msgFindFile)},null,8,uc),[[ae,w.value]]),e("div",pc,[e("span",null,o(d(s)("designer.files"))+" ("+o(K.value.length)+")",1)]),(l(!0),c(M,null,Q(L.value.children,J=>(l(),Ve(d(Wt),{key:J.type==="file"?J.path:J.name,node:J,"parent-path":"",selected:x.value,"is-expanded":_,"is-edited":H,onToggle:A,onSelect:G},null,8,["node","selected"]))),128))]),e("div",mc,[Z.value?(l(),c(M,{key:1},[e("div",vc,[e("code",bc,o(Z.value.path),1),e("span",gc,o(Z.value.source),1),H(Z.value.path)?(l(),c("span",hc,[j[10]||(j[10]=e("i",{class:"bi bi-pencil-fill"},null,-1)),P(" "+o(d(s)("codeExportPanel.k8")),1)])):I("",!0),Y.value?(l(),c(M,{key:2},[e("button",{class:"btn btn-sm btn-success ms-2",onClick:F},[j[13]||(j[13]=e("i",{class:"bi bi-check-lg"},null,-1)),P(" "+o(d(s)("codeExportPanel.k10")),1)]),e("button",{class:"btn btn-sm btn-outline-secondary ms-1",onClick:he},[j[14]||(j[14]=e("i",{class:"bi bi-x-lg"},null,-1)),P(" "+o(d(s)("codeExportPanel.k11")),1)])],64)):(l(),c(M,{key:1},[d(Ca)(Z.value.path)?I("",!0):(l(),c("button",{key:0,class:"btn btn-sm btn-outline-primary ms-2",onClick:$e},[j[11]||(j[11]=e("i",{class:"bi bi-pencil"},null,-1)),P(" "+o(d(s)("codeExportPanel.k9")),1)])),H(Z.value.path)?(l(),c("button",{key:1,class:"btn btn-sm btn-outline-secondary ms-1",onClick:ke,title:d(s)("codeExportPanel.k14")},[...j[12]||(j[12]=[e("i",{class:"bi bi-arrow-counterclockwise"},null,-1)])],8,yc)):I("",!0)],64))]),e("div",kc,[Y.value?(l(),Ve(ht,{key:1,modelValue:de.value,"onUpdate:modelValue":j[1]||(j[1]=J=>de.value=J),language:re.value,readonly:!1},null,8,["modelValue","language"])):(l(),Ve(ht,{key:0,"model-value":Z.value.content,language:re.value,readonly:!0},null,8,["model-value","language"]))])],64)):(l(),c("div",fc,[j[9]||(j[9]=e("i",{class:"bi bi-file-earmark-code fs-1 d-block mb-2 opacity-50"},null,-1)),P(" "+o(d(s)("codeExportPanel.k7")),1)]))])]))]))}},$c=Ce(xc,[["__scopeId","data-v-87e33744"]]),_c={class:"container-fluid py-3"},Cc={class:"d-flex justify-content-between align-items-center mb-3"},Sc={class:"d-flex align-items-center gap-2"},Ac=["title"],Tc={class:"mb-0"},Pc={key:0,class:"text-secondary"},Ec={key:1},Rc={key:2,class:"text-secondary"},Nc={key:0,class:"small text-secondary"},Lc={key:0},jc={class:"ms-2"},Vc={key:0,class:"opacity-75"},Ic={key:1,class:"small text-secondary"},Mc={key:0,class:"d-flex align-items-center gap-2"},Dc={key:0},Uc={key:1},Oc={class:"text-secondary"},Fc={key:2,class:"text-secondary"},Bc=["disabled","title"],zc={key:0,class:"alert alert-danger small"},Wc={class:"nav nav-tabs mb-3"},qc={class:"nav-item"},Hc={class:"nav-item"},Kc={class:"nav-item"},Gc={class:"nav-item"},Jc={key:1},Zc={key:0,class:"card"},Yc={class:"card-body text-center py-5 text-secondary"},Xc={key:2},Qc={key:0,class:"card"},eu={class:"card-body text-center py-5 text-secondary"},tu={key:3},au={key:0,class:"card"},su={class:"card-body text-center py-5 text-secondary"},ru={key:4},nu={key:0,class:"card"},ou={class:"card-body text-center py-5 text-secondary"},iu={__name:"ProjectEditorView",setup(a){const s=Gt(),{t}=Ie(),r=Ct(),m=St(),n=Ge(),{activeProject:p,loading:v,error:k,saving:f}=ot(n),u=["layout","screens","preview","export"];function i(){const V=r.query.tab;return typeof V=="string"&&u.includes(V)?V:"layout"}const g=z(i());_e(g,V=>{r.query.tab!==V&&m.replace({query:V==="layout"?{}:{...r.query,tab:V}})}),_e(()=>r.query.tab,()=>{const V=i();V!==g.value&&(g.value=V)});const b=z(null);_e(f,(V,C)=>{C===!0&&V===!1&&(b.value=new Date)});const h=q(()=>f.value?"저장 중…":b.value?t("designer.allAutoSaved"):t("designer.autoSavedHint"));async function w(){var C;const V=r.params.id;if(V)try{await n.loadById(V)}catch(S){((C=S.response)==null?void 0:C.status)===404&&(Ne("존재하지 않는 프로젝트입니다","목록으로 돌아갑니다."),m.replace({name:"screen-projects"}))}}_t(w),_e(()=>r.params.id,w),Qe(()=>n.clearActive());function T(){m.push({name:"screen-projects"})}async function y(){var C,S,O;if(!p.value){Ht("저장할 수 없습니다","프로젝트가 아직 로드되지 않았습니다.");return}const V=p.value;console.log("[ProjectEditor] saveNow → PUT /api/admin/screen-projects/"+V.id,{name:V.name,screensCount:(V.screens||[]).length});try{const U=await n.savePatch(V.id,{name:V.name,description:V.description,config:V.config,layout:V.layout,screens:V.screens,vars:V.vars});b.value=new Date,console.log("[ProjectEditor] saveNow ✓ updated id="+((U==null?void 0:U.id)??V.id)),Kt("저장되었습니다",`${V.name} · ID ${V.id} · ${s.time(b.value)}`)}catch(U){const K=(C=U.response)==null?void 0:C.status,N=((O=(S=U.response)==null?void 0:S.data)==null?void 0:O.message)||U.message;console.error("[ProjectEditor] saveNow ✗",K,N),Ne(`저장 실패 (HTTP ${K||"?"})`,N)}}return(V,C)=>(l(),c("div",_c,[e("div",Cc,[e("div",Sc,[e("button",{class:"btn btn-sm btn-outline-secondary",onClick:T,title:d(t)("projectEditor.k12")},[...C[4]||(C[4]=[e("i",{class:"bi bi-arrow-left"},null,-1)])],8,Ac),e("div",null,[e("h5",Tc,[C[6]||(C[6]=e("i",{class:"bi bi-easel2 me-2"},null,-1)),d(v)&&!d(p)?(l(),c("span",Pc,[C[5]||(C[5]=e("span",{class:"spinner-border spinner-border-sm me-2"},null,-1)),P(o(d(t)("projectEditor.k1")),1)])):d(p)?(l(),c("span",Ec,o(d(p).name),1)):(l(),c("span",Rc,o(d(t)("projectEditor.k2")),1))]),d(p)?(l(),c("div",Nc,[d(p).description?(l(),c("span",Lc,o(d(p).description)+" · ",1)):I("",!0),C[7]||(C[7]=P(" Project ID: ",-1)),e("code",null,o(d(p).id),1),e("span",jc,[e("i",{class:ie(["bi",d(f)?"bi-arrow-repeat":"bi-check-circle"])},null,2),P(" "+o(h.value)+" ",1),b.value?(l(),c("span",Vc," ("+o(d(s).time(b.value))+") ",1)):I("",!0)])])):(l(),c("div",Ic,[C[8]||(C[8]=P(" Project ID: ",-1)),e("code",null,o(d(r).params.id),1)]))])]),d(p)?(l(),c("div",Mc,[e("span",{class:ie(["small save-indicator",{saving:d(f),"just-saved":b.value&&!d(f)}])},[d(f)?(l(),c("span",Dc,[C[9]||(C[9]=e("span",{class:"spinner-border spinner-border-sm me-1"},null,-1)),P(o(d(t)("projectEditor.k3")),1)])):b.value?(l(),c("span",Uc,[C[10]||(C[10]=e("i",{class:"bi bi-check-circle-fill me-1 text-success"},null,-1)),P(" "+o(d(t)("projectEditor.k4"))+" ",1),e("span",Oc,"("+o(d(s).time(b.value))+")",1)])):(l(),c("span",Fc,[C[11]||(C[11]=e("i",{class:"bi bi-cloud me-1"},null,-1)),P(o(d(t)("projectEditor.k5")),1)]))],2),e("button",{class:"btn btn-sm btn-outline-primary",onClick:y,disabled:d(f),title:d(t)("projectEditor.k6")},[C[12]||(C[12]=e("i",{class:"bi bi-save me-1"},null,-1)),P(o(d(t)("projectEditor.k6")),1)],8,Bc)])):I("",!0)]),d(k)?(l(),c("div",zc,[C[13]||(C[13]=e("i",{class:"bi bi-exclamation-triangle me-1"},null,-1)),P(o(d(k)),1)])):I("",!0),e("ul",Wc,[e("li",qc,[e("button",{class:ie(["nav-link",{active:g.value==="layout"}]),onClick:C[0]||(C[0]=S=>g.value="layout")},[C[14]||(C[14]=e("i",{class:"bi bi-layout-sidebar me-1"},null,-1)),P(o(d(t)("projectEditor.k7")),1)],2)]),e("li",Hc,[e("button",{class:ie(["nav-link",{active:g.value==="screens"}]),onClick:C[1]||(C[1]=S=>g.value="screens")},[C[15]||(C[15]=e("i",{class:"bi bi-collection me-1"},null,-1)),P(o(d(t)("projectEditor.k8")),1)],2)]),e("li",Kc,[e("button",{class:ie(["nav-link",{active:g.value==="preview"}]),onClick:C[2]||(C[2]=S=>g.value="preview")},[C[16]||(C[16]=e("i",{class:"bi bi-eye me-1"},null,-1)),P(o(d(t)("projectEditor.k9")),1)],2)]),e("li",Gc,[e("button",{class:ie(["nav-link",{active:g.value==="export"}]),onClick:C[3]||(C[3]=S=>g.value="export")},[C[17]||(C[17]=e("i",{class:"bi bi-download me-1"},null,-1)),P(o(d(t)("projectEditor.k10")),1)],2)])]),g.value==="layout"?(l(),c("div",Jc,[d(p)?(l(),c(M,{key:1},[je(Ba,{project:d(p)},null,8,["project"]),je(an)],64)):(l(),c("div",Zc,[e("div",Yc,[C[18]||(C[18]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),P(o(d(t)("projectEditor.k11")),1)])]))])):I("",!0),g.value==="screens"?(l(),c("div",Xc,[d(p)?(l(),Ve(Fl,{key:1})):(l(),c("div",Qc,[e("div",eu,[C[19]||(C[19]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),P(o(d(t)("projectEditor.k11")),1)])]))])):I("",!0),g.value==="preview"?(l(),c("div",tu,[d(p)?(l(),Ve(ra,{key:1,project:d(p)},null,8,["project"])):(l(),c("div",au,[e("div",su,[C[20]||(C[20]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),P(o(d(t)("projectEditor.k11")),1)])]))])):I("",!0),g.value==="export"?(l(),c("div",ru,[d(p)?(l(),Ve($c,{key:1,project:d(p)},null,8,["project"])):(l(),c("div",nu,[e("div",ou,[C[21]||(C[21]=e("div",{class:"spinner-border spinner-border-sm me-2"},null,-1)),P(o(d(t)("projectEditor.k11")),1)])]))])):I("",!0)]))}},$u=Ce(iu,[["__scopeId","data-v-c81d52bc"]]);export{$u as default};
