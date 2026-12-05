(function dialogues(){
const {pool,btn,icon,e}=H;
const books={
'4':[
 ['사진 속 남동생','이한민','왕리리',44,[['真可爱！','这是谁？'],['这是我弟弟。'],['他今年多大？'],['他今年十二岁。']]],
 ['여동생의 학년','김미나','장웨이',46,[['你有妹妹吗？'],['有，我有一个妹妹。'],['她上几年级？'],['她上初中一年级。']]]],
'5':[
 ['오늘의 날짜와 요일','장웨이','김미나',54,[['今天几月几号？'],['五月十号。'],['星期几？'],['星期四。']]],
 ['지금 시각과 수업이 끝나는 때','이한민','왕리리',56,[['现在几点？'],['两点半。'],['几点下课？'],['四点十分。']]]],
'6':[
 ['좋아하는 일과 장래 희망','왕리리','이한민',64,[['你喜欢做什么？'],['我喜欢唱歌。'],['你将来想当什么？'],['我想当歌手。']]],
 ['농구를 보며 나누는 대화','김미나','장웨이',66,[['你会打篮球吗？'],['会一点儿，你呢？'],['我不会，你教教我吧。'],['好，没问题。']]]]};
V.dialogues=(unit)=>{
 if(!books[unit])return '';
 const cards=pool(unit);
 return `<section class="dialogues"><div class="section-title"><h2>본문 대화</h2></div>${books[unit].map(([title,a,b,page,lines],i)=>`<details class="conversation"><summary><span class="tag">본문 ${i+1}</span><b>${e(title)}</b><span class="entry-chevron">${icon('down',16)}</span></summary><div class="dialogue-inside"><small>교과서 ${page}쪽 · 한국어 뜻을 보고 중국어로 말한 뒤 대사를 펼쳐 보세요.</small>${lines.map((ss,j)=>{const rows=ss.map(s=>cards.find(c=>c.zh===s));return `<div class="speaker"><b>${e(j%2?b:a)}</b><div><p>${rows.map(c=>e(c.ko)).join(' ')}</p><details><summary>중국어 대사 확인</summary>${rows.map(c=>`<span lang="zh-CN">${e(c.zh)}</span><span class="pinyin">${e(c.py)}</span>${btn('audio',icon('volume',15)+' 발음','btn slim',`data-id="${c.id}"`)}`).join('')}</details></div></div>`}).join('')}</div></details>`).join('')}</section>`;
};
})();
