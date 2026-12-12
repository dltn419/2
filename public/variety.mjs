// Fixed per life and year. A refresh, a class poll and the actual submission
// must all resolve to the same offer. No random draws in the renderer.
export function draw(key) {
  let n=2166136261;
  for(const char of key) n=Math.imul(n^char.codePointAt(0),16777619);
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
export function signature(c) {
  return JSON.stringify([Object.entries(c.effect).filter(([,v])=>v).sort(),c.habit??null,c.need??null]);
}
const groups=[
  ['걷기',/걷기|산책|둘레길|걸어|한 바퀴/], ['여행',/여행|기차|캠핑|야영|나들이/],
  ['음악',/음악|악기|기타|노래|합창|악보|연주/], ['미술',/그림|그리기|벽화|미술/],
  ['운동',/운동|달리기|체육|경주|계주/], ['요리',/요리|식사|레시피|음식|조리/],
  ['사진',/사진|촬영|필름/], ['글쓰기',/글쓰기|편지|글로|공책|일기/],
  ['독서',/도서관|독서|책 읽/], ['원예',/꽃밭|화분|텃밭|씨앗/],
];
export function theme(c){
  return groups.find(([,re])=>re.test(c.title))?.[0]??c.topic??c.mark;
}
export function context(life) {
  const exposed=new Set(), chosen=new Map(), reactions=new Map(), topics=new Set(), effects=new Set();
  const pages=[];
  for(const h of life.history??[]){
    if(h.choiceId) chosen.set(h.choiceId,h);
    const p=h.page;
    if(!p) continue;
    for(const key of p.offers??[]) {
      exposed.add(key);
      if(key!==h.choiceId) reactions.set(key,1+(reactions.get(key)??0));
    }
    if(p.topics && life.age-h.decisionAge<=3) for(const t of p.topics) topics.add(t);
    if(p.pair) pages.push(p.pair);
  }
  for(const pair of pages.slice(-3)) for(const sig of pair) effects.add(sig);
  return {exposed,chosen,topics,effects,reactions};
}

export function eligible(c,life,ctx) {
  const {age,path,career}=life;
  if(age<c.min || age>c.max || ctx.exposed.has(c.id) || ctx.chosen.has(c.id)) return false;
  if(c.requires && !ctx.chosen.has(c.requires)) return false;
  if(c.schoolOnly && path.school==='outside') return false;
  if(c.employed && (!career || path.retired!==null)) return false;
  if(c.family==='married' && (path.married===null || path.romance?.deceasedAt!=null)) return false;
  if(c.family==='child' && !path.children.length) return false;
  if(c.family==='single' && path.partner!==null) return false;
  if(c.family==='dating' && (path.married!==null || path.partner===null || path.romance?.deceasedAt!=null)) return false;
  return true;
}

// Weighted sampling without replacement, after the eligibility filters.
export function ranked(life,ctx,candidates,salt) {
  const prefix=[life.path.romanceSeed,life.generation,life.age,salt].join('/')+'/';
  const hobbies=new Set(Object.values(life.path.hobbies??{}).map(h=>h.topic));
  return candidates.map(c=>{
    const cards=c.choices??[c], topic=theme(c);
    let weight=100;
    if(!ctx.exposed.has(c.id)) weight+=60;
    if(c.requires || c.source) weight+=80;
    if(c.employed && life.career) weight+=40;
    if(c.family) weight+=35;
    if(hobbies.has(topic)) weight+=25;
    if(ctx.topics.has(topic) || cards.some(x=>ctx.topics.has(theme(x)))) weight-=60;
    if(cards.some(x=>ctx.effects.has(signature(x)))) weight-=30;
    if(ctx.reactions.get(c.id)>=2) weight-=80;
    return {c,score:-Math.log(1-draw(prefix+c.id))/Math.max(1,weight)};
  }).sort((a,b)=>a.score-b.score).map(x=>x.c);
}

// Save the menu once, at settlement. Only accepted options update the story.
export function observation(entry,option) {
  if(entry.bonus) return entry.shareId ? {share:entry.shareId} : undefined;
  const page=entry.work?{work:entry.work.title}:{};
  const cards=entry.choices.filter(c=>c.action?.kind!=='work-story');
  const offers=cards.filter(c=>c.once || c.duty || c.hobby || c.achievement || c.id.startsWith('guide-'));
  if(offers.length) page.offers=offers.map(c=>c.id);
  const topics=[...new Set(cards.filter(c=>c.id!=='rest').map(theme).filter(Boolean))];
  if(topics.length) page.topics=topics;
  if(entry.episode){
    page.episode=entry.episode;
    page.pair=cards.filter(c=>c.chapter===entry.episode && c.id!=='rest' && !c.opportunity).slice(0,2).map(c=>c.originalPair ?? signature(c));
    if(entry.follow) page.follow=true;
    if(entry.sourceId) page.sourceId=entry.sourceId;
    if(entry.canDefer && (option.chapter!==entry.episode || option.id==='rest')) page.deferred=true;
  }
  if(entry.dutyOffer) page.duty=entry.dutyOffer;
  if(entry.pauseId!==undefined) page.pause=entry.pauseId;
  if(entry.offerId!==undefined) page.extra=entry.offerId;
  return Object.keys(page).length?page:undefined;
}
