/* Single player (docs/SINGLE-PLAYER.md): a ten-question solo quiz of the same shape every time, its monthly leaderboard,
   and one player's own adventure. S.solo[player] holds the results per age group and the journey; S.alone names the player
   whose journey is open. The family's adventure stays in S.adv. The rules here touch no page, so tests load them in Node. */
const soloShape={levels:[1,1,1,2,2,2,2,3,3,3],golds:[3,6,9]}
/** The computer's players on the leaderboard. Their scores never change, so passing one always means the same. */
const rivals=[['🐌',100,'Snail','Равлик'],['🐧',250,'Penguin','Пінгвін'],['🐦‍⬛',400,'Crow','Ворона'],['🐢',550,'Turtle','Черепаха'],['🐬',700,'Dolphin','Дельфін'],
 ['⛈️',850,'Grumble','Бурчун'],['🦁',1000,'Lion','Лев'],['🐙',1150,'Octo','Восьминіг'],['🦉',1350,'Owl','Сова']]
const soloOf=id=>(S.solo??={})[id]??={}
/** Whose adventure is open: the family's, or one player's own. */
const journey=()=>S.alone?S.solo?.[S.alone]?.adv:S.adv
const setJourney=a=>S.alone?soloOf(S.alone).adv=a:S.adv=a
/** Children and adults get different questions, so their scores are kept and ranked apart. */
const bandOf=p=>p.kid?'child':'adult'
const monthOf=when=>{const d=new Date(when);return d.getFullYear()*12+d.getMonth()}
const placeAmong=(score,scores)=>1+scores.filter(x=>x>score).length
/** Closes a finished month: each player's place and medal are kept, and everyone starts again. A clock that jumps back changes nothing. */
function turnMonth(now){
 const month=monthOf(now)
 for(const band of ['child','adult']){
  const old=Object.values(S.solo||{}).map(x=>x[band]).filter(r=>r&&r.month<month)
  const ended=old.map(r=>({r,month:r.month,score:r.score}))
  for(const {r,month:was,score} of ended){
   if(score){
    const place=placeAmong(score,[...rivals.map(x=>x[1]),...ended.filter(x=>x.month===was).map(x=>x.score)])
    r.last={month:was,score,place}
    if(place<4)(r.medals??=[0,0,0])[place-1]++
   }
   r.month=month;r.score=0
  }
 }
}
function soloRecord(p,now){turnMonth(now);return soloOf(p.id)[bandOf(p)]??={month:monthOf(now),score:0,best:0,games:0}}
/** This month's order for one age group: the household's scores, the computer's players and always the player who looks. */
function soloBoard(p,everybody,now){
 const mine=soloRecord(p,now),band=bandOf(p)
 const rows=[{id:p.id,score:mine.score},...everybody.filter(x=>x.id!==p.id&&bandOf(x)===band&&S.solo[x.id]?.[band]?.score).map(x=>({id:x.id,score:S.solo[x.id][band].score})),
  ...rivals.map((rival,i)=>({rival:i,score:rival[1]}))].sort((a,b)=>b.score-a.score)
 const scores=rows.map(x=>x.score)
 return rows.map(x=>({...x,place:placeAmong(x.score,scores)}))
}
/** The player's place with two neighbours on each side, or the nearest five at either end. */
function nearby(rows,id){
 const from=Math.max(0,Math.min(rows.length-5,rows.findIndex(x=>x.id===id)-2))
 return rows.slice(from,from+5)
}
/** One question for a player from these candidates: a fresh one while they last (a second chance first), then one of those seen longest ago. */
function freshest(p,list){
 const unseen=shuffle(list).filter(q=>!S.used[q.id])
 if(unseen.length)return unseen.find(q=>secondChance(p.id,q.id,p.kid))||unseen[0]
 // S.used keeps the order in which questions were shown (see show() below).
 const order=Object.fromEntries(Object.keys(S.used).map((id,i)=>[id,i]))
 const old=list.slice().sort((a,b)=>order[a.id]-order[b.id]).slice(0,Math.ceil(list.length/2))
 const missed=q=>S.learn?.[p.id]?.[topics[q.id]]?.due.some(d=>d.id===q.id)
 return old.find(missed)||old[0]
}
/** Marks a question as shown now, also when it comes back. */
function markShown(id){delete S.used[id];S.used[id]=1}
function newSolo(p){
 return {v:3,solo:1,i:0,who:[{id:p.id,kid:!!p.kid}],route:shuffle(Object.keys(packs)),golds:soloShape.golds.slice(),opts:{level:{},timer:0,hints:true,close:false},cards:[]}
}
/** A question of exactly this level that these cards don't rule out. */
function soloQuestion(g,world,level,cards){
 const p=g.who[0],busy=reserved(),echo=echoes(cards)
 const all=packs[world].filter(q=>q.kid===p.kid&&levelOf(q.id)===level&&!echo.has(q.id)&&!cards.some(c=>c.id===q.id)),free=all.filter(q=>!busy[q.id])
 return freshest(p,free.length?free:all)
}
/** The next question of a solo quiz always has the level of its place, so every score is earned on equal terms.
    On golden questions the player picks the level (chooseLevel in contest.js). */
function buildSolo(g){
 const at=g.cards.length,q=soloQuestion(g,g.route[at],soloShape.levels[at],g.cards)
 g.cards.push({id:q.id,order:choiceOrder(q.id),gold:g.golds.includes(at)})
}
/** Adds a finished solo quiz to the player's month and all-time best. Family statistics count family games only. */
function recordSolo(g,when){
 const p=g.who[0],r=soloRecord(p,when),score=points(g)[0]
 g.outcome={score,record:score>r.best,...rewardSolo(g,score,when)}
 r.games++;r.score=Math.max(r.score,score);r.best=Math.max(r.best,score)
}
/** Questions of one solo mission: threes from different worlds, the chosen one first, all for the player's own age. */
function drawAlone(a,world,count,rank){
 const p=person(S.alone),busy=reserved(),cards=[],worldList=[world,...shuffle(Object.keys(packs).filter(w=>w!==world))]
 for(const c of S.g?.cards||[])busy[c.id]=1
 while(cards.length<count){
  const w=worldList[Math.floor(cards.length/3)%worldList.length],band=packs[w].filter(q=>q.kid===!!p.kid).sort((q,r)=>rank(q)-rank(r))
  const wanted=(.35+.14*(a.heroes[0].skill[w]||0))*(band.length-1),echo=echoes(cards),dealt=q=>echo.has(q.id)||cards.some(c=>c.id===q.id)
  const free=band.filter(q=>!busy[q.id]&&!dealt(q)&&cards.every(c=>keepsSecret(byId[c.id],q))),unseen=free.filter(q=>!S.used[q.id])
  const pool=free.length?free:band.filter(q=>!dealt(q))
  const q=unseen.length?shuffle(unseen).sort((q,r)=>Math.abs(band.indexOf(q)-wanted)-Math.abs(band.indexOf(r)-wanted))[0]:freshest(p,pool)
  cards.push({id:q.id})
 }
 return cards
}
