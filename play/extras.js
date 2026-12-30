const bg=new Audio(),spark=new Audio(),clue=new Audio()
bg.loop=true
// Runs once when the current narration clip ends, for example to play a sound clue after its question.
let afterVoice=null
function media(file){
 if(typeof clips!=='undefined')return 'data:audio/ogg;base64,'+clips[file]
 // The preview page keeps narration for its sample questions outside web/.
 return window.mediaRoot&&/^voice\/[01]sample-/.test(file)?mediaRoot+file:file
}
function mix(){
 bg.volume=player.paused?.21:.046
 if(!S.music||document.hidden||!clue.paused){bg.pause();spark.pause();return}
 const song=page==='adventure'?'adventure':['play','wager','map','scores'].includes(page)?byId[S.g.cards[S.g.i].id].world:'home'
 if(bg.dataset.song!==song){bg.dataset.song=song;bg.src=media('score/'+song+'.ogg')}
 if(bg.paused)bg.play().catch(()=>{})
}
function shine(){if(S.music&&!document.hidden){spark.src=media('score/spark.ogg');spark.volume=.11;spark.play().catch(()=>{})}}
window.addEventListener('DOMContentLoaded',()=>{player.onplaying=player.onpause=mix;player.onended=()=>{mix();const then=afterVoice;afterVoice=null;if(then)then()};clue.onplaying=clue.onpause=clue.onended=mix})
/** Plays a "guess the sound" clue with the music paused. If the file cannot play, the card is swapped. */
function playClue(q,c){
 player.pause();afterVoice=null
 clue.onerror=()=>swapSound(c)
 clue.src=media('sounds/'+q.show+'.ogg')
 // AbortError only says that the player left or pressed Play again before the clip started; the file is fine.
 clue.play().catch(e=>{if(!['NotAllowedError','AbortError'].includes(e.name))swapSound(c)})
}
/** Replaces an unplayable sound question with an unused classic question from the same world and age band, without costing the turn. */
function swapSound(c){
 const q=byId[c.id]
 if(!q||q.type!=='sound'||c.pick!=null||c.swapped)return
 const taken=new Set([...(S.g?.cards||[]).map(x=>x.id),...(journey()?.cards||[]).map(x=>x.id),...Object.keys(reserved()),...echoes(S.g?.cards||[]),...echoes(journey()?.cards||[])])
 const pool=(packs[q.world]||[]).filter(x=>x.type==='classic'&&x.kid===q.kid&&!taken.has(x.id))
 const r=pool.find(x=>!S.used[x.id])||pool[0]
 if(!r)return
 Object.assign(c,{swapped:c.id,id:r.id,order:choiceOrder(r.id)})
 S.used[r.id]=1
 render()
}
document.addEventListener('visibilitychange',mix)
function audition(){
 const samples=S.l?['uk_UA-lada-x_low','uk_UA-tetiana-high','uk_UA-mykyta-high']:['en_GB-cori-medium','en_GB-alba-medium']
 return '<section class="panel"><h2>'+t('Choose a sound','Звук')+'</h2><div class="row">'+btn(t('Music','Музика')+(S.music?' ✓':' ×'),()=>{S.music=!S.music;render(0)},S.music?'chosen':'')+btn(t('Voice','Голос')+(S.sound?' ✓':' ×'),()=>{S.sound=!S.sound;render(1)},S.sound?'chosen':'')+'</div><p>'+t('Listen to the same question in these voices. These previews leave game narration unchanged.','Послухайте одне запитання цими голосами. Ці зразки не змінюють озвучення гри.')+'</p>'+samples.map((f,i)=>btn('▶ '+(S.l?['Лада','Тетяна','Микита']:['Cori','Alba'])[i]+(i!==1?'':t(' · current',' · зараз')),()=>{stop();player.src=media('trial/'+f+'.ogg');player.play().catch(()=>missing())})).join('')+btn(t('Done','Готово'),back,'gold')+'</section>'
}
let leaf=0,entry=null
function library(){
 const ids=Object.keys(S.book).filter(id=>byId[id]).reverse(),q=byId[entry],pages=Math.ceil(ids.length/6)
 const title=t('Discovery Book','Книга відкриттів')
 if(q)return '<section class="panel"><div class="portrait">'+illustration(q)+'</div><h2>'+escapeText(kind(q).title(q,S.l))+'</h2><p>'+escapeText(q.fact[S.l])+'</p>'+btn('▶ '+t('Hear it again','Повторити'),()=>voiceClip(q,true))+btn(title,back,'gold',true)+'</section>'
 return '<section class="panel library"><h2>'+title+' · '+ids.length+'</h2>'+(pages?'<div class="shelf">'+ids.slice(leaf*6,leaf*6+6).map(id=>btn(illustration(byId[id])+'<b>'+escapeText(kind(byId[id]).title(byId[id],S.l))+'</b>',()=>{entry=id;render()})).join('')+'</div>':'<p>'+t('Answer a question to collect your first discovery. Every try counts!','Дайте відповідь, щоб додати перше відкриття. Важлива кожна спроба!')+'</p>')+'<div class="row">'+(leaf?btn('←',()=>{leaf--;render()}):'')+btn(t('Home','Додому'),back,'gold')+(leaf+1<pages?btn('→',()=>{leaf++;render()}):'')+'</div></section>'
}
function bid(g,p,top){
 const values=stakes(g)
 return top+'<section class="panel"><h2>'+faceOf(g,p)+playerName(g,p)+' · '+points(g)[p]+'</h2><p>'+(values[0]?t('Choose your stake. Win it or lose it!','Оберіть ставку. Виграєте її або втратите!'):t('Free comeback! Earn 50 points with no risk.','Шанс наздогнати! Отримайте 50 балів без ризику.'))+'</p><div class="row">'+values.map(n=>btn(n||t('Play for 50','Грати за 50'),()=>{g.cards[g.i].stake=n;play()},'gold')).join('')+'</div>'+btn(t('Pause','Пауза'),back,'minor')+'</section>'
}
// Approximate reading load within the existing age band, stable across languages.
function tier(id){let q=byId[id],n=q.text[0].length+q.answers.reduce((x,a)=>x+a[0].length,0);return n<44?0:n<62?1:2}
/** The result in words, kind after a miss. The label follows a colon, so it needs no article or other case. */
const verdictOf=(q,c)=>(c.pick===0?t('Correct! ','Правильно! '):t('Not quite. The answer: ','Не зовсім. Відповідь: '))+kind(q).label(q,S.l)
function explanation(q,c,g,p){
 const run=g.v>=2?streak(g,p):0,bonus=run===3?50:run===5?100:0
 const delta=c.delta??(c.pick===0?100:0)
 return '<div class="fact">'+(kind(q).shown?'':'<div>'+illustration(q)+'</div>')+'<div><b>'+escapeText(verdictOf(q,c))+' · '+(delta>0?'+':'')+delta+(c.timeout?' · '+t('time is up','час вийшов'):'')+(bonus?t(' incl. streak +',' із бонусом за серію +')+bonus:'')+'</b> '+escapeText(q.fact[S.l])+subject(q)+'</div></div>'
}

