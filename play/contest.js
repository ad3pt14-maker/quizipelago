/* Competition rules from 2.2.5 (docs/COMPETITION.md): games with v:3 have 2 to 6 players, categories, difficulty, hints,
   an optional timer, Keep it close and comeback rules. Older games (v:2, or none) keep their own rules in engine.js.
   Nothing here touches the page, so tests and tools/balance.cjs load it in Node. */
const rulesV3={underdog:[[200,100],[100,50]],extraHint:200,step:100}
const lengths={3:{hints:1},5:{hints:2},10:{hints:3}}
/** Difficulty of a question, 1 to 3 within its age group. */
const levelOf=id=>levels[id]??tier(id)+1
const seats=g=>g.v===3?g.who.length:3
const rounds=g=>g.v===3?g.route.length:g.cards.length/3
const seat=g=>g.i%seats(g)
/** The comeback rules work on the last third of the islands: 1 of 3, 2 of 5 or 3 of 10. */
const lateFrom=g=>rounds(g)-Math.round(rounds(g)/3)
/** Replays a v:3 game from its recorded answers. `starts` holds everyone's score when each island began. */
function replayV3(g){
 const n=seats(g),scores=Array(n).fill(0),runs=Array(n).fill(0),starts=[]
 g.cards.forEach((c,j)=>{
  const p=j%n,island=Math.floor(j/n)
  if(!p)starts.push(scores.slice())
  if(c.pick==null)return
  const base=starts[island],top=Math.max(...base),late=island>=lateFrom(g),right=c.pick===0
  // On a golden island the player picks the level of the question: 100, 200 or 300 for a right answer, and a miss like any other.
  let delta=right?100*(c.level||1):late&&base[p]<top&&base[p]===Math.min(...base)?0:-50
  // Saved games from before 31 December 2026 hold a stake instead; those answers keep the points they had.
  if(c.gold&&c.stake!=null){
   const allowed=stakeOptions(scores[p]),stake=allowed.includes(c.stake)?c.stake:allowed[0]
   delta=right?(stake||50):-stake
  }
  if(right&&c.hinted)delta/=2
  if(c.timeout)delta=0
  runs[p]=right?runs[p]+1:0
  let bonus=runs[p]===3?50:runs[p]===5?100:0
  if(right&&late)bonus+=(rulesV3.underdog.find(([gap])=>top-base[p]>=gap)||[0,0])[1]
  scores[p]=Math.max(0,scores[p]+delta+bonus)
 })
 if(g.cards.length%n===0)starts.push(scores.slice())
 return {scores,runs,starts}
}
/** The underdog bonus the current player would earn for a right answer on this island. */
function underdog(g){
 if(g.v!==3)return 0
 const n=seats(g),island=Math.floor(g.i/n)
 if(island<lateFrom(g))return 0
 const base=replayV3(g).starts[island]
 return (rulesV3.underdog.find(([gap])=>Math.max(...base)-base[g.i%n]>=gap)||[0,0])[1]
}
/** Hints left for a seat: 1, 2 or 3 by length, and one more for a player far behind when the late islands begin. */
function hintsLeft(g,p){
 if(g.v!==3||!g.opts.hints)return 0
 const n=seats(g),from=lateFrom(g),island=Math.floor(g.i/n),start=replayV3(g).starts[from]
 const extra=island>=from&&start&&Math.max(...start)-start[p]>=rulesV3.extraHint?1:0
 return lengths[rounds(g)].hints+extra-g.cards.filter((c,j)=>j%n===p&&c.hinted).length
}
/** Places as in sports: ties share a place, and the next one is skipped (1, 1, 3). */
const places=scores=>scores.map(x=>1+scores.filter(y=>y>x).length)

/** Keep it close: +1 for a player a full step ahead of the others' average, -1 for one a full step behind. */
function closeShift(g,scores,p){
 if(!g.opts.close)return 0
 const others=scores.filter((_,i)=>i!==p),gap=scores[p]-others.reduce((a,b)=>a+b,0)/others.length
 return gap>=rulesV3.step?1:gap<=-rulesV3.step?-1:0
}
/** The level a player should get next in a world, or null when any level will do (a parent on Auto in a close game). */
function targetLevel(g,scores,p,world){
 const who=g.who[p],chosen=g.opts.level?.[who.id]||0,shift=closeShift(g,scores,p)
 if(!chosen&&!who.kid&&!shift)return null
 const auto=who.kid?(S.kidSkill?.[who.id]??(who.id==='daughter'?S.skill:{}))[world]??1:1
 return Math.max(1,Math.min(3,(chosen||auto+1)+shift))
}

/** Sets of questions that ask the same thing in other words. The owner keeps them all (30 December 2026), but one game,
    solo quiz or mission never asks two of a set. Questions that only share an answer or a fact are not listed. */
const sameQuestion=`ocean-109 body-73|ocean-105 science-104|ocean-112 science-99|nature-49 ocean-89|
 science-10 puzzle-109|ocean-26 ocean-92|earth-51 ocean-21|earth-48 ocean-54|
 nature-29 space-25|nature-35 space-42|nature-36 food-43|nature-45 food-41|
 nature-56 food-42|nature-23 science-36|food-45 science-28|ocean-22 space-48|
 nature-4 science-19|nature-5 science-7|nature-8 food-4|puzzle-10 science-8|
 space-1 earth-16|nature-1 space-2|nature-20 space-9|science-6 puzzle-2`.split('|').map(x=>x.trim().split(' '))
/** The questions that these cards rule out for the rest of their game. */
function echoes(cards){
 const asked=new Set(cards.filter(Boolean).map(c=>c.id))
 return new Set(sameQuestion.filter(set=>set.some(id=>asked.has(id))).flat())
}
const freshIn=(world,kid,used)=>packs[world].filter(q=>q.kid===kid&&!used[q.id])
/** Questions waiting in a game that is paused: the missions of every adventure, and the family quiz set aside for a solo one. */
function reserved(){
 const cards=[S.adv,S.kept,...Object.values(S.solo||{}).map(x=>x.adv)].flatMap(x=>x?.cards||[])
 return Object.fromEntries(cards.map(c=>[c.id,1]))
}
/** Questions that must not come back: everything already shown, and those reserved. */
const usedNow=()=>({...S.used,...reserved()})
/** How many islands each chosen world can still fill with fresh questions for these players. */
function islandsLeft(who,worldList,used=usedNow()){
 const kids=who.filter(p=>p.kid).length,adults=who.length-kids
 return worldList.map(w=>[w,Math.min(kids?Math.floor(freshIn(w,true,used).length/kids):Infinity,adults?Math.floor(freshIn(w,false,used).length/adults):Infinity)])
}
/** Picks the worlds of a new game. Each chosen world comes once before any repeats. Null when questions run short. */
function planRoute(who,worldList,n){
 const used=usedNow(),left=Object.fromEntries(islandsLeft(who,worldList,used)),route=[]
 // A world with a second chance for the child comes first (docs/LEARNING.md); parents never change the worlds.
 const kids=who.filter(p=>p.kid)
 const chance=Object.fromEntries(worldList.map(w=>[w,kids.length&&freshIn(w,true,used).some(q=>kids.some(p=>secondChance(p.id,q.id,true)))?1:0]))
 while(route.length<n){
  const pass=shuffle(worldList.filter(w=>left[w]>0)).sort((a,b)=>chance[b]-chance[a]||left[b]-left[a]).slice(0,n-route.length)
  if(!pass.length)return null
  for(const w of shuffle(pass)){if(route[route.length-1]===w&&pass.length>1)continue;route.push(w);left[w]--}
 }
 return route
}
/** True when nothing said on card p gives away card q, which is played later. */
function keepsSecret(p,q){return q.type==='tf'||[0,1].every(l=>![p.text[l],p.fact[l],...p.answers.map(a=>a[l])].join(' ').toLowerCase().includes(q.answers[0][l].toLowerCase()))}
/** The best question of a world for the player on seat p, beside the cards already on the island (null where there is none yet):
    no giveaway, the level nearest to the target, a second chance for a missed topic, then variety of question types. */
function bestQuestion(who,world,cards,p,target,taken,used=usedNow()){
 let pool=freshIn(world,who.kid,used).filter(q=>!taken.has(q.id))
 // The adventure may have used questions while this game was paused: then reuse rather than stop the game.
 if(!pool.length)pool=packs[world].filter(q=>q.kid===who.kid&&!taken.has(q.id))
 const rank=q=>[
  cards.every((c,i)=>!c||(i<p?keepsSecret(byId[c.id],q):keepsSecret(q,byId[c.id])))?0:1,
  target==null?0:Math.abs(levelOf(q.id)-target),
  secondChance(who.id,q.id,who.kid)?0:1,
  cards.some(c=>c&&byId[c.id].type===q.type&&q.type!=='classic')?1:0]
 return shuffle(pool).map(q=>[q,rank(q)]).sort((a,b)=>{for(let i=0;i<4;i++)if(a[1][i]!==b[1][i])return a[1][i]-b[1][i];return 0})[0][0]
}
/** Golden island: the player on turn picks a level, and the card dealt when the island began makes way for a question of it.
    Older games (v:2) that reach a golden island pick the same way. */
function chooseLevel(g,level){
 const n=seats(g),p=seat(g),from=g.i-p,c=g.cards[g.i],{world,kid}=byId[c.id],who=g.v===3?g.who[p]:{id:seatIds[p],kid}
 // Cards of players still to come on this island are only placeholders: they pick for themselves.
 const asked=g.cards.filter((x,j)=>j<g.i||j>=from+n)
 // When a level has run out, the nearest one takes its place, the easier one first, and the points stay as picked.
 const q=g.solo?soloQuestion(g,world,level,asked):bestQuestion(who,world,g.cards.slice(from,g.i),p,level-.1,new Set([...asked.map(x=>x.id),...echoes(asked)]))
 Object.assign(c,{id:q.id,order:choiceOrder(q.id),level})
 delete c.shift
}
/** Builds the cards of one island as it starts, so difficulty follows the scores. Children's questions are chosen
    first, from their own results and scores only, so a parent's question can never narrow a child's choice. */
function buildIsland(g){
 if(g.solo)return buildSolo(g)
 const n=seats(g),island=g.cards.length/n,world=g.route[island],scores=replayV3(g).scores,used=usedNow(),cards=Array(n).fill(null)
 const order=g.who.map((p,i)=>i).sort((a,b)=>Number(g.who[b].kid)-Number(g.who[a].kid)||a-b)
 for(const p of order){
  const who=g.who[p],taken=new Set([...cards.filter(Boolean).map(c=>c.id),...echoes([...g.cards,...cards])])
  const best=bestQuestion(who,world,cards,p,targetLevel(g,scores,p,world),taken,used)
  const shift=closeShift(g,scores,p)
  cards[p]={id:best.id,order:choiceOrder(best.id),gold:g.golds.includes(island),...(shift?{shift}:{})}
 }
 g.cards.push(...cards)
}
/** Starts a v:3 game. The final island is always golden; the other golden ones are never the first. */
function newContest(who,route,opts){
 const n=route.length,golds=[n-1,...shuffle(Array.from({length:n-2},(_,i)=>i+1)).slice(0,Math.round(n/3)-1)]
 return {v:3,i:0,who,route,golds,opts,cards:[]}
}
/** Uses one of the player's hints on a card: hides one wrong answer, or places the first item of an order. */
function useHint(g,c,p){
 const rule=kind(byId[c.id]).hint
 if(c.pick!=null||c.hinted||rule===false||hintsLeft(g,p)<1)return false
 c.hinted=1
 if(rule==='first')c.seq=[0];else c.hidden=shuffle([1,2]).slice(0,1)
 return true
}
/** Adds a finished game to the family's statistics (S.stats per player, S.results for the last ten games). */
function recordGame(g,when){
 if(g.counted)return
 g.counted=1
 if(g.solo)return recordSolo(g,when)
 const ids=g.v===3?g.who.map(p=>p.id):seatIds,scores=points(g),place=places(scores)
 S.stats??={}
 ids.forEach((id,i)=>{
  const s=S.stats[id]??={points:0,games:0,first:0,second:0,third:0,best:0}
  s.points+=scores[i];s.games++;s.best=Math.max(s.best,scores[i])
  const medal=['first','second','third'][place[i]-1];if(medal)s[medal]++
 })
 const islands=rounds(g),worldsPlayed=g.v===3?g.route:g.cards.filter((_,j)=>j%3===0).map(c=>byId[c.id].world)
 S.results=[{at:when,size:islands,worlds:[...new Set(worldsPlayed)],players:ids.map((id,i)=>[id,scores[i],place[i]])},...(S.results||[])].slice(0,10)
}
