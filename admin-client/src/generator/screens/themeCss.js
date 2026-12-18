const base = {brand:'#164ba8',background:'#f3f6fb',surface:'#ffffff',text:'#142848',radius:12};
export function readTheme(theme) {
  const out={...base};
  for (const key of ['brand','background','surface','text']){
    const color=theme?.[key];
    if(typeof color==='string' && /^#[a-f0-9]{6}$/i.test(color))out[key]=color;
  }
  if(Number.isInteger(theme?.radius))out.radius=Math.max(0,Math.min(32,theme.radius));
  return out;
}
export function ink(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255)
    .map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
  return r*.2126+g*.7152+b*.0722;
}
export function contrast(a,b){
  const colors=[ink(a),ink(b)].sort((x,y)=>x-y);
  return (colors[1]+.05)/(colors[0]+.05);
}
export function themeCss(value){
  if(!value?.brand)return '';
  const {brand,background,surface,text,radius}=readTheme(value);
  const onBrand=ink(brand)>.179?'#000':'#fff';
  return `
/* 프로젝트 테마 · 버튼과 화면, 카드에 같은 기준을 적용합니다. */
:root, [data-bs-theme="light"] {
  --bs-primary: ${brand};
  --bs-body-color: ${text};
  --bs-body-bg: ${surface};
  --bs-border-radius: ${radius}px;
}
body, .app-main, main { background-color: ${background} !important; color: ${text}; }
.card, .list-group-item { background-color: ${surface}; color: ${text}; border-radius: ${radius}px; }
.btn-primary {
  --bs-btn-bg: ${brand};
  --bs-btn-border-color: ${brand};
  --bs-btn-color: ${onBrand};
  --bs-btn-hover-bg: color-mix(in srgb, ${brand} 88%, ${onBrand==='#fff'?'black':'white'});
  --bs-btn-hover-color: ${onBrand};
  --bs-btn-hover-border-color: ${brand};
}
`;
}

