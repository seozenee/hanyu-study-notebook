(function layout(){
const {data,units,icon,e,state,dateKey,streak,pool,nMaster,secList,progressBar,btn,goLink}=H;
const V=window.V={route:'home',uid:'4',card:{unit:'all',section:'',face:'zh',ids:[],i:0,show:false},lex:{unit:'all',q:'',kind:'전체',page:0},setup:{unit:'all',section:'',n:5},review:'miss'};
const nav=[['home','학습 홈','home'],['cards','플래시 카드','cards'],['quiz','실전 연습','quiz'],['lex','학습 사전','dict'],['review','복습 노트','review']];
const brand=`<span class="brandmark"><img src="icon.svg" alt=""></span><b>한어수첩</b>`;
function chrome(){
const rt=V.route,active=rt==='sprint'?'cards':rt==='lesson'||rt==='unit'?'home':rt;
const name=rt==='sprint'?'하루 완주':rt==='unit'?units[V.uid].title:rt==='lesson'?'레슨':nav.find(n=>n[0]===rt)?.[1]||'학습 홈';
document.title=`${name} · 한어수첩`;
document.querySelector('#side').innerHTML=`<a href="#home" class="brand" aria-label="한어수첩 학습 홈">${brand}</a><div class="navlabel">나의 학습장</div><nav aria-label="학습 메뉴">${nav.map(([r,t,i])=>`<a class="navitem ${r===active?'selected':''}" href="#${r}" ${r===active?'aria-current="page"':''}>${icon(i,21)}<span>${t}</span>${r==='review'&&Object.keys(state.miss).length?`<small>${Object.keys(state.miss).length}</small>`:''}</a>`).join('')}</nav><div class="sidefoot">${icon('book',20)}<div><b>나의 중국어 수첩</b><span>2학년 · 2학기</span></div></div>`;
document.querySelector('#top').innerHTML=`<div class="bread"><span>${icon('dict',17)} 나의 학습장</span><em>/</em><b>${e(name)}</b></div><a href="#home" class="brand mobilebrand">${brand}</a><div class="metrics"><span title="연속으로 학습한 날">${icon('flame',20)}<b>${streak()}</b><span>일 연속</span></span><span title="연습에서 맞힌 답마다 10 XP">${icon('zap',19)}<b>${state.xp}</b> XP</span></div>`;
}
function reviewAside(){
return `<section class="panel reviewbox"><div class="panel-heading"><h2>복습 노트</h2><span class="review-icon">${icon('bookmark',19)}</span></div><a href="#review/miss"><span>다시 볼 오답</span><b>${Object.keys(state.miss).length}<small>개</small></b></a><a href="#review/marks"><span>책갈피한 카드</span><b>${Object.keys(state.marks).length}<small>개</small></b></a></section>`;
}
function unitRow(k){
const u=units[k],ds=pool(k),n=nMaster(ds);
return `<a class="unitrow ${u.color}" href="#unit/${k}"><span class="cover"><span lang="zh-CN">${u.ch}</span></span><span class="unit-info"><span class="unit-label">${k==='r'?'학교 프린트':`제${k}과`}</span><b>${u.title}</b><span class="unitline">${e(u.subtitle)}</span></span><span class="unit-meter"><small>${n} / ${ds.length}개</small>${progressBar(n,ds.length)}</span><span class="roundnext">${icon('right',17)}</span></a>`;
}
function home(){
const live=state.session&&state.session.phase!=='result';
return `<div class="home"><section class="hero"><div class="hero-copy"><span class="hero-label"><i></i> 2학년 · 4–6과</span><h1>2학기 중국어</h1><p>학교 프린트부터 6과까지, 오늘 한 바퀴.</p>${btn('squick',icon('play',16)+Sprint.actionLabel(),'hero-button')} <a class="hero-plan" href="#sprint">계획 보기</a></div><img class="hero-art" src="mascot.webp" alt="노트를 펼쳐 든 레서판다"></section><div class="homecols"><section class="curriculum"><div class="section-title"><div class="eyebrow"><span></span> 나의 코스</div><h2>단원별 학습</h2></div><div class="unitlist">${Object.keys(units).map(unitRow).join('')}</div></section><div class="rail">${Sprint.homeGoal()}${reviewAside()}${live?goLink('lesson','이전 레슨 이어하기','btn'):''}</div></div></div>`;
}
function title(kicker,h,desc=''){return `<div class="pagehead"><div class="eyebrow"><span></span>${kicker}</div><h1>${h}</h1>${desc?`<p>${desc}</p>`:''}</div>`}
function unit(){
const id=V.uid,u=units[id],ps=pool(id),n=nMaster(ps);
return `${goLink('home',icon('left',16)+' 학습 홈','backlink')}<section class="unitbanner ${u.color}"><span class="cover"><span lang="zh-CN">${u.ch}</span></span><div><div class="unit-label">${id==='r'?'학교 프린트':`제${id}과`}</div><h1>${u.title}</h1><p>${u.desc}</p></div></section><div class="scopebar"><div><b>${n} / ${ps.length}개</b><span> 익힌 카드</span>${progressBar(n,ps.length)}</div>${btn('start',icon('play',15)+' 단원 레슨 시작','btn primary',`data-unit="${id}"`)}</div><div class="section-title"><h2>주제별 레슨</h2></div><div class="topicgrid">${secList(id).map((s,i)=>{const rows=pool(id,s);return `<article class="topic"><span class="topicnum">${String(i+1).padStart(2,'0')}</span><div><h3>${e(s)}</h3><small>${nMaster(rows)} / ${rows.length}개 학습</small></div>${btn('start',icon('play',15)+' 학습','btn slim',`data-unit="${id}" data-sec="${e(s)}" aria-label="${e(s)} 학습"`)}</article>`}).join('')}</div>`;
}
Object.assign(V,{chrome,home,unit,title});
})();
