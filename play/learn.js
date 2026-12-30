// The learning loop (docs/LEARNING.md): each player's results per topic, and second chances for missed topics.
// Progress is kept per player profile, never per seat, so the 2.2.5 player list can take it over.
const seatIds=['daughter','mum','dad']
/** Records one answer for a player. A miss becomes due in a later quiz; a right answer takes the oldest second chance. */
function learnAnswer(who,id,right){
 const topic=topics[id];if(!topic)return
 const player=(S.learn??={})[who]??={},e=player[topic]??={seen:0,right:0,due:[]}
 e.seen++
 if(right){e.right++;e.due.shift()}
 else{e.due.push({id,quiz:S.quiz||0});if(e.due.length>3)e.due.shift()}
}
// A returning question is never harder for the child: level no higher than the missed one's.
function notHarder(id,missed){return levelOf(id)<=levelOf(missed)}
/** True when this question gives the player a second chance: one of their topics missed in an earlier quiz, in another type. */
function secondChance(who,id,kid){
 const e=S.learn?.[who]?.[topics[id]]
 return !!e&&e.due.some(d=>d.quiz<(S.quiz||0)&&byId[d.id]&&byId[d.id].type!==byId[id].type&&(!kid||notHarder(id,d.id)))
}
let viewing=0
/** One player's progress: what they are strong at and what they are practising, without grades or rankings. */
function progress(){
 const all=family(),player=S.learn?.[(all[viewing]||all[0]).id]||{},list=Object.entries(player).filter(([k])=>topicNames[k])
 const seen=list.reduce((n,[,e])=>n+e.seen,0),right=list.reduce((n,[,e])=>n+e.right,0)
 const strong=list.filter(([,e])=>e.seen>=3&&e.right*4>=e.seen*3).sort((a,b)=>b[1].right-a[1].right).slice(0,3)
 const practising=list.filter(([,e])=>e.due.length).sort((a,b)=>b[1].due.length-a[1].due.length).slice(0,3)
 const chip=([k])=>'<span class="topic">'+icon(worlds[k.split('.')[0]][0])+escapeText(topicNames[k][S.l])+'</span>'
 const part=(title,items,none)=>'<div class="learned"><b>'+title+'</b>'+(items.length?items.map(chip).join(''):'<small>'+none+'</small>')+'</div>'
 return '<section class="panel progress"><h2>'+t('Progress','Поступ')+'</h2><div class="row people'+(all.length>4?' many':'')+'">'+all.map((p,i)=>btn(faceIcon(p)+(all.length<5||viewing===i?escapeText(nameOf(p)):''),()=>{viewing=i;render(i)},viewing===i?'chosen':'')).join('')+'</div>'+
  (seen?'<p>'+icon('✅')+t(right+' right out of '+seen+' answers',right+' правильних із '+seen+' відповідей')+'</p>'+
   part(icon('⭐')+t('Strong at','Найкраще вдається'),strong,t('Keep playing to find out!','Грайте далі, і тут з’являться улюблені теми!'))+
   part(icon('🌱')+t('Practising','Тренуємо'),practising,t('Nothing to practise right now.','Зараз нічого не треба тренувати.')):
   '<p>'+t('Play a quiz to see progress here.','Зіграйте вікторину, і тут з’являться успіхи.')+'</p>')+
  btn(t('Back','Назад'),back,'gold',true)+'</section>'
}
