import { CAREERS } from './content.mjs';
import { moneyText } from './units.mjs';
import { escapeHtml as h } from './ui.mjs';
import { memoryView, paintMemory } from './keepsakes.mjs';

const cash = n=>moneyText(n/500);
const job = id=>CAREERS[id]?.title ?? '직업 없음';
function picture(m,avatar,life) {
  const retired=life.path.retired!=null && m.age>=life.path.retired;
  const family=/^(child|marry|rel-partner|rel-child|legacy-)/.test(m.choiceId);
  const kind=m.kind || (m.age<3?'newborn':m.age<19?'child':family?'family':
    retired || m.choiceId==='retire'?'retire':m.career?'work':'home');
  return {...m,avatar,kind};
}
function facts(d) {
  return [['평생 평균 행복',d.average+'점'],['가계 총수입',cash(d.income)],['최고 자산 · '+d.peak[0]+'살',cash(d.peak[3])],
    ['내가 한 선택',d.choices+'번'],...[[d.best,'가장 행복했던 시기'],[d.hardest,'가장 힘들었던 시기']]
    .filter(([span])=>span).map(([s,t])=>[t,s.start+'~'+s.end+'살'])];
}
const lines = (points,width,height)=>[1,2,3].map((k,i)=>{
  const max=Math.max(i===2?1:100,...points.map(p=>p[k]));
  return {color:['#257a69','#c95b43','#5863ac'][i], coords:points.map((p,j)=>
    [Math.round(j*width/Math.max(1,points.length-1)),Math.round((1-p[k]/max)*height)])};
});
function chart(points) {
  if(!points.length) return '';
  return `<section><h3>해마다 남긴 발자국</h3><small>건강 · 행복은 100점, 자산은 평생 최고액 기준</small>
    <svg viewBox="0 0 360 106" aria-hidden="true"><path d="M0 3H360M0 53H360M0 103H360" stroke="#ddd6bf"/>
    <g transform="translate(0 3)">${lines(points,360,100).map(l=>`<polyline points="${l.coords.join(' ')}" fill="none" stroke="${l.color}" stroke-width="2"/>`).join('')}
    <path data-cursor stroke="#3e3441" d="M0 0V100" stroke-dasharray="3 2"/></g></svg>
    <input aria-label="기록을 볼 나이" type="range" min="0" max="${points.length-1}" value="${points.length-1}"><output></output></section>`;
}

function save(life,avatar,name) {
  const {story:s,ledger:d}=life.end;
  const canvas=document.createElement('canvas');
  canvas.width=960; canvas.height=1770;
  const c=canvas.getContext('2d');
  const block=(x,y,w,height,color)=>{c.fillStyle=color;c.fillRect(x,y,w,height);};
  const label=(text,x,y,size,color='#213b38',max=840)=>{
    c.font=`bold ${size}px sans-serif`; c.fillStyle=color;c.fillText(text,x,y,max);
  };
  block(0,0,960,1770,'#f9f2dd');
  block(0,0,960,184,'#193748');
  label(`100년   /   ${name}   ·   ${life.generation}대   ·   ${life.age}살`,60,63,27,'#f6c86b');
  label(s.title,60,139,50,'#fff8dc');
  paintMemory(c,life,{kind:'family',avatar,age:life.age},0,184,960,480);
  facts(d).forEach(([key,v],i)=>{
    const x=60+i%2*435,y=728+Math.floor(i/2)*103;
    label(key,x,y,24,'#637668');label(v,x,y+45,35,'#213b38',401);
  });
  lines(d.points,830,160).forEach(({color,coords},i)=>{
    label(['건강','행복','자산 (최고액 기준)'][i],60+i*120,1045,25,color);
    c.beginPath(); coords.forEach(([x,y])=>c.lineTo(60+x,1080+y));c.lineWidth=4;c.strokeStyle=color;c.stroke();
  });
  block(60,1254,840,2,'#bcbaa5');
  s.moments.slice(0,5).forEach((m,i)=>{
    label(m.age+'살',60,1312+i*64,26,'#247364');label(m.title,190,1312+i*64,31,'#213b38',706);
  });
  block(0,1620,960,150,'#193748');
  const closing=s.paragraphs.at(-1);
  const mid=closing.length>32 ? Math.ceil(closing.length/2) : closing.length;
  label(closing.slice(0,mid),60,mid===closing.length?1703:1686,27,'#fff8dc');
  label(closing.slice(mid),60,1726,27,'#fff8dc');
  const a=document.createElement('a');
  a.download=`100년-${name}-${life.generation}대.png`;a.href=canvas.toDataURL('image/png');a.click();
}

export function openAlbum(life,avatar,name,animate,onMode) {
  if (!life?.end?.story || document.querySelector('.life-album')) return;
  const {story:s,ledger:d}=life.end;
  const el=document.createElement('dialog');
  el.className='life-album';
  el.setAttribute('aria-label','인생 회상과 결산');
  document.body.append(el);
  let timer;
  const btn=(key,t)=>`<button type="button" data-book="${key}">${t}</button>`;
  const caption=`${h(name)} · ${life.generation}대 · ${life.age}살`;
  function summary() {
    clearTimeout(timer);onMode('summary');
    el.classList.remove('screening');
    el.innerHTML=`<header><b>인생 결산</b>${btn('play','다시 보기')}${btn('close','닫기')}</header>
      <article><small>${caption}</small><h2>${h(s.title)}</h2>
      ${memoryView(life,{age:life.age,kind:'family',avatar})}
      ${s.paragraphs.map(t=>`<p>${h(t)}</p>`).join('')}</article>
      <section class="book-facts">${facts(d).map(([k,v])=>`<div>${k}<strong>${h(v)}</strong></div>`).join('')}</section>
      <section class="income-note"><b>내 누적 급여 · ${cash(d.wages)}</b><br>가계 총수입에는 급여, 배우자가 보탠 돈, 기본 연금, 지원금, 활동 수입과 투자 이익이 들어가요. 저축 인출과 원금 회수는 제외했어요.</section>
      ${chart(d.points)}
      <section><h3>꿈과 일</h3>
      ${d.dream?`<p>${d.dream.age}살의 꿈 · ${h(d.dream.label)}<br>${d.dream.match?'관심 분야에 속한 일 · '+h(job(d.dream.match)):'다른 길도 걸어 봤어요.'}</p>`:''}
      ${d.jobs.map(j=>`<p>${j.age}살 · ${h(job(j.id))}</p>`).join('') || '기록된 직업이 없어요.'}
      ${d.longest?`<p>가장 오래 한 일 · ${h(job(d.longest[0]))} ${d.longest[1]}년</p>`:''}
      ${d.hobbies.length?'<h3>좋아한 일</h3>':''}${d.hobbies.map(t=>`<p>${h(t.name)} · ${t.start}~${t.last}살 · ${t.count}번</p>`).join('')}</section>
      <section><h3>다시 꺼낸 장면들</h3>${s.moments.map(m=>`<figure>${memoryView(life,picture(m,avatar,life))}<figcaption>${m.age}살 · ${h(m.title)}</figcaption>${h(m.line)}</figure>`).join('')}</section>
      <footer>${btn('save','결산 이미지 저장')}${btn('close','닫기')}</footer>`;
    const range=el.querySelector('input');
    if(range) {
      const show=()=>{
        const [age,hp,joy,money]=d.points[range.value];
        el.querySelector('[data-cursor]').setAttribute('transform','translate('+360*range.value/Math.max(1,range.max)+' 0)');
        el.querySelector('output').innerHTML=`<b>${age}살</b> <span>건강 ${hp}</span> <span>행복 ${joy}</span> <span>자산 ${cash(money)}</span>`;
      };
      range.oninput=show;show();
    }
    el.scrollTop=0;el.querySelector('[data-book=close]').focus({preventScroll:true});
  }
  function play() {
    clearTimeout(timer);onMode('ending');
    el.classList.add('screening');
    const frames=[...s.moments,{age:life.age,kind:'farewell',title:s.title,line:s.paragraphs.at(-1)}];
    let i=0;
    el.innerHTML=`<header><b>${caption}</b>${btn('skip','건너뛰기')}</header><article aria-live="polite"></article><progress max="${frames.length}"></progress>`;
    el.scrollTop=0;el.querySelector('button').focus({preventScroll:true});
    function next() {
      if(i===frames.length) return summary();
      const m=frames[i++];
      el.querySelector('article').innerHTML=`<div>${memoryView(life,picture(m,avatar,life))}<small>${m.age}살</small><h2>${h(m.title)}</h2><p>${h(m.line)}</p></div>`;
      el.querySelector('progress').value=i;
      timer=setTimeout(next,20000/frames.length);
    }
    next();
  }
  el.onclick=e=>{
    const action=e.target.dataset.book;
    if(action==='close') el.close();
    if(action==='skip') summary();
    if(action==='play') play();
    if(action==='save') save(life,avatar,name);
  };
  el.onclose=()=>{ clearTimeout(timer);el.remove();onMode('normal'); };
  el.showModal();
  if(animate) play();else summary();
}
