const worlds={
 animals:['🦁','Wild Woods','Дикі хащі','#078c89'],ocean:['🐳','Coral Cove','Коралова бухта','#077bcd'],dinos:['🦕','Dino Valley','Долина динозаврів','#45753a'],nature:['🌻','Bloom Garden','Квітучий сад','#008966'],earth:['🌍','Atlas Peaks','Вершини Атласу','#4958b5'],food:['🍓','Berry Grove','Ягідний гай','#be3969'],puzzle:['🎨','Riddle Castle','Замок загадок','#8932bb'],space:['🚀','Star Harbour','Зоряна гавань','#472395'],science:['💡','Spark Lab','Лабораторія іскор','#17538e'],body:['❤️','Heartbeat Hill','Пагорб серця','#bd3d66']}
// The preview page sets window.saveSlot so it never touches the family's progress.
const main=document.querySelector('main'),scene=document.querySelector('#scene'),slot=window.saveSlot||'wonder-1'
let S={l:1,used:{},skill:{},book:{},music:true,size:5,sound:true},page='home',actions=[],focus=0,player=new Audio(),last=0
// Only a device without any save meets the welcome (web/setup.js); it stays until Start, so closing halfway brings it back.
try{const saved=localStorage.getItem(slot);Object.assign(S,JSON.parse(saved)||{});if(saved===null&&!window.saveSlot)newFamily()}catch{}
// Games saved on the old stake screen go on with the choice of a question instead.
for(const g of [S.g,S.kept])if(g?.page==='wager')g.page='level'
if(S.welcome)page='welcome'
const t=(en,uk)=>S.l?uk:en,names=()=>crew().map(nameOf),animals=['🦊','🐼','🐯']
function icon(s){if([...s].length>1&&new Set([...s]).size===1)return '<span class=multi>'+[...s].map(icon).join('')+'</span>';return '<img class="pic" alt="'+s+'" src="art/'+[...s].map(x=>x.codePointAt(0).toString(16)).filter(x=>x!='fe0f').join('-')+'.svg">'}
function escapeText(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function save(){try{localStorage.setItem(slot,JSON.stringify(S))}catch{missing(t('Storage unavailable','Пам’ять недоступна'))}}
function missing(msg){document.querySelector('aside').textContent=msg||t('Voice unavailable','Озвучення недоступне')}
// The Android app draws behind a camera cut-out and says how many pixels to keep clear, now and whenever that changes.
// The background still fills the whole screen (web/style.css).
function inset(...sides){['top','right','bottom','left'].forEach((side,i)=>document.documentElement.style.setProperty('--safe-'+side,sides[i]+'px'));fit()}
if(window.Isles?.insets)inset(...Isles.insets().split(','))
let waiting=0
function stop(){clearTimeout(waiting);pauseTimer();player.pause();player.onerror=null;afterVoice=null;clue.pause();if(window.Isles)Isles.say('',S.l);else window.speechSynthesis?.cancel()}
function speak(){
 stop();if(page!='play')return
 let g=S.g,c=g.cards[g.i],q=byId[c.id],rev=c.pick!=null,k=kind(q)
 const start=()=>{if(k.after)k.after(q,c);runTimer(g,c,q)}
 if(!S.sound){if(!rev)start();return}
 voicePart(q,k.part(q,c,rev),rev?null:start)
}
function voiceClip(q,rev){voicePart(q,rev?'f':'q')}
/** Plays one narration part (q, f, c2, c3 or a shared ui- clip), falling back to the device voice. `then` runs when it ends. */
function voicePart(q,part,then){
 stop();if(!S.sound)return
 player.src=media('voice/'+S.l+(part.startsWith('ui-')?'':q.id)+part+'.ogg')
 afterVoice=then||null
 player.onerror=()=>{const next=afterVoice;afterVoice=null;let text=part.startsWith('ui-')?uiSpeech[part][S.l]:spoken(q,S.l)[part]
 if(window.Isles)Isles.say(text,S.l);else if(window.speechSynthesis){let u=new SpeechSynthesisUtterance(text);u.lang=S.l?'uk-UA':'en-GB';const own=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(S.l?'uk':'en'));u.onerror=()=>missing();if(u.voice=own||null)speechSynthesis.speak(u);else missing()}else missing()
 // The device voice reports no reliable end, so allow it about the time the text takes to read.
 if(next)waiting=setTimeout(next,1500+text.length*75)}
 player.play().catch(e=>{if(e.name=='NotAllowedError')missing(t('Press Replay','Натисніть «Повторити»'))})
}
// `on` is for buttons that stay chosen or not, so a screen reader says which one is.
function btn(html,fn,cl='',selected=false,on){let id=actions.push(fn)-1;if(selected)focus=id;return '<button data-id="'+id+'" class="'+cl+'"'+(on===undefined?'':' aria-pressed="'+on+'"')+'>'+html+'</button>'}
/** A button that opens a page. Back from that page returns the focus to it. */
const door=(html,to,cl='minor',selected=false)=>btn(html,()=>go(to),cl+' to-'+to,selected)
function go(to){page=to;render()}
// S.quiz numbers the quizzes, so a topic missed in one quiz comes back in a later one (docs/LEARNING.md).
function begin(size=S.size){
 const who=party(),route=planRoute(who,chosenWorlds(),size)
 if(!route)return go('reset')
 S.quiz=(S.quiz||0)+1;soloInRow=0
 const {level={},timer=0,hints=true,close=true}=S.setup||{}
 S.g={...newContest(who.map(p=>({id:p.id,kid:p.kid})),route,{level:{...level},timer,hints,close}),l:S.l};nextWorld()}
// From 2.2.5 each island is built as it starts, so its difficulty can follow the scores.
// A solo quiz shows the map once and then goes from question to question.
function nextWorld(){if(S.g.v===3&&S.g.i>=S.g.cards.length)buildIsland(S.g);if(S.g.solo&&S.g.i)play();else go('map')}
function play(){let g=S.g;let c=g.cards[g.i];if(c.gold&&!c.level&&c.stake==null)return go('level');markShown(c.id);go('play')}
function answer(i){let g=S.g,c=g.cards[g.i];if(c.pick!=null)return;let p=seat(g),before=points(g)[p],id=playerId(g,p);c.pick=i;c.delta=points(g)[p]-before
 // The daughter's level per world is S.skill, as before; other children have their own in S.kidSkill.
 // A solo quiz has fixed levels, and on golden islands the player picks one, so they say nothing about the level that suits a child.
 if((g.v===3?g.who[p].kid:!p)&&!c.timeout&&!g.solo&&!c.level){let w=byId[c.id].world,skill=id==='daughter'?S.skill:(S.kidSkill??={})[id]??={};skill[w]=Math.max(0,Math.min(2,(skill[w]??1)+(i===0?1:-1)))}
 learnAnswer(id,c.id,i===0)
 S.book[c.id]=1;shine();go('play')}
function advance(){let g=S.g;if(g.solo)finish();else if(seat(g)===seats(g)-1)go('scores');else{g.i++;play()}}
function finish(){let g=S.g;if(g.i===rounds(g)*seats(g)-1){recordGame(g,Date.now());go('win')}else{g.i++;nextWorld()}}
/** Ends the current quiz. A family quiz that was set aside for a solo one is waiting on Home again. */
function closeGame(){delete S.g;if(S.kept){S.g=S.kept;delete S.kept}}
function back(){
 if(page==='book'&&entry){entry=null;render();return}
 if(page==='home'||page==='welcome'){if(window.Isles)Isles.exitGame();return}
 if(page==='win'){go('home');return}
 const left=page;go(parentOf(left))
 const opener=main.querySelector('.to-'+left);if(opener)select(+opener.dataset.id)
}
function home(){
 // A round is one island, with one question for every player. A paused quiz puts Resume first.
 const g=S.g,first=g?1:0,n=g?rounds(g):0,at=g?Math.floor(g.i/seats(g))+1:0
 const resume=g?btn('<span>▶ '+t('Resume','Продовжити')+'</span><small>'+(g.solo?faceOf(g,0)+t('Question '+at+' of '+n,'Запитання '+at+' із '+n):t('Round '+at+' of '+n,'Раунд '+at+' із '+n))+'</small>',()=>{S.l=S.g.l;go(S.g.page)},'gold resume',true):''
 const alone=family().length<2,me=family()[0]
 const lengths=alone?[]:[3,5,10].map((n,i)=>btn('<b>'+lengthName(n)+(S.size===n?' ✓':'')+'</b><small>'+n+' '+t('rounds',n===3?'раунди':'раундів')+'</small>',()=>{S.size=n;render(first+i)},S.size===n?'chosen':'',false,S.size===n))
 // The name is a drawing (web/logo.svg, web/logo-uk.svg), so it looks the same on every device, whatever fonts it has.
 const hero='<div class="hero"><h1><img src="'+t('logo.svg','logo-uk.svg')+'" alt="'+t('Quizipelago','Дивоострови')+'"></h1><img class="island" src="island.svg" alt=""></div>'
 // Buttons get their numbers in the order they are made, so Resume comes before the lengths on the page and here.
 return hero+'<section class="setup"><h2 class="unseen">'+t('Quiz','Вікторина')+'</h2>'+resume+(alone?
 // One player: the solo quiz and that player's own adventure take the place of the family's.
 btn((g?t('New solo quiz','Нова гра'):t('Solo quiz','Почати гру'))+' ➜',()=>startSolo(me.id),g?'':'gold',!g)+door(icon('👥')+t('Players','Гравці'),'people')+
 btn(icon('🌍')+t('Adventure','Пригода'),()=>openJourney(me.id),'journey part to-adventure'):
 '<div class="row lengths">'+lengths.join('')+'</div>'+
 '<div class="row starts">'+btn('<b>'+t('Family quiz','Сімейна гра')+'</b><small>'+S.size+' '+t('rounds',S.size===3?'раунди':'раундів')+'</small>',startQuiz,g?'':'gold',!g)+
 btn('<b>'+t('Solo quiz','Одиночна гра')+'</b><small>'+t('10 questions','10 запитань')+'</small>',()=>chooseSolo('quiz'),choosing==='quiz'?'to-solo':'')+'</div>'+setupButton()+
 '<div class="row part">'+btn(icon('🌍')+t('Family adventure','Сімейна пригода'),()=>openJourney(),'journey to-adventure')+btn(icon('🌍')+t('Solo adventure','Одиночна пригода'),()=>chooseSolo('adventure'),'journey'+(choosing==='adventure'?' to-solo':''))+'</div>')+
 '<div class="row part">'+btn('✦ '+t('Book','Книга'),()=>{entry=null;leaf=0;go('book')},'minor to-book')+door(icon('🏆')+t('Results','Успіхи'),'results')+door(icon('⚙')+t('Settings','Опції'),'settings')+'</div></section>'
}
function board(){
 let g=S.g,c=g.cards[g.i],q=byId[c.id],w=worlds[q.world],p=seat(g),size=seats(g),round=Math.floor(g.i/size)+1,n=rounds(g),win=winners(g),rev=c.pick!=null
 document.body.style.setProperty('--sky',w[3]);scene.style.opacity=page==='play'?'.28':'1'
 const top='<header><span>'+icon(w[0])+categoryOf(q.world)+(c.gold?' ★ '+t('Golden','Золотий'):'')+'</span><span>'+round+' / '+n+'</span></header>'
 if(page==='level')return levelPicker(g,p,top)
 if(page==='map')return top+'<div class="map"><img class="island" src="'+q.world+'.svg"><div class="route">'+(g.v===3?g.route:g.cards.filter((_,i)=>i%3===0).map(a=>byId[a.id].world)).map((a,i)=>'<i class="'+(i===round-1?'here':'')+'">'+icon(i<round-1?'⭐':worlds[a][0])+'</i>').join('')+'</div>'+btn(faceOf(g,0)+playerName(g,0)+'  ➜',play,'gold',true)+'</div>'
 if(page==='win'&&g.solo)return soloResult(g)
 if(page==='scores'||page==='win'){
 let end=page==='win'
 return '<section class="result"><div class="prize">'+(end?icon('🏆'):'<div class="chest">★</div>')+'</div><h2>'+(end?(win.length>1?t('Shared victory!','Спільна перемога!'):playerName(g,win[0])+t(' wins!',' перемагає!')):t('Island complete!','Острів пройдено!'))+'</h2><div class="row'+(size>3?' crowd':'')+'">'+points(g).map((x,i)=>'<div class="score '+(end&&win.includes(i)?'winner':'')+'">'+faceOf(g,i)+playerName(g,i)+'<strong>'+x+'</strong></div>').join('')+'</div>'+roundNote(g,end,round,n)+(end?'<div class="row after">'+btn(t('Home','Додому'),back,'minor')+btn(t('Solo quiz','Одиночна гра'),()=>chooseSolo('quiz'))+btn(t('Play again','Зіграти ще'),()=>begin(n),'gold',true)+'</div>':btn(round===n?t('Show winners','Переможці'):t('Next island','Далі'),finish,'gold',true))+'</section>'}
 // Each question type draws its own prompt, extra display and choices (web/formats.js).
 const k=kind(q)
 return top+'<div class="player">'+faceOf(g,p)+playerName(g,p)+' · '+points(g)[p]+(c.level&&!rev?' · ★ +'+100*c.level:'')+playBadges(g,c,rev)+'</div>'+k.question(q,c,rev)+k.display(q,c,rev)+'<div class="row choices">'+k.choices(q,c,{rev,order:c.order.filter(i=>i<q.answers.length),...(c.hidden?{hidden:c.hidden}:{}),pick:i=>k.select(q,c,i,answer)})+'</div>'+(rev?explanation(q,c,g,p):'')+
 '<footer>'+btn(icon('🔊')+t('Replay','Повторити'),()=>{S.sound=true;save();speak()},'minor')+(rev?btn((g.solo?(round===n?t('Show result','Результат'):t('Next','Далі')):p===size-1?t('Scores','Рахунок'):playerName(g,p+1))+' ➜',advance,'gold',true):hintButton(g,c,q,p))+btn(t('Pause','Пауза'),back,'minor')+'</footer>'
}
/** A long question or a full page on a small screen gets smaller gaps and pictures, in two steps. Its text and buttons stay large enough. */
function fit(){
 const root=document.documentElement,spills=e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1
 root.classList.remove('tight','tighter')
 for(const step of ['tight','tighter'])if([main,...main.querySelectorAll('.panel,.setup')].some(spills))root.classList.add(step)
}
window.addEventListener('resize',()=>fit())
function render(index){
 stop();scene.style.opacity='1';actions=[];focus=0;document.documentElement.lang=S.l?'uk':'en';document.title=t('Quizipelago: Family Adventure','Дивоострови: сімейна вікторина');document.body.style.setProperty('--sky','#402698')
 let active=['level','play','scores','map','win'].includes(page)
 if(active)S.g.page=page
 
 main.className=page
 main.innerHTML=(page==='home'?home():page==='adventure'?adventureView():page==='audio'?audition():page==='book'?library():page==='progress'?progress():screens[page]?screens[page]():active?board():page==='help'?'<section class="panel"><h2>'+t('How to play','Як грати')+'</h2><p>'+t('Pass the remote. Arrows move, OK selects. Each round is one island, with one question for every player. Correct +100, miss −50, minimum zero. Streaks of 3 and 5 earn +50 and +100. On golden islands, pick an easy, medium or hard question for 100, 200 or 300 points. A right answer after a hint scores half. In the last islands, players behind earn bonus points. The final island is always golden. Play a solo quiz for a place on the solo leaderboard. In Adventure, help each other beat the rival!','Передавайте пульт. Стрілки й OK для вибору. Кожен раунд – це один острів і по одному запитанню кожному гравцеві. Влучили +100, помилилися −50, мінімум нуль. Серії з 3 та 5 дають +50 та +100. На золотих островах обирайте легке, середнє або складне запитання за 100, 200 або 300 балів. Влучна відповідь після підказки дає половину балів. На останніх островах ті, хто позаду, отримують додаткові бали. Фінальний острів завжди золотий. В одиночній грі здобувайте місце в одиночному рейтингу. У пригоді разом долайте суперника!')+'</p><small>© 2026 Yaroslav Hadzhylov. '+t('Third-party material belongs to its authors.','Матеріали інших авторів належать їхнім авторам.')+'</small><div class="row">'+btn(t('Credits','Автори та ліцензії'),()=>{creditsLeaf=0;go('credits')},'minor')+btn(t('Privacy','Приватність'),()=>go('privacy'),'minor')+'</div>'+btn('OK',back,'gold',true)+'</section>':'<section class="panel"><h2>'+(page==='reset'?t('Too few fresh islands','Бракує нових островів'):t('End the current game?','Завершити поточну гру?'))+'</h2><p>'+(page==='reset'?t('Try a shorter game, more categories, or reset question history.','Оберіть коротшу гру, більше категорій або скиньте історію запитань.'):t('Your scores will be lost.','Рахунок буде втрачено.'))+'</p>'+btn(t('Back','Назад'),back,'',true)+btn(page==='reset'?t('Reset history','Скинути історію'):t('New adventure','Нова пригода'),()=>{if(page==='reset')S.used={};delete S.g;if(starting)return beginSolo(starting);delete S.kept;begin()},'gold')+'</section>')+'<aside></aside>'
 if(page==='win')closeGame()
 freshQuestion()
 if(typeof art!=='undefined')main.querySelectorAll('img').forEach(el=>el.src=art[el.getAttribute('src')])
 fit();save();select(index??focus);mix()
 if(page==='play')speak()
 if(page==='book'&&entry)voiceClip(byId[entry],true)
 if(page==='adventure')adventureSpeak()
 scene.className=page==='win'?'fire':''
}
// A second press meant for the screen before must not answer the question that has just appeared.
const verdict=document.body.appendChild(Object.assign(document.createElement('div'),{className:'unseen'}))
verdict.setAttribute('role','status')
let shownCard=null,shownState='',asked=0
function freshQuestion(){
 const c=page==='play'?S.g.cards[S.g.i]:page==='adventure'&&journey().view==='turn'?journey().cards[journey().i]:null
 const state=c?[c.id,c.ready,c.clues,c.hidden?.length].join():''
 if(c!==shownCard||state!==shownState){shownCard=c;shownState=state;asked=Date.now()}
 // Screen readers hear the result; the narration stays as recorded.
 verdict.textContent=c&&c.pick!=null?verdictOf(byId[c.id],c):''
}
function select(i){focus=i;let e=main.querySelector('[data-id="'+i+'"]');if(e){e.focus({preventScroll:true});e.scrollIntoView({block:'nearest'})}}
function activate(i){mix();let now=Date.now();if(now-last<310)return;if(now-asked<800&&main.querySelector('.choices [data-id="'+i+'"]'))return;last=now;actions[i]?.()}
// The highlight shows where a remote or keyboard is, so it is there from the start. Only a finger on the screen hides it,
// until the next key press: a TV without a touch screen never loses it.
const byTouch=on=>document.documentElement.classList.toggle('touch',on)
window.addEventListener('pointerdown',e=>byTouch(e.pointerType==='touch'),true)
function key(k){
 mix();byTouch(false)
 if(k===4)return back()
 if(k===23||k===66)return activate(focus)
 const boxes=[...main.querySelectorAll('button:not(:disabled)')].map(b=>{
  const r=b.getBoundingClientRect()
  return {id:+b.dataset.id,x:r.left+r.width/2,y:r.top+r.height/2,h:r.height}
 }).filter(b=>b.h)
 const a=boxes.find(b=>b.id===focus);if(!a)return
 const row=(b,c)=>Math.abs(b.y-c.y)<Math.min(b.h,c.h)*.48
 const sign=k===19||k===21?-1:1
 let choices
 if(k<21){
  const near=boxes.filter(b=>!row(a,b)&&(b.y-a.y)*sign>0).sort((b,c)=>(b.y-c.y)*sign)[0]
  if(!near)return
  choices=boxes.filter(b=>row(near,b))
 }else choices=boxes.filter(b=>row(a,b)&&(b.x-a.x)*sign>0)
 const best=choices.sort((b,c)=>Math.abs(b.x-a.x)-Math.abs(c.x-a.x))[0]
 if(best)select(best.id)
}
window.onkeydown=e=>{byTouch(false);let k={ArrowUp:19,ArrowDown:20,ArrowLeft:21,ArrowRight:22,Enter:23,' ':23,Escape:4,Backspace:4}[e.key];if(k){e.preventDefault();if(!e.repeat)key(k)}}
main.onclick=e=>{let b=e.target.closest('button');if(b)activate(+b.dataset.id)}
main.onfocusin=e=>{if(e.target.tagName==='BUTTON')focus=+e.target.dataset.id}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
scene.innerHTML=Array.from({length:40},(_,i)=>'<i style="left:'+i*37%100+'%;top:'+i*73%100+'%;animation-delay:-'+i*.31+'s">✦</i>').join('')
render()



