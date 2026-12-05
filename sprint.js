(function sprint(){
 const {data,state,byId,units,pool,rand,icon,e,btn,goLink,progressBar,answer,persist}=H;
 const order=['r','4','5','6'];
 const deck=order.flatMap(u=>pool(u));
 const groupSize=20;
 const plan=state.sprint??={ratings:{},face:'zh',minutes:180,round:null};
 const seen=id=>Object.hasOwn(plan.ratings,id);
 const remaining=()=>deck.filter(c=>!seen(c.id));
 const weak=()=>deck.filter(c=>plan.ratings[c.id]==='again');
 const seenCount=()=>deck.length-remaining().length;
 const cleared=()=>seenCount()===deck.length&&!weak().length;
 const round=()=>plan.round;
 const active=()=>round()&&!round().finished;
 function rate(id,value){
   if(!byId.has(id)||!['again','ok'].includes(value))return;
   plan.ratings[id]=value;persist();
 }
 function start(mode='new'){
   if(mode==='resume'&&active())return visit('sprint/study');
   let rows=[];
   if(mode==='weak')rows=weak();
   else {const todo=remaining();if(todo.length){const unit=todo[0].unit;rows=todo.filter(c=>c.unit===unit)}else rows=weak()}
   if(!rows.length){visit('sprint');return}
   const reviewing=mode==='weak'||!remaining().length;
   if(reviewing)rows=rand(rows);
   const ids=rows.slice(0,groupSize).map(c=>c.id);
   plan.round={mode:reviewing?'weak':'new',ids,index:0,show:false,finished:false,outcomes:{}};persist();visit('sprint/study');
 }
 function visit(route){
   if(location.hash==='#'+route)window.draw();
   else location.hash=route;
 }
 function flip(){if(!active())return;round().show=!round().show;persist()}
 function advance(value){
   const r=round();if(!active()||!r.show)return false;
   const id=r.ids[r.index];if(!byId.has(id))return false;
   r.outcomes[id]=value;r.show=false;
   if(++r.index>=r.ids.length)r.finished=true;
   rate(id,value);return true;
 }
 function face(side){if(['zh','py','ko'].includes(side)){plan.face=side;if(active())round().show=false;persist()}}
 function plannedMinutes(mins){if([120,180,240].includes(mins)){plan.minutes=mins;persist()}}
 function sideButtons(){return `<div class="seg" aria-label="카드 앞면">${[['zh','한자'],['py','병음'],['ko','뜻']].map(([key,label])=>btn('sface',label,key===plan.face?'on':'',`data-face="${key}" aria-pressed="${key===plan.face}"`)).join('')}</div>`}
 function decideButtons(){return `<div class="decisions">${btn('srate',icon('rotate',17)+' 다시 보기','decision again','data-rating="again"')}${btn('srate',icon('check',17)+' 기억했어요','decision know','data-rating="ok"')}</div>`}
 function actionLabel(){if(active())return '이어서 학습';if(remaining().length)return seenCount()?'다음 묶음 시작':'하루 완주 시작';return weak().length?'헷갈린 카드 복습':'완주 기록 보기'}
 function homeGoal(){const n=seenCount();return `<section class="panel goal"><div class="panel-heading"><h2>하루 완주 현황</h2><span class="goal-icon">${icon('target',21)}</span></div><p class="goal-caption">오늘 목표 · 전 범위 한 바퀴</p><div class="goal-amount"><b>${n}</b><span>/ ${deck.length}장</span></div>${progressBar(n,deck.length)}<a class="goal-link" href="#sprint">남은 범위와 시간 배분 ${icon('clock',15)}</a></section>`}
 function quick(){if(active())start('resume');else if(!cleared())start('new');else visit('sprint')}
 function summary(){
   const n=seenCount(),hard=weak().length;
   return `<div class="sprint-intro">${V.title('시험 직전 · 전 범위','하루 완주','학교 프린트부터 시작해, 한 묶음에 최대 20장씩 공부합니다.')}<div class="sprint-summary"><div class="sprint-main-count"><span>한 번 본 카드</span><b>${n}<small> / ${deck.length}장</small></b>${progressBar(n,deck.length)}</div><div class="sprint-count"><b>${remaining().length}</b><span>남은 카드</span></div><div class="sprint-count amber"><b>${hard}</b><span>다시 보기</span></div></div></div><div class="sprint-actions">${cleared()?btn('sfinal',icon('quiz',16)+' 종합 점검 15문제','btn primary'):btn('squick',icon('play',15)+actionLabel(),'btn primary')}${hard&&!active()?btn('sweak',icon('rotate',17)+' 지금 복습','btn'):''}${goLink('cards','자유롭게 카드 넘기기','btn')}</div><div class="sprint-layout"><section class="panel"><div class="panel-heading"><h2>오늘의 순서</h2></div>${order.map(u=>{const arr=pool(u),done=arr.filter(c=>seen(c.id)).length;return `<div class="plan-unit"><i>${icon(done===arr.length?'check':'layers',17)}</i><div><b>${u==='r'?'학교 복습 프린트':units[u].label+' · '+units[u].title}</b>${progressBar(done,arr.length)}</div><small>${done}/${arr.length}</small></div>`}).join('')}<div class="plan-unit"><i>${icon('rotate',17)}</i><div><b>헷갈린 카드 다시 보기</b></div><small>${hard}장</small></div></section><section class="panel pace"><div class="panel-heading"><h2>공부할 시간</h2></div><div class="seg">${[120,180,240].map(m=>btn('sbudget',m/60+'시간',m===plan.minutes?'on':'',`data-m="${m}" aria-pressed="${m===plan.minutes}"`)).join('')}</div><p>첫 회독 <b>${Math.round(plan.minutes*.75)}분</b><br>다시 보기·종합 점검 <b>${plan.minutes-Math.round(plan.minutes*.75)}분</b></p><small>처음부터 시작하면 첫 회독은 한 장당 약 ${Math.round(plan.minutes*45/deck.length)}초입니다. 선택한 시간에 맞춘 배분 예시입니다.</small></section></div>`;
 }
 function finished(){
   const r=round(),hits=Object.values(r.outcomes).filter(v=>v==='ok').length,hard=weak().length;
   const title=cleared()?'전 범위 완주!':remaining().length?'한 묶음을 마쳤어요':'첫 회독을 마쳤어요';
   return `<section class="result sprint-result"><div class="trophy">${icon(cleared()?'trophy':'check',46)}</div><div class="eyebrow"><span></span> 하루 완주 플래시 카드</div><h1>${title}</h1><p>이번 묶음 ${r.ids.length}장 중 ${hits}장을 기억했습니다.</p><div class="result-stats"><div><small>전체 회독</small><b>${seenCount()}<em> / ${deck.length}</em></b></div><div><small>다시 볼 카드</small><b>${hard}<em>장</em></b></div></div><div class="result-links">${remaining().length?btn('snew','다음 묶음 시작','btn primary'):''}${hard?btn('sweak',icon('rotate',16)+' 헷갈린 카드 복습',remaining().length?'btn':'btn primary'):''}${cleared()?btn('sfinal','종합 점검 15문제','btn primary'):''}${goLink('sprint','전체 계획','btn')}</div></section>`;
 }
 function study(){
   const r=round();if(!r)return summary();if(r.finished)return finished();
   const c=byId.get(r.ids[r.index]);if(!c)return summary();
   const question=c.prompt||c[plan.face]||H.front(c);
   const isHan=!c.prompt&&plan.face==='zh';
   return `<div class="sprint-study"><div class="lesson-top">${goLink('sprint',icon('x',18)+'<span class="sr">저장하고 계획으로</span>','closebtn')}${progressBar(r.index,r.ids.length)}<strong>${r.index+1} / ${r.ids.length}</strong></div><div class="eyebrow"><span></span>${r.mode==='weak'?'헷갈린 카드 재도전':'하루 완주 · 첫 회독'}</div><div class="sprint-heading"><h1>플래시 카드</h1>${sideButtons()}</div><article class="flashcard sprint-paper ${r.show?'backside':''}"><div class="card-meta"><span>${e(units[c.unit].label)} <i>/</i> ${e(c.section)}</span>${V.markbutton(c.id)}</div><button class="card-surface" data-act="sflip" aria-label="${r.show?'앞면으로 뒤집기':'정답으로 뒤집기'}">${r.show?H.answer(c):`<span class="flash-word ${isHan?'han':''}" ${isHan?'lang="zh-CN"':''}>${e(question)}</span><span class="flash-hint">${c.prompt?'답을 먼저 떠올려 보세요':plan.face==='ko'?'중국어로 어떻게 말할까요?':plan.face==='py'?'어떤 한자이고 무슨 뜻일까요?':'어떻게 읽고, 무슨 뜻일까요?'}</span>`}</button><div class="card-foot">${btn('sflip',icon('rotate',16)+(r.show?' 앞면 보기':' 카드 뒤집기'),'btn soft')}${r.show&&c.zh?btn('audio',icon('volume',16)+' 발음 듣기','btn slim',`data-id="${c.id}"`):''}</div>${r.show&&c.image?P.pad():''}</article>${r.show?decideButtons():`<p class="sprint-hint">정답을 확인한 뒤 기억한 정도를 표시해 주세요.</p>`}<div class="sprint-status"><span>전체 ${seenCount()} / ${deck.length}장</span>${goLink('sprint','저장하고 쉬기','backlink')}</div></div>`;
 }
 function finalQuiz(){const rows=order.flatMap((u,i)=>rand(pool(u)).slice(0,i===0?3:4));P.start({rows:rand(rows),amount:'all',label:'전 범위 종합 점검'})}
 window.Sprint={plan,weak,seenCount,rate,summary,study,start,quick,flip,advance,face,plannedMinutes,homeGoal,actionLabel,finalQuiz,active};
})();
