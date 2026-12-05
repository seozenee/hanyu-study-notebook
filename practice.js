(function practice(){
const {data,byId,state,icon,e,btn,goLink,units,rand,persist,pool,record,answer,front,norm,progressBar}=H;
const P=window.P={};
const clean=s=>String(s).toLowerCase().replace(/[\s.,!?，。！？'’()-]/g,'');
function candidates(c,field,from){
const expected=c[field],known=new Set(data.filter(x=>norm(x[from])===norm(c[from])).map(x=>clean(x[field])));
const choices=[],seen=new Set([clean(expected),...known]);
const groups=[data.filter(x=>x.unit===c.unit&&x.section===c.section&&x.kind===c.kind),data.filter(x=>x.kind===c.kind),data];
for(const group of groups){
 for(const other of rand(group)){const value=other[field];if(!value||seen.has(clean(value))||!!other.prompt!==!!c.prompt)continue;seen.add(clean(value));choices.push(value);if(choices.length===3)break}
 if(choices.length===3)break;
}
return rand([expected,...choices]);
}
function question(c,index){
const letters=Array.from(c.zh||'').filter(v=>/\p{Script=Han}/u.test(v));let mode='meaning';
if(c.prompt||!c.zh||!c.py)mode='concept';
else if(index%4===3&&letters.length>=3&&letters.length<=16)mode='build';
else if(index%4===1)mode='sound';else if(index%4===2)mode='reverse';
if(mode==='build'){
 let tiles=rand(letters);if(tiles.join('')===letters.join(''))tiles=tiles.slice(1).concat(tiles[0]);
 return {mode,prompt:c.ko,correct:letters.join(''),tiles};
}
const field=mode==='sound'?'py':mode==='reverse'?'zh':'ko',from=mode==='concept'?'prompt':mode==='reverse'?'ko':'zh';
return {mode,prompt:mode==='concept'?front(c):c[from],correct:c[field],options:candidates(c,field,from)};
}
function start({unit='all',section='',rows,amount=5,guided=false,label,random=false}={}){
 const base=rows||pool(unit,section);if(!base.length){H.toast('이 범위에 학습할 카드가 없습니다.');return}
 const ordered=random?rand(base):[...base.filter(c=>!state.master[c.id]),...base.filter(c=>state.master[c.id])];
 const take=amount==='all'?ordered:ordered.slice(0,Math.max(1,amount));if(units[unit])state.lastUnit=unit;
 state.session={phase:guided?'learn':'test',i:0,ids:take.map(c=>c.id),qs:take.map(question),answers:[],pick:null,tiles:[],checked:false,label:label||section||(units[unit]?units[unit].title:'전체 범위'),unit,section,guided};
 persist();if(location.hash==='#lesson')window.draw();else location.hash='lesson';
}
function learning(){
const s=state.session;if(!s||!byId.has(s.ids?.[0]))return `<div class="empty big"><h2>시작한 레슨이 없습니다</h2>${goLink('home','학습 홈으로','btn primary')}</div>`;
if(s.phase==='result')return result(s);
const c=byId.get(s.ids[s.i]),q=s.qs[s.i],learning=s.phase==='learn',total=s.ids.length,step=s.i+(s.guided&&!learning?total:0);
const top=`<div class="lesson-top">${goLink('home',icon('x',20)+'<span class="sr">잠시 나가기</span>','closebtn')}${progressBar(step+(s.checked?1:0),s.guided?total*2:total)}<strong>${s.i+1} / ${total}</strong></div><div class="lesson-label"><i></i>${e(s.label)} <span>·</span> ${learning?'카드 익히기':'기억 확인'}</div>`;
if(learning)return `<div class="lesson">${top}<h1>이 카드를 익혀 보세요</h1><article class="study-card"><div class="card-meta"><span>${e(c.section)} <i>/</i> ${c.kind}</span>${V.markbutton(c.id)}</div>${c.prompt?`<h2>${e(c.prompt)}</h2>`:''}${answer(c)}<div class="studytools">${c.zh?btn('audio',icon('volume',16)+' 발음 듣기','btn slim',`data-id="${c.id}"`):''}${c.image?pad():''}</div></article><div class="lesson-foot"><span>다음 단계에서 기억을 확인합니다.</span>${btn('continuelearn',s.i===total-1?'연습 시작':'다음 카드','btn primary')}</div></div>`;
const title={meaning:'알맞은 뜻을 고르세요',sound:'한어병음을 고르세요',reverse:'중국어 표현을 고르세요',build:'한자를 순서대로 놓으세요',concept:'알맞은 답을 고르세요'}[q.mode];
const prompt=`<div class="promptbox"><span class="tag">${c.kind} · ${e(c.section)}</span><strong ${['meaning','sound'].includes(q.mode)?'class="han" lang="zh-CN"':''}>${e(q.prompt)}</strong></div>`;
let interaction='';
if(q.mode==='build'){
interaction=`<div class="tilezone" aria-label="만든 문장">${s.tiles.length?s.tiles.map((k,i)=>btn('untile',e(q.tiles[k]),'tile placed',`data-index="${i}" ${s.checked?'disabled':''}`)).join(''):'<span>아래 한자를 눌러 문장을 완성하세요.</span>'}</div><div class="tiles">${q.tiles.map((v,i)=>btn('tile',e(v),'tile '+(s.tiles.includes(i)?'used':''),`lang="zh-CN" data-index="${i}" ${s.tiles.includes(i)||s.checked?'disabled':''}`)).join('')}</div>`;
}else{
 interaction=`<div class="options">${q.options.map((v,i)=>{let cls='option';if(s.pick===i)cls+=' picked';if(s.checked&&v===q.correct)cls+=' correct';if(s.checked&&s.pick===i&&v!==q.correct)cls+=' incorrect';return btn('pick',`<span class="opt-key">${i+1}</span><span ${q.mode==='reverse'?'lang="zh-CN"':''}>${e(v)}</span>${s.checked&&v===q.correct?icon('check',19):''}`,cls,`data-index="${i}" aria-pressed="${s.pick===i}" ${s.checked?'disabled':''}`)}).join('')}</div>`;
}
const ready=q.mode==='build'?q.tiles.length===s.tiles.length:s.pick!==null;
return `<div class="lesson">${top}<h1>${title}</h1>${prompt}${interaction}${s.checked?feedback(c,s):`<div class="lesson-foot"><span>답을 고른 뒤 확인해 주세요.</span>${btn('checkanswer','정답 확인','btn primary',ready?'':'disabled')}</div>`}</div>`;
}
function feedback(c,s){
 const ok=s.answers[s.i].ok;return `<div class="feedback ${ok?'good':'again'}" role="status"><div class="feedback-text"><strong>${icon(ok?'check':'rotate',20)} ${ok?'정답이에요!':'다시 익혀 보세요'}</strong>${answer(c)}${c.zh?btn('audio',icon('volume',16)+' 발음 듣기','btn slim',`data-id="${c.id}"`):''}</div>${btn('continuetest',s.i===s.ids.length-1?'결과 보기':'다음 문제','btn primary')}</div>`;
}
function result(s){
 const missed=s.answers.filter(x=>!x.ok),n=s.answers.length-missed.length;
 return `<div class="result"><div class="trophy">${icon('trophy',53)}</div><div class="eyebrow"><span></span> ${e(s.label)}</div><h1>레슨을 마쳤어요!</h1><div class="result-stats"><div><small>맞힌 카드</small><b>${n}<em> / ${s.ids.length}</em></b></div><div><small>획득 경험치</small><b>+${n*10}<em> XP</em></b></div></div>${missed.length?`<section class="misslist"><h2>다시 볼 표현 ${missed.length}개</h2>${missed.map(x=>V.entry(byId.get(x.id))).join('')}</section>`:'<p class="fullscore">모든 카드를 맞혔습니다.</p>'}<div class="result-links">${goLink('home','학습 홈','btn')}${missed.length?btn('retry','오답 다시 풀기','btn primary'):btn('nextlesson','다음 레슨','btn primary')}</div></div>`;
}
function pad(){return `<details class="pad"><summary>${icon('pen',16)} 손으로 써 보기</summary><div class="pad-in"><canvas width="480" height="480" aria-label="손가락이나 마우스로 그리는 연습 칸"></canvas>${btn('clearpad','다시 쓰기','btn slim')}</div></details>`}
function check(){
 const s=state.session;if(!s||s.phase!=='test'||s.checked)return;const q=s.qs[s.i];const selected=q.mode==='build'?s.tiles.map(i=>q.tiles[i]).join(''):q.options[s.pick];if(selected==null||q.mode==='build'&&s.tiles.length!==q.tiles.length)return;
 const ok=selected===q.correct;s.checked=true;s.answers[s.i]={id:s.ids[s.i],ok};record(s.ids[s.i],ok);
}
function advance(phase){const s=state.session;if(s.phase!==phase||phase==='test'&&!s.checked)return;if(s.i+1===s.ids.length){s.phase=phase==='learn'?'test':'result';s.i=0}else s.i++;s.pick=null;s.tiles=[];s.checked=false;persist()}
Object.assign(P,{start,learning,check,advance,pad});
})();
