/** Who plays the adventure's three seats: the first child (or the first player), then two grown-ups. With too few
    grown-ups someone takes a second turn, but a child never gets an adult's question while a grown-up is there. */
function crew(){
 if(S.alone){const p=person(S.alone);return [p,p,p]}
 const all=family(),first=all.find(p=>p.kid)||all[0],others=all.filter(p=>p!==first),grown=others.filter(p=>!p.kid)
 const [second=first,third]=grown.length?grown:others
 return [first,second,third||(first.kid&&grown.length?second:first)]
}
/* One save per family. Only the active mission holds a reservation on cards.
   Missions started from 2.2.5 carry v:2 and use docs/ADVENTURE-2.md: team hearts, hero powers, defeat help and fox
   reactions. A mission saved by an older version (no v) finishes under its original rules, like old quiz games. */
;(() => {
const party=[0,1,2], gem='<i class="adv-gem" aria-hidden="true"></i>'
const fresh=()=>({
 stage:0, chapter:1, story:1, view:'map', cards:[], pace:0, history:[], unlocked:[], defeats:0,
 heroes:party.map(()=>({xp:0,gems:0,skill:{},owned:[],gear:{}}))
})
const show=(view,index)=>{journey().view=view;render(index)}
const story=a=>a.story===2?2:1
const modern=a=>a.v===2
const title=a=>story(a)===2?t('The lost rainbow','Загублена веселка'):t('The stolen sunrise','Викрадений світанок')
const sunrise=()=>[
 ['⛵','🐙',t('The moon race','Місячні перегони'),t('Octo stole the sun! Race his ship to the first key. Each correct answer fills one sail.', 'Восьминіг украв сонце! Обженіть його корабель і заберіть перший ключ. Правильна відповідь напинає вітрило.'),
 t('The first key opens a path to a broken bridge.','Перший ключ відкриває шлях до зруйнованого мосту.'),
 [ ['ocean',t('Ride the waves','На хвилях')],['animals',t('Follow the fox','За лисом')] ]],
 ['🌉','🦖',t('The sky bridge','Небесний міст'),t('Rex guards the second key. Build a bridge, one plank per correct answer. Two in a row earn one extra plank once.', 'Рекс стереже другий ключ. Кожна правильна відповідь додає дошку до мосту. За перші дві поспіль отримаєте ще одну.'),
 t('Across the bridge, the second key glows. Someone is calling for help!','За мостом сяє другий ключ. Хтось кличе на допомогу!'),
 [ ['nature',t('Grow a vine','Виростити ліану')],['dinos',t('Climb the cliffs','Крізь скелі')] ]],
 ['🐦','🦈',t('The rescue','Порятунок'),t('A shark has trapped the light birds. Free one with each correct answer. Your net saves one bird on the first miss.', 'Акула впіймала пташок світла. Кожна правильна відповідь визволяє одну. За першої помилки одну врятує сітка.'),
 t('The birds bring the last key. The door to the moon swings open.','Пташки приносять останній ключ. Двері на Місяць відчиняються.'),
 [ ['earth',t('Fly over peaks','Над вершинами')],['food',t('Leave a berry trail','Стежка з ягід')] ]],
 ['☀','🐙',t('Boss · Octo’s tower','Бос · Вежа Восьминога'),t('Use all three keys! Each correct answer lights a ray. Light four in the first six turns to earn a bonus ray.', 'Скористайтеся трьома ключами! Правильна відповідь запалює промінь. Запаліть чотири за перші шість ходів і отримаєте ще один.'),
 t('You brought back the sunrise! Octo puts down his crown and joins the birds to watch.','Ви повернули світанок! Восьминіг знімає корону й милується сонцем разом із пташками.'),
 [ ['space',t('Take the rocket','Ракетою')],['science',t('Power the lift','На ліфті')] ]]
]
// Chapter 2 (docs/ADVENTURE-2.md): Grumble the storm cloud blew the rainbow's colours away; his crows race the family.
const rainbow=()=>[
 ['🌫️','🐦‍⬛',t('The foggy forest','Туманний ліс'),t('Grumble blew the rainbow away! His crows are racing you to the first colours. Each correct answer clears a patch of fog.','Бурчун здмухнув веселку! Його ворони вже летять по перші кольори. Кожна правильна відповідь розганяє клаптик туману.'),
 t('The fog lifts, and red and orange glow between the trees.','Туман розвіюється, і між деревами сяють червоний і помаранчевий.'),
 [ ['puzzle',t('Follow the riddles','Шляхом загадок')],['animals',t('Ask the forest animals','Спитати лісових звірів')] ]],
 ['💎','🐦‍⬛',t('The singing caves','Співочі печери'),t('Yellow and green are hidden deep in the caves. Each correct answer lights a crystal. The first three in a row light one extra crystal.','Жовтий і зелений сховані глибоко в печерах. Кожна правильна відповідь запалює кристал. Перші три поспіль запалять ще один.'),
 t('The crystals sing, and yellow and green fly out to join the others.','Кристали співають, і жовтий із зеленим вилітають до інших кольорів.'),
 [ ['body',t('Listen to your heart','Слухати серце')],['ocean',t('Swim the cave lake','Через печерне озеро')] ]],
 ['⛴️','🐦‍⬛',t('The cloud ferry','Хмарний пором'),t('Blue and indigo wait on a cloud island. Each correct answer paddles the ferry closer. The first miss costs no heart.','Блакитний і синій чекають на хмарному острові. Кожна правильна відповідь наближає пором. Перша помилка не забирає серця.'),
 t('Blue and indigo are safe. Only violet is left, in Grumble’s castle.','Блакитний і синій урятовано. Лишився тільки фіолетовий у замку Бурчуна.'),
 [ ['food',t('Share a cloud picnic','Пікнік на хмарі')],['space',t('Steer by the stars','За зорями')] ]],
 ['🌈','⛈️',t('Boss · Grumble’s storm castle','Бос · Грозовий замок Бурчуна'),t('Bring the colours home! Each correct answer paints a stripe of the rainbow. Paint five in the first eight turns to earn a bonus stripe.','Поверніть кольори додому! Кожна правильна відповідь малює смужку веселки. Намалюйте п’ять за перші вісім ходів і отримаєте ще одну.'),
 t('The rainbow shines again! Grumble looks at it, and for the first time he smiles.','Веселка знову сяє! Бурчун дивиться на неї й уперше всміхається.'),
 [ ['dinos',t('Climb the dino steps','Сходами динозаврів')],['earth',t('Cross the mountains','Через гори')] ]]
]
const stages=a=>story(a)===2?rainbow():sunrise()
// Twice in Chapter 2 the family decides together; both choices help the next challenge in a different way.
const decisions=()=>[
 [ '🦔',t('A lost little hedgehog is crying by the path. What shall we do?','Біля стежки плаче загублене їжаченя. Що зробимо?') ],
 [ '🦇',t('A little bat cannot find its way out of the caves. What shall we do?','Маленький кажан не може знайти виходу з печер. Що зробимо?') ]
]
const boosts=()=>({heart:t('Help first: one extra heart next time','Спершу допомогти: наступного разу ще одне серце'),ahead:t('Hurry on: the crows start one step behind','Поспішити далі: ворони почнуть на крок позаду')})
const goods=()=>[
 ['hero','🦁',5,t('Lion','Лев')],['hero','🦉',5,t('Owl','Сова')],
 ['hat','🧢',3,t('Cap','Кепка')],['hat','👑',7,t('Crown','Корона')],['hat','🎀',4,t('Bow','Бантик')],
 ['pal','🐧',4,t('Pip','Піп')],['pal','🦋',4,t('Luna','Луна')],['pal','☁️',5,t('Puff','Пуфик')],
 ['power','⚡',8,t('Super hint','Суперпідказка')]
]
// Each hero brings one power; the player's own animal is the default hero.
const heroOf=(h,i)=>h.gear.hero||animals[i]
// Alone, the player leads with the first hero, and the other two come along with their powers.
const heroNames=()=>({'🦊':t('Fox','Лис'),'🐼':t('Panda','Панда'),'🐯':t('Tiger','Тигр'),'🦁':t('Lion','Лев'),'🦉':t('Owl','Сова')})
const heroName=(h,i)=>S.alone&&i?heroNames()[heroOf(h,i)]:names()[i]
const powerOf=hero=>({'🦊':'hint','🐼':'retry','🐯':'shield','🦁':'double','🦉':'clue'})[hero]||'hint'
const powers=()=>({hint:['💡',t('Hint','Підказка')],retry:['🔁',t('Second try','Друга спроба')],shield:['🛡️',t('Shield','Щит')],double:['✨',t('Double','Подвійна')],clue:['🔍',t('Wise clue','Мудра підказка')]})
// True or false allows only Shield and Double; a hint, clue or second try would give the answer away.
const allowed=(power,k)=>k.hint!==false||power==='shield'||power==='double'
// Lion joins after Chapter 1's sky bridge and Owl after its boss. Older saves get what they have already earned.
const unlocked=a=>a.unlocked??=a.chapter>1||story(a)===2?['🦁','🦉']:a.stage>=2?['🦁']:[]
const reactions=()=>({right:[['Brilliant!','Чудово!'],['Yes! Well done!','Так! Молодець!'],['Super!','Супер!'],['You got it!','Влучно!'],['Hooray!','Ура!'],['Keep it up!','Так тримати!']],
 miss:[['So close!','Майже!'],['Next time!','Наступного разу вийде!'],['Good try!','Гарна спроба!'],['Never mind, keep going!','Нічого, граємо далі!'],['Now we know something new!','Зате дізналися нове!'],['Chin up!','Не сумуй!']]})
const line=(list,seed)=>{let h=7;for(const c of seed)h=(h*31+c.charCodeAt(0))>>>0;const x=list[h%list.length];return t(x[0],x[1])}
const fox=text=>'<div class="adv-fox" aria-live="polite"><img src="fox.svg" alt=""><span>'+escapeText(text)+'</span></div>'
function portrait(h,i){
 const {hero,hat,pal}=h.gear
 return '<span class="adv-face">'+icon(hero||animals[i])+(hat?'<i>'+icon(hat)+'</i>':'')+(pal?'<b>'+icon(pal)+'</b>':'')+'</span>'
}
const level=h=>1+Math.floor(h.xp/50)
function roster(a,interactive=false){
 return '<div class="row adv-roster">'+a.heroes.map((h,i)=>{
 const html=portrait(h,i)+'<span>'+heroName(h,i)+' · '+gem+' '+h.gems+'<small>'+t('Level ','Рівень ')+level(h)+' · '+h.xp+' XP</small></span>'
 return interactive?btn(html,()=>{a.shop=i;render(i)},a.shop===i?'chosen':''):'<div>'+html+'</div>'
 }).join('')+'</div>'
}
function shop(a){
 const h=a.heroes[a.shop],free=unlocked(a)
 return '<section class="panel adv-panel"><h2>'+t('Hero shop','Крамниця героїв')+'</h2>'+roster(a,true)+
 '<div class="adv-store">'+goods().filter(([slot,item])=>slot!=='power'||h.owned.includes(item)).map(([slot,item,cost,name],j)=>{
 // Heroes are story rewards, never sold; anyone who bought one before 2.2.5 keeps it. The Super hint is no longer
 // sold either (Owl's wise clue took its place); a hero who owns it keeps it, and their hints hide both wrong answers.
 const hero=slot==='hero',owned=h.owned.includes(item)||hero&&free.includes(item),equipped=h.gear[slot]===item
 const html=icon(item)+name+'<small>'+(equipped?'✓':owned?t('Wear','Обрати'):hero?icon('🔒')+t('Story','Сюжет'):gem+cost)+'</small>'
 if(!owned&&(hero||h.gems<cost))return '<div>'+html+'</div>'
 return btn(html,()=>{
 if(!owned){h.gems-=cost;h.owned.push(item)}
 if(equipped)delete h.gear[slot];else h.gear[slot]=item
 render(focus)
 },equipped?'chosen':'')
 }).join('')+'</div><small>'+t('Pick a hero, then buy and equip. Tap again to remove. Lion and Owl join through the story.','Оберіть героя, тоді купіть річ. Ще один дотик знімає її. Лев і Сова приєднуються за сюжетом.')+'</small>'+btn(t('Back','Назад'),()=>show(a.returnTo),'gold')+'</section>'
}
function links(a){
 // The other chapter, once open, is one press away; each chapter remembers its own stage.
 const other=story(a)===2?1:2,open=other===1||a.chapter>1||a.done1
 const swap=open&&a.view==='map'?btn(t('Chapter ','Розділ ')+other+' ›',()=>{(a.at??={})[story(a)]=a.stage;a.story=other;a.stage=a.at[other]||0;a.history=[];show('map')},'minor'):''
 return '<footer>'+btn(icon('🧢')+t('Hero shop','Крамниця'),()=>{a.shop=0;a.returnTo=a.view;show('shop')},'minor')+swap+btn(t('Home','Меню'),back,'minor')+'</footer>'
}
const turns=a=>a.stage===3?12:6
const target=(a,risk)=>Math.max(1,turns(a)*2/3+a.pace+risk-((a.defeats||0)>=3?1:0))
const helping=a=>(a.defeats||0)>=2
function map(a,s){
 const routes=s[5]
 const help=helping(a)?'<small class="adv-aid">'+icon('🎁')+t('Help from the islands: +1 heart, +1 power each','Допомога островів: +1 серце, +1 сила кожному')+((a.defeats||0)>=3?t(', goal −1',', ціль −1'):'')+'</small>':''
 return '<div class="adv-map"><div class="adv-land"><img class="island" src="'+routes[0][0]+'.svg"><div class="route">'+stages(a).map(([sym],i)=>'<i class="'+(a.stage===i?'here':'')+'">'+icon(i<a.stage?(story(a)===2?'🌈':'🔑'):sym)+'</i>').join('')+'</div></div>'+
 '<section class="panel adv-panel"><small>'+t('Chapter ','Розділ ')+story(a)+' · '+title(a)+' · '+(a.stage+1)+' / 4</small><h2>'+icon(s[1])+' '+s[2]+'</h2><p>'+s[3]+'</p><small>'+(S.alone?t('Beat the computer with your heroes. Each can help you ','Обіграйте комп’ютер разом із героями. Кожен може допомогти вам '):t('Beat the computer together. Each hero can help anyone ','Разом обіграйте комп’ютер. Кожен герой може допомогти будь-кому '))+(a.stage===3?t('twice.','двічі.'):t('once.','один раз.'))+'</small>'+help+
 routes.map(([world,name],risk)=>btn(icon(worlds[world][0])+'<span>'+name+'<small>'+t('Goal ','Ціль ')+target(a,risk)+' / '+turns(a)+' · +'+reward(a,risk)+gem+' '+t('each','кожному')+'</small></span>',()=>start(a,risk,world),'adv-path '+(!risk?'gold':''),!risk)).join('')+links(a)+'</section></div>'
}
// Estimated reading load ranks questions only within their existing age band.
function rank(q){return q.text[S.l].length+q.answers.reduce((n,x)=>n+x[S.l].length+(x[2]?0:8),0)}
function drawTeam(a,world){
 if(S.alone)return drawAlone(a,world,turns(a),rank)
 const excluded=usedNow()
 for(const c of S.g?.cards||[])excluded[c.id]=1
 let pools=available(excluded)
 pools.sort((x,y)=>Number(y.w===world)-Number(x.w===world))
 const cards=[]
 while(cards.length<turns(a)){
 const pool=pools.shift()
 if(!pool)return null
 const {w}=pool,echo=echoes(cards),rows=pool.rows.filter(row=>!row.some(id=>echo.has(id)))
 if(!rows.length)continue
 const positions={}
 for(const kid of [true,false]){
 const band=packs[w].filter(q=>q.kid===kid).sort((q,r)=>rank(q)-rank(r))
 band.forEach((q,i)=>positions[q.id]=i/(band.length-1))
 }
 const distance=row=>row.reduce((total,id,i)=>total+Math.abs(positions[id]-(.35+.14*(a.heroes[i].skill[w]||0))),0)
 const choices=shuffle(rows).flatMap(([c,m,d])=>[[c,m,d],[c,d,m]])
 const best=choices.sort((x,y)=>distance(x)-distance(y))[0]
 cards.push(...best.map(id=>({id})))
 pool.rows=rows.filter(row=>row[0]!==best[0])
 if(pool.rows.length)pools.push(pool)
 }
 return cards
}
function reward(a,risk){return (a.stage===3?8:4)+risk*2}
function start(a,risk,world){
 const cards=drawTeam(a,world)
 if(!cards)return show('empty')
 const boost=a.boost;delete a.boost
 const goal=Math.max(1,target(a,risk)-(boost==='ahead'?1:0)),extra=helping(a)?1:0
 Object.assign(a,{v:2,cards,i:0,risk,goal,world,team:0,rival:0,bonus:0,out:0,shield:0,freeMiss:0,newHero:null,
 helps:party.map(()=>turns(a)/6+extra),hearts:(a.stage===3?4:3)+extra+(boost==='heart'?1:0),
 bot:shuffle(cards.map((_,i)=>Number(i<goal-1)))})
 reveal(a)
}
function reveal(a){
 markShown(a.cards[a.i].id)
 show('turn')
}
// The stage's one-off bonus point, by chapter (see the stage texts).
function earned(a,right){
 if(a.bonus)return false
 const prev=k=>a.cards[a.i-k]?.pick===0
 if(story(a)===2)return (a.stage===1&&right&&prev(1)&&prev(2))||(a.stage===3&&a.i===7&&a.team+Number(right)>=5)
 return (a.stage===1&&right&&prev(1))||(a.stage===2&&!right)||(a.stage===3&&a.i===5&&a.team+Number(right)>=4)
}
function answer(a,c,q,p,pick){
 if(c.pick!=null||c.hidden?.includes(pick))return
 const right=pick===0
 // Panda's second try: the first miss only takes away that choice, and costs nothing.
 if(modern(a)&&!right&&c.power==='retry'&&!c.retried){
 c.retried=1
 if(q.type==='order')c.seq=[];else c.hidden=(c.hidden||[]).concat(pick)
 return render()
 }
 c.pick=pick
 learnAnswer(crew()[p].id,q.id,right)
 S.book??={}
 S.book[q.id]=1;shine()
 const h=a.heroes[p],aided=c.hidden||c.retried||c.power==='clue'
 const skill=h.skill[q.world]||0
 h.skill[q.world]=Math.max(-2,Math.min(4,skill+(right?(aided?0:1):-1)))
 const bonus=earned(a,right)
 c.add=Number(right)+Number(bonus)+Number(right&&c.power==='double')
 if(bonus)a.bonus=1
 if(modern(a)&&!right){
 if(a.shield){a.shield=0;c.saved=1}
 else if(story(a)===2&&a.stage===2&&!a.freeMiss){a.freeMiss=1;c.saved=1}
 else{a.hearts--;c.lost=1}
 if(a.hearts<=0)a.out=1
 }
 a.team+=c.add
 a.rival+=a.bot[a.i]
 render()
}
function next(a){
 if(!a.out&&a.i+1<a.cards.length){a.i++;return reveal(a)}
 a.won=!a.out&&a.team>a.rival
 a.prize=a.won?reward(a,a.risk):1
 a.xp=a.won?turns(a)*5:10
 a.heroes.forEach(h=>{h.xp+=a.xp;h.gems+=a.prize})
 a.pace=a.won?(a.team>a.goal?Math.min(1,a.pace+1):a.pace):Math.max(-1,a.pace-1)
 a.defeats=a.won?0:(a.defeats||0)+1
 if(a.won)a.history.push(a.world)
 // Story unlocks: Lion after Chapter 1's sky bridge, Owl after its boss.
 const free=unlocked(a),gain=a.won&&story(a)===1?(a.stage===1?'🦁':a.stage===3?'🦉':null):null
 if(gain&&!free.includes(gain)){free.push(gain);a.newHero=gain}
 if(a.won&&story(a)===1&&a.stage===3)a.done1=1
 a.cards=[]
 a.stamp=S.alone&&takeStamp(S.alone,Date.now())?1:0
 show('result')
}
function result(a,s){
 const end=a.won&&a.stage===3,again=fn=>()=>{fn();a.stage=0;a.history=[];show('map')}
 const heroName=a.newHero==='🦁'?t('Lion','Лев'):t('Owl','Сова')
 const lost=a.out?[t('Out of hearts!','Серця скінчилися!'),t('No worries: the team tries again with fresh questions.','Не страшно: команда спробує ще раз із новими запитаннями.')]:
 [story(a)===2?t('The crows were faster!','Ворони були швидші!'):t('Regroup!','Ще одна спроба!'),t('Your crew stays together. Try again with new questions.','Ваша команда разом. Спробуйте ще раз із новими запитаннями.')]
 const buttons=end?(story(a)===1?
 btn(t('Chapter 2: The lost rainbow','Розділ 2: Загублена веселка'),again(()=>{(a.at??={})[1]=0;a.story=2;a.choices={}}),'gold',true)+btn(t('Play chapter 1 again','Пройти розділ 1 знову'),again(()=>a.chapter++),'minor'):
 btn(t('Play chapter 2 again','Пройти розділ 2 знову'),again(()=>{a.chapter++;a.choices={}}),'gold',true)+btn(t('Back to chapter 1','Повернутися до розділу 1'),again(()=>{a.chapter++;a.story=1}),'minor')):
 btn(a.won?t('Next mission','Наступна місія'):t('Try again','Ще раз'),()=>{
 if(a.won){a.stage++;if(story(a)===2&&a.stage<3&&!(a.choices??={})[a.stage])return show('choice')}
 show('map')
 },'gold',true)
 return '<section class="panel adv-panel"><div class="adv-medal">'+icon(end?'🏆':a.won?(story(a)===2?'🌈':'🔑'):a.out?'💔':s[1])+'</div><h2>'+(a.won?(S.alone?t('Victory!','Перемога!'):t('Team victory!','Спільна перемога!')):lost[0])+' '+a.team+' : '+a.rival+'</h2><p>'+(a.won?s[4]:lost[1])+'</p>'+
 (a.newHero?'<p class="adv-unlock">'+icon(a.newHero)+t(heroName+' joins your team! Pick them in the hero shop.',heroName+(a.newHero==='🦁'?' приєднався':' приєдналася')+' до команди! Оберіть у крамниці героїв.')+'</p>':'')+
 (end?'<div>'+a.history.map(w=>icon(worlds[w][0])).join(' ➜ ')+'</div>':'')+
 '<b>'+(S.alone?t('Each hero gets ','Кожному героєві '):t('Everyone gets ','Кожному '))+ '+'+a.prize+gem+' · +'+a.xp+' XP</b>'+(S.alone&&a.stamp?'<small>'+stampNews(S.alone)+'</small>':'')+roster(a)+buttons+links(a)+(modern(a)?fox(a.won?t('Hooray! We did it!','Ура! У нас вийшло!'):t('We will do it next time!','Наступного разу вийде!')):'')+'</section>'
}
function choice(a){
 const [face,text]=decisions()[a.stage-1]
 return '<section class="panel adv-panel"><div class="adv-medal">'+icon(face)+'</div><h2>'+text+'</h2><small>'+(S.alone?t('Both choices help.','Обидва вибори допомагають.'):t('Decide together. Both choices help.','Вирішіть разом. Обидва вибори допомагають.'))+'</small>'+
 Object.entries(boosts()).map(([key,label],i)=>btn(label,()=>{a.choices[a.stage]=key;a.boost=key;show('map')},i?'':'gold',!i)).join('')+'</section>'
}
// 2.2.0 hints (old missions): hide wrong answers; true-or-false has none, ordering places the first item.
// An empty c.hidden still marks the hint as used.
function hint(a,c,i){
 if(c.pick!=null||!a.helps[i])return
 const k=kind(byId[c.id])
 if(!modern(a)){
 if(c.hidden)return
 const rule=k.hint
 if(rule===false)return
 a.helps[i]--
 if(rule==='first'){c.seq=[0];c.hidden=[]}
 else c.hidden=a.heroes[i].gear.power?[1,2]:shuffle([1,2]).slice(0,1)
 return render()
 }
 // From 2.2.5 each hero uses its own power, one power per question.
 const power=powerOf(heroOf(a.heroes[i],i))
 if(c.power||!allowed(power,k))return
 a.helps[i]--;c.power=power
 if(power==='hint'||power==='clue'){
 const both=power==='clue'||a.heroes[i].gear.power
 if(k.hint==='first')c.seq=both?[0,1]:[0];else c.hidden=both?[1,2]:shuffle([1,2]).slice(0,1)
 }
 if(power==='shield')a.shield=1
 render()
}
function helpBar(a,c,k,p){
 const who=crew(),label=i=>S.alone&&i?heroName(a.heroes[i],i):who[i].id===who[p].id?t('Me','Я'):nameOf(who[i])
 if(!modern(a))return c.hidden||k.hint===false?'':'<div class="adv-help">'+t('Use a hint','Підказка')+a.heroes.map((h,i)=>a.helps[i]?btn(portrait(h,i)+label(i)+' ×'+a.helps[i],()=>hint(a,c,i),'minor'):'').join('')+'</div>'
 if(c.power)return ''
 const list=powers(),buttons=a.heroes.map((h,i)=>{const power=powerOf(heroOf(h,i));return a.helps[i]&&allowed(power,k)?btn(portrait(h,i)+'<span>'+label(i)+'<small>'+icon(list[power][0])+list[power][1]+' ×'+a.helps[i]+'</small></span>',()=>hint(a,c,i),'minor'):''}).join('')
 return buttons?'<div class="adv-help">'+t('Hero power','Сила героя')+buttons+'</div>':''
}
function turn(a,s){
 const c=a.cards[a.i],q=byId[c.id],p=S.alone?0:a.i%3,rev=c.pick!=null
 document.body.style.setProperty('--sky',worlds[q.world][3])
 scene.style.opacity='.24'
 const hearts=modern(a)?' <i class="adv-hearts">'+icon('❤️').repeat(Math.max(0,a.hearts))+(a.shield?icon('🛡️'):'')+'</i>':''
 const hud='<div class="adv-hud"><span>'+icon(s[0])+t('Team ','Разом ')+a.team+' / '+a.goal+hearts+'</span><span>'+portrait(a.heroes[p],p)+names()[p]+' · '+(a.i+1)+' / '+turns(a)+'</span><span>'+icon(s[1])+t('Rival ','Суперник ')+a.rival+' / '+(a.goal-1)+'</span></div>'
 // Each question type draws its own prompt, extra display and choices (web/formats.js).
 const k=kind(q),shown=k.display(q,c,rev)
 const choices=k.choices(q,c,{rev,order:choiceOrder(q.id),hidden:c.hidden,pick:i=>k.select(q,c,i,x=>answer(a,c,q,p,x))})
 const note=modern(a)&&!rev&&c.retried?'<small class="adv-note">'+icon('🐼')+t('Second try: choose again!','Друга спроба: обери ще раз!')+'</small>':''
 const help=rev?'<div class="fact"><b>'+(c.pick===0?t('Correct!','Правильно!'):escapeText(verdictOf(q,c)))+' +'+c.add+(c.lost?' · <i class="adv-cost">−'+icon('❤️')+'</i>':c.saved?' · <i class="adv-cost">'+icon('🛡️')+'</i>':'')+'</b> '+escapeText(q.fact[S.l])+subject(q)+'</div>':helpBar(a,c,k,p)
 const reaction=modern(a)&&rev?fox(line(reactions()[c.pick===0?'right':'miss'],c.id+c.pick)):''
 return hud+'<div class="adv-prompt"><div class="adv-illustration">'+(rev&&!k.shown?illustration(q):icon(worlds[q.world][0]))+'</div>'+k.question(q,c,rev)+'</div>'+shown+note+'<div class="row choices">'+choices+'</div>'+(!rev&&!a.helps.some(Boolean)?'':help)+
 '<footer>'+btn(icon('🔊')+t('Replay','Повторити'),()=>{S.sound=true;save();window.adventureSpeak()},'minor')+
 (rev?btn((a.i+1===a.cards.length||a.out?t('Results','Підсумки'):S.alone?t('Next','Далі'):names()[(p+1)%3])+' ➜',()=>next(a),'gold',true):'')+btn(t('Pause','Пауза'),back,'minor')+'</footer>'+reaction
}
/** Render the saved campaign without advancing or paying rewards on resume. */
window.adventureView=()=>{
 const a=journey()||setJourney(fresh()),s=stages(a)[a.stage]
 if(a.view==='turn')return turn(a,s)
 if(a.view==='shop')return shop(a)
 if(a.view==='result')return result(a,s)
 if(a.view==='choice')return choice(a)
 if(a.view==='empty')return '<section class="panel"><p>'+t('Too few fresh questions. Start a new question cycle? Your heroes keep their progress.','Замало нових запитань. Повторити запитання з початку? Герої збережуть свій прогрес.')+'</p>'+btn(t('Back','Назад'),()=>show('map'),'',true)+btn(t('Reset question history','Скинути історію запитань'),()=>{S.used={};show('map')},'gold')+'</section>'
 return map(a,s)
}
window.adventureSpeak=()=>{
 const a=journey()
 if(page!=='adventure'||a?.view!=='turn'||document.hidden)return
 const c=a.cards[a.i],q=byId[c.id],rev=c.pick!=null,k=kind(q)
 stop()
 if(!S.sound){if(!rev&&k.after)k.after(q,c);return}
 voicePart(q,k.part(q,c,rev),!rev&&k.after?()=>k.after(q,c):null)
}
})()
