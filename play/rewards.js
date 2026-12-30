/* Rewards for playing alone (docs/SINGLE-PLAYER.md): the island trail, the stamp card and the category stars. They only
   change how a player looks, never a score, and nothing already won can be lost. S.solo[player].prizes keeps what cannot
   be worked out again: `points` on the trail, `stamps` and the `day` of the last one, and the rewards `chosen` from full
   cards. Stars come from S.learn. No page is touched here, so tests load this file in Node. */
/** Each island: its world, the points that reach it, and its reward as [kind, icon, English, Ukrainian]. */
const trail=[
 ['animals',500,['icon','🦔','Hedgehog','Їжачок']],['ocean',1500,['pal','🐠','Little fish','Рибка']],['dinos',3000,['icon','🦖','T. rex','Тиранозавр']],
 ['nature',5000,['hat','👒','Sun hat','Капелюшок']],['earth',7500,['icon','🦘','Kangaroo','Кенгуру']],['food',10500,['pal','🐝','Bee','Бджілка']],
 ['puzzle',14000,['hat','🎩','Top hat','Циліндр']],['space',18000,['pal','🪐','Planet','Планета']],['science',22500,['icon','🤖','Robot','Робот']],['body',27000,['icon','🐉','Dragon','Дракон']]]
/** A full card offers the first reward of each kind that the player does not have yet. */
const cardRewards=[
 ['icon','🦦','Otter','Видра'],['icon','🐹','Hamster','Хом’як'],['icon','🦩','Flamingo','Фламінго'],
 ['hat','🌺','Flower','Квітка'],['hat','⛑️','Helmet','Шолом'],['hat','🍄','Mushroom hat','Гриб-капелюх'],
 ['pal','🎈','Balloon','Кулька'],['pal','🐞','Ladybird','Сонечко'],['pal','🦜','Parrot','Папуга']]
/** For one, two and three stars in all ten categories. */
const starRewards=[['hat','🎓','Graduation cap','Шапка випускника'],['pal','🪁','Kite','Повітряний змій'],['pal','🌟','Bright star','Ясна зірка']]
const starSteps=[5,15,30],cardSize=7
const prizesOf=id=>soloOf(id).prizes??={points:0,stamps:0,chosen:[]}
const starsFor=right=>starSteps.filter(n=>right>=n).length
/** Right answers of one player in one category, from every quiz and adventure. */
const rightIn=(id,world)=>Object.entries(S.learn?.[id]||{}).reduce((n,[topic,e])=>n+(topic.split('.')[0]===world?e.right:0),0)
const starsOf=id=>trail.map(([world])=>starsFor(rightIn(id,world)))
const offers=id=>['icon','hat','pal'].map(kind=>cardRewards.find(r=>r[0]===kind&&!prizesOf(id).chosen.includes(r[1]))).filter(Boolean)
const cardFull=id=>prizesOf(id).stamps>=cardSize&&offers(id).length>0
/** Everything the player has won, in the order of the lists above. */
function wonBy(id){
 const {points,chosen}=prizesOf(id),fewest=Math.min(...starsOf(id))
 return [...trail.filter(x=>points>=x[1]).map(x=>x[2]),...cardRewards.filter(r=>chosen.includes(r[1])),...starRewards.slice(0,fewest)]
}
const dayOf=when=>{const d=new Date(when);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
/** The first solo game of a day earns a stamp. Stamps wait on a full card, so a late choice costs nothing. */
function takeStamp(id,when){
 const p=prizesOf(id),day=dayOf(when)
 if(p.day===day||!offers(id).length)return false
 p.day=day;p.stamps++;return true
}
/** Swaps a full card for one of its rewards. */
function choosePrize(id,sign){
 if(!cardFull(id)||!offers(id).some(r=>r[1]===sign))return false
 const p=prizesOf(id);p.stamps-=cardSize;p.chosen.push(sign);return true
}
/** After a solo quiz: its points move the player along the trail. Tells the result page what is new. */
function rewardSolo(g,score,when){
 const id=g.who[0].id,p=prizesOf(id),from=p.points,right=g.cards.filter(c=>c.pick===0).map(c=>byId[c.id].world)
 const now=starsOf(id),before=trail.map(([world])=>starsFor(rightIn(id,world)-right.filter(w=>w===world).length))
 p.points+=score
 return {
  won:[...trail.filter(x=>x[1]>from&&x[1]<=p.points).map(x=>x[2]),...starRewards.slice(Math.min(...before),Math.min(...now))],
  stars:trail.map(x=>x[0]).filter((_,i)=>now[i]>before[i]),stamp:takeStamp(id,when)}
}
