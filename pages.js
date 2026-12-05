(function pages(){
const {byId,units,icon,e,state,pool,secList,front,norm,unitOpts,btn,goLink,answer}=H,{title}=V;
const unitSelect=(key,val)=>`<label class="filter-select"><span class="sr">학습 범위</span><select data-field="${key}">${unitOpts(val)}</select></label>`;
const secSelect=(key,unit,val)=>`<label class="filter-select"><span class="sr">학습 주제</span><select data-field="${key}"><option value="">전체 주제</option>${secList(unit).map(s=>`<option ${s===val?'selected':''} value="${e(s)}">${e(s)}</option>`).join('')}</select></label>`;
function ensureDeck(reset=false){
let c=V.card;if(reset||!c.ids.length){c.ids=pool(c.unit,c.section).map(x=>x.id);c.i=0;c.show=false}
}
const markbutton=(id)=>btn('mark',icon('bookmark',19),'plainicon '+(state.marks[id]?'marked':''),`data-id="${id}" aria-label="책갈피 ${state.marks[id]?'해제':'추가'}" aria-pressed="${!!state.marks[id]}" title="책갈피"`);
function cards(){
ensureDeck();const a=V.card,c=byId.get(a.ids[a.i]);if(!c)return title('암기 카드','카드가 없습니다');
const text=c.prompt||({zh:c.zh,py:c.py,ko:c.ko}[a.face]||front(c));const chinese=!c.prompt&&a.face==='zh';
return `${title('자기주도 학습','플래시 카드','한자, 병음, 뜻 중 먼저 볼 면을 골라 스스로 떠올려 보세요.')}<div class="sprint-shortcut"><div><b>하루 완주 코스</b><small>최대 20장씩 넘기고, 헷갈린 카드만 다시 봅니다.</small></div>${btn('squick',Sprint.actionLabel(),'btn primary')}</div><div class="filters">${unitSelect('cardUnit',a.unit)}${secSelect('cardSec',a.unit,a.section)}${btn('mix',icon('shuffle',17)+' 섞기','btn soft')}</div><div class="flash-wrap"><div class="flash-toolbar"><div class="seg" aria-label="앞면 선택">${[['zh','한자'],['py','병음'],['ko','뜻']].map(([v,l])=>btn('face',l,a.face===v?'on':'',`aria-pressed="${a.face===v}" data-face="${v}"`)).join('')}</div><span class="count">${a.i+1} / ${a.ids.length}</span></div><article class="flashcard ${a.show?'revealed':''}"><div class="card-meta"><span>${e(units[c.unit].label)} <i>/</i> ${e(c.section)}</span>${markbutton(c.id)}</div><button type="button" data-act="flip" class="flash-content free-flip" aria-label="카드 뒤집기">${a.show?answer(c):`<div class="flash-word ${chinese?'han':''}"${chinese?' lang="zh-CN"':''}>${e(text)}</div><span class="flash-hint">${c.prompt?'답을 떠올려 보세요':a.face==='zh'?'병음과 뜻을 떠올려 보세요':a.face==='py'?'한자와 뜻을 떠올려 보세요':'중국어 표현을 떠올려 보세요'}</span>`}</button><div class="card-foot">${btn('flip',icon('rotate',17)+(a.show?' 앞면 보기':' 정답 보기'),'btn soft')}${a.show&&c.zh?btn('audio',icon('volume',18)+' 발음','btn soft',`data-id="${c.id}"`):''}</div></article>${a.show?`<div class="decisions">${btn('freerate',icon('rotate',17)+' 다시 보기','decision again','data-rating="again"')}${btn('freerate',icon('check',17)+' 기억했어요','decision know','data-rating="ok"')}</div>`:''}<div class="flash-nav">${btn('prev',icon('left',17)+' 이전','btn',a.i===0?'disabled':'')}${a.show?btn('selftest',icon('quiz',16)+' 이 카드 연습','btn primary',`data-id="${c.id}"`):'<span></span>'}${btn('next','다음 '+icon('right',17),'btn',a.i===a.ids.length-1?'disabled':'')}</div></div>`;
}
function setup(){
const q=V.setup,sz=pool(q.unit,q.section).length;
return `${title('인출 연습','실전 연습','익힌 표현을 얼마나 기억하는지 확인해 보세요.')}<section class="setup panel"><div class="setup-item"><h2>학습 범위</h2><div class="filters">${unitSelect('quizUnit',q.unit)}${secSelect('quizSec',q.unit,q.section)}</div></div><div class="setup-item"><h2>한 번에 풀 카드</h2><div class="seg">${[5,10,20,'all'].map(i=>btn('length',i==='all'?'전체':i+'개',q.n===i?'on':'',`data-n="${i}" aria-pressed="${q.n===i}"`)).join('')}</div></div><div class="setupfoot"><small>뜻 고르기 · 병음 찾기 · 한자 배열</small>${btn('runquiz',icon('play',15)+` ${q.n==='all'?sz:Math.min(q.n,sz)}개 연습 시작`,'btn primary')}</div></section>`;
}
function lexMatches(){const t=V.lex,nq=norm(t.q);return pool(t.unit).filter(c=>(t.kind==='전체'||c.kind===t.kind)&&(!nq||[c.zh,c.py,c.ko,c.prompt,c.note,c.section].some(s=>norm(s).includes(nq))))}
function entry(c){
return `<details class="entry" data-entry="${c.id}"><summary><span class="tag">${e(c.kind)}</span><span class="entry-title" ${c.zh&&!c.prompt?'lang="zh-CN"':''}>${e(front(c))}</span><span class="entry-short">${e(c.ko)}</span><span class="entry-chevron">${icon('down',16)}</span></summary><div class="entry-body">${answer(c)}<div class="entry-actions">${c.zh?btn('audio',icon('volume',16)+' 발음 듣기','btn slim',`data-id="${c.id}"`):''}${btn('mark',icon('bookmark',15)+(state.marks[c.id]?' 책갈피 해제':' 책갈피 추가'),'btn slim',`data-id="${c.id}"`)}${btn('selftest',icon('pen',16)+' 연습','btn slim',`data-id="${c.id}"`)}</div></div></details>`;
}
function lexResults(){
const t=V.lex,a=lexMatches(),pages=Math.max(1,Math.ceil(a.length/20));t.page=Math.min(Math.max(0,t.page),pages-1);
return `<div class="list-caption">${a.length}개 항목</div><div class="entries">${a.slice(t.page*20,(t.page+1)*20).map(entry).join('')||'<div class="empty">검색 결과가 없습니다. 단어나 범위를 바꿔 보세요.</div>'}</div>${pages>1?`<div class="pager">${btn('lexprev',icon('left',16)+' 이전','btn slim',t.page===0?'disabled':'')}<span>${t.page+1} / ${pages}</span>${btn('lexnext','다음 '+icon('right',16),'btn slim',t.page===pages-1?'disabled':'')}</div>`:''}`;
}
function lex(){
const t=V.lex;return `${title('자료 찾아보기','학습 사전','한자, 병음, 한국어 뜻으로 찾을 수 있습니다.')}<div class="searchrow"><label class="search">${icon('search',20)}<input type="search" data-field="search" aria-label="학습 내용 검색" placeholder="예: 星期, xingqi, 요일" value="${e(t.q)}"></label>${unitSelect('lexUnit',t.unit)}</div><div class="chips">${['전체','어휘','표현','어법','쓰기','문화'].map(k=>btn('lexkind',k,t.kind===k?'chip active':'chip',`data-kind="${k}"`)).join('')}</div><div id="lexResults">${lexResults()}</div>`;
}
function review(){
const scope=V.review,arr=pool('all','',scope);
return `${title('나의 학습 기록','복습 노트','틀린 답은 여기에 모입니다. 다시 맞힌 카드는 오답 목록에서 빠집니다.')}<div class="review-top"><div class="seg">${[['miss','오답'],['marks','책갈피']].map(([k,s])=>btn('reviewtab',s+' '+Object.keys(state[k==='miss'?'miss':'marks']).length,scope===k?'on':'',`data-scope="${k}"`)).join('')}</div>${arr.length?btn('startreview',icon('play',16)+' 복습 시작','btn primary'):''}</div>${arr.length?`<div class="entries">${arr.map(entry).join('')}</div>`:`<div class="empty big">${icon(scope==='miss'?'quiz':'bookmark',34)}<h3>${scope==='miss'?'아직 오답이 없습니다':'아직 책갈피가 없습니다'}</h3><p>${scope==='miss'?'실전 연습을 풀면 다시 볼 표현이 여기에 쌓입니다.':'암기 카드의 책갈피를 눌러 다시 보고 싶은 표현을 담아 두세요.'}</p>${goLink(scope==='miss'?'quiz':'cards',scope==='miss'?'실전 연습 열기':'암기 카드 열기','btn soft')}</div>`}`;
}
Object.assign(V,{cards,setupView:setup,lexView:lex,lexResults,reviewView:review,ensureDeck,entry,markbutton});
})();
