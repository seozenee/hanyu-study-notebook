(function app(){
const {state,byId,units,toast,persist,pool,nMaster,rand,mark,speak,icon}=H;
const main=document.getElementById('main');
function render(){
 V.chrome();
 const views={sprint:V.sprintStudy?Sprint.study:Sprint.summary,home:V.home,unit:V.unit,cards:V.cards,quiz:V.setupView,lex:V.lexView,review:V.reviewView,lesson:P.learning};
 main.innerHTML=(views[V.route]||V.home)()+(V.route==='unit'?V.dialogues(V.uid):'');if(V.route==='cards'&&V.card.show&&byId.get(V.card.ids[V.card.i])?.image)main.querySelector('.card-foot')?.insertAdjacentHTML('beforeend',P.pad());
}
window.draw=render;
function readRoute(){
 let [rt,part]=(location.hash.slice(1)||'home').split('/');
 if(rt==='main'){main.focus();return}
 if(rt==='sprint')V.sprintStudy=part==='study';
 if(rt==='review')V.review=part==='marks'?'marks':'miss';
 if(rt==='unit'){if(!units[part])rt='home';else V.uid=part}
 V.route=['home','unit','cards','quiz','lex','review','lesson','sprint'].includes(rt)?rt:'home';
 window.speechSynthesis?.cancel();render();window.scrollTo(0,0);main.focus({preventScroll:true});
}
window.addEventListener('hashchange',readRoute);
function autoUnit(unit){
 if(!units[unit])unit='4';const arr=Object.keys(units),next=arr.find(k=>nMaster(pool(k))<pool(k).length);
 return nMaster(pool(unit))===pool(unit).length?(next||unit):unit;
}
function startQuick(){
 if(state.session&&state.session.phase!=='result'&&byId.has(state.session.ids[0])){location.hash='lesson';return}
 P.start({unit:autoUnit(state.lastUnit),guided:true});
}
function rerenderLex(){document.getElementById('lexResults').innerHTML=V.lexResults()}
document.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.field==='search'){V.lex.q=t.value;V.lex.page=0;rerenderLex()}});
document.addEventListener('change',ev=>{const t=ev.target;
 switch(t.dataset.field){
 case 'cardUnit':V.card.unit=t.value;V.card.section='';V.ensureDeck(true);break;
 case 'cardSec':V.card.section=t.value;V.ensureDeck(true);break;
 case 'quizUnit':V.setup.unit=t.value;V.setup.section='';break;
 case 'quizSec':V.setup.section=t.value;break;
 case 'lexUnit':V.lex.unit=t.value;V.lex.page=0;break;
 default:return
 }render();main.querySelector(`[data-field="${t.dataset.field}"]`)?.focus({preventScroll:true});
});
function flipNav(delta){const a=V.card;a.i=Math.min(Math.max(0,a.i+delta),a.ids.length-1);a.show=false}
document.addEventListener('click',ev=>{
 const t=ev.target.closest('[data-act]');if(!t||t.disabled)return;
 const a=t.dataset.act,s=state.session,ds=t.dataset,card=V.card,i=Number(ds.index);
 switch(a){
 case 'squick':Sprint.quick();return;
 case 'snew':Sprint.start('new');return;
 case 'sweak':Sprint.start('weak');return;
 case 'sfinal':Sprint.finalQuiz();return;
 case 'sflip':Sprint.flip();break;
 case 'sbudget':Sprint.plannedMinutes(Number(ds.m));break;
 case 'sface':Sprint.face(ds.face);break;
 case 'srate':if(!Sprint.advance(ds.rating))return;break;
 case 'freerate':if(!card.show)return;Sprint.rate(card.ids[card.i],ds.rating);if(card.i+1<card.ids.length)flipNav(1);else{card.show=false;toast('마지막 카드까지 확인했습니다.')}break;
 case 'quick':startQuick();return;
 case 'start':P.start({unit:ds.unit,section:ds.sec||'',guided:true});return;
 case 'selftest':P.start({rows:[byId.get(ds.id)],amount:1,label:'한 장 연습'});return;
 case 'startreview':P.start({rows:pool('all','',V.review),amount:5,random:true,label:V.review==='miss'?'오답 복습':'책갈피 복습'});return;
 case 'runquiz':P.start({unit:V.setup.unit,section:V.setup.section,amount:V.setup.n,random:true});return;
 case 'nextlesson':P.start({unit:autoUnit(s.unit),guided:true});return;
 case 'retry':P.start({rows:s.answers.filter(x=>!x.ok).map(x=>byId.get(x.id)),amount:'all',label:'오답 다시 풀기'});return;
 case 'audio':speak(ds.id);return;
 case 'mark':{mark(ds.id);const details=t.closest('details.entry');if(V.route==='review'&&V.review==='marks'){render()}else if(details){t.innerHTML=icon('bookmark',15)+(state.marks[ds.id]?' 책갈피 해제':' 책갈피 추가');V.chrome()}else{t.outerHTML=V.markbutton(ds.id)}toast(state.marks[ds.id]?'책갈피에 담았습니다.':'책갈피를 해제했습니다.');return}
 case 'flip':card.show=!card.show;break;
 case 'next':flipNav(1);break;
 case 'prev':flipNav(-1);break;
 case 'mix':card.ids=rand(card.ids);card.i=0;card.show=false;toast('카드 순서를 섞었습니다.');break;
 case 'face':card.face=ds.face;card.show=false;break;
 case 'length':V.setup.n=ds.n==='all'?'all':Number(ds.n);break;
 case 'lexkind':V.lex.kind=ds.kind;V.lex.page=0;break;
 case 'lexnext':V.lex.page++;rerenderLex();document.getElementById('lexResults').scrollIntoView({block:'start'});return;
 case 'lexprev':V.lex.page--;rerenderLex();document.getElementById('lexResults').scrollIntoView({block:'start'});return;
 case 'reviewtab':location.hash='review/'+ds.scope;return;
 case 'continuelearn':P.advance('learn');break;
 case 'continuetest':P.advance('test');break;
 case 'pick':if(!s.checked){s.pick=i;persist()}break;
 case 'tile':if(!s.checked&&!s.tiles.includes(i)){s.tiles.push(i);persist()}break;
 case 'untile':if(!s.checked){s.tiles.splice(i,1);persist()}break;
 case 'checkanswer':P.check();break;
 case 'clearpad':{const cn=t.closest('.pad').querySelector('canvas');cn.getContext('2d').clearRect(0,0,cn.width,cn.height);return}
 default:return
 }render();
 if(['continuelearn','continuetest'].includes(a))window.scrollTo(0,0);
 if(a==='checkanswer'){main.querySelector('.feedback')?.scrollIntoView({block:'nearest'});main.querySelector('[data-act=continuetest]')?.focus({preventScroll:true})}
 else if(!['lexkind','tile','untile'].includes(a))main.querySelector(`[data-act="${a}"]${ds.index!==undefined?`[data-index="${ds.index}"]`:ds.face?`[data-face="${ds.face}"]`:''}`)?.focus({preventScroll:true});
});
document.addEventListener('keydown',ev=>{
 if(ev.altKey||ev.metaKey||ev.ctrlKey||ev.isComposing||/^(INPUT|SELECT|TEXTAREA)$/.test(ev.target.tagName))return;
 if(V.route==='sprint'&&V.sprintStudy&&Sprint.active()){
 const r=Sprint.plan.round;
 if(ev.repeat)return;
 if((ev.key==='1'||ev.key==='2')&&r.show){ev.preventDefault();Sprint.advance(ev.key==='1'?'again':'ok');render();return}
 if(ev.code==='Space'&&!ev.target.closest('button,a,summary')){ev.preventDefault();Sprint.flip();render();return}
 }
 if(V.route==='cards'){
 if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();flipNav(ev.key==='ArrowRight'?1:-1);render()}
 else if(ev.code==='Space'&&!ev.target.closest('button,a,summary')){ev.preventDefault();V.card.show=!V.card.show;render()}
 }
 if(V.route==='lesson'&&state.session?.phase==='test'&&!state.session.checked&&/^[1-4]$/.test(ev.key)){main.querySelector(`[data-act="pick"][data-index="${Number(ev.key)-1}"]`)?.click()}
});
let pen=null;
function point(c,ev){const r=c.getBoundingClientRect();return [(ev.clientX-r.left)*c.width/r.width,(ev.clientY-r.top)*c.height/r.height]}
document.addEventListener('pointerdown',ev=>{const c=ev.target;if(c.tagName!=='CANVAS'||ev.button!==0)return;ev.preventDefault();pen={c,id:ev.pointerId};c.setPointerCapture(ev.pointerId);const ctx=c.getContext('2d'),[x,y]=point(c,ev);ctx.lineWidth=7;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#334fc1';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke()});
document.addEventListener('pointermove',ev=>{if(!pen||pen.id!==ev.pointerId)return;const ctx=pen.c.getContext('2d');ctx.lineTo(...point(pen.c,ev));ctx.stroke()});
for(const k of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(k,ev=>{if(pen?.id===ev.pointerId)pen=null});
readRoute();
})();
