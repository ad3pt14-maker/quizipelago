/* Screens around the quiz from 2.2.5 (docs/COMPETITION.md): the family's players, game setup and the leaderboard.
   Players are kept in S.players by id. The ids daughter, mum and dad are always in the list, for older saves; a family
   can rename, change or remove these players like any other. The adventure picks its three seats in crew(). */
const presets=[['Mum','Мама'],['Dad','Тато'],['Son','Син'],['Daughter','Донечка'],['Grandma','Бабуся'],['Grandpa','Дідусь'],['Brother','Брат'],['Sister','Сестра'],['Aunt','Тітка'],['Uncle','Дядько'],['Cousin','Кузен'],['Friend','Друг'],['Best friend','Подруга'],['Guest','Гість']]
const faces='🦊 🐼 🐯 🦁 🐰 🐻 🐨 🐸 🐵 🐧 🦄 🐱 🐶 🐮 🐷 🦉 🦋 🐢 🐙 🐳 👧 👦 👵 👴'.split(' ')
const permanent={daughter:{id:'daughter',icon:'🦊',kid:true,name:['Daughter','Донечка']},mum:{id:'mum',icon:'🐼',kid:false,name:['Mum','Мама']},dad:{id:'dad',icon:'🐯',kid:false,name:['Dad','Тато']}}
const everyone=()=>{const saved=S.players||[];return [...seatIds.map(id=>({...permanent[id],...saved.find(p=>p.id===id)})),...saved.filter(p=>!permanent[p.id])]}
/** Players that can join a game. Removed players stay in S.players with `gone`, so old results keep their names. */
const family=()=>everyone().filter(p=>!p.gone)
const person=id=>everyone().find(p=>p.id===id)||{id,icon:'🙂',name:['Player','Гравець']}
/** The first page of the game on a new device: language, then the family. Nobody is in the list yet. */
function newFamily(){S.welcome=1;S.l=/^uk/i.test(navigator.language)?1:0;S.players=seatIds.map(id=>({id,gone:1}));S.setup={who:[]}}
/** A preset name follows the game's language; a typed name stays as it was typed. */
const nameOf=p=>typeof p.name==='string'?p.name:p.name[S.l]
const playerId=(g,i)=>g.v===3?g.who[i].id:seatIds[i]
const playerName=(g,i)=>escapeText(nameOf(person(playerId(g,i))))
/** A player's icon with the outfit and companion they chose to wear (web/rewards.js). */
const faceIcon=p=>p.hat||p.pal?'<span class="face">'+icon(p.icon)+(p.hat?'<i class="hat">'+icon(p.hat)+'</i>':'')+(p.pal?'<i class="pal">'+icon(p.pal)+'</i>':'')+'</span>':icon(p.icon)
const faceOf=(g,i)=>faceIcon(person(playerId(g,i)))
/** The players of the next family game, in turn order: at least two, unless only one is in the list. */
function party(){
 const all=family(),picked=(S.setup?.who||seatIds).map(id=>all.find(p=>p.id===id)).filter(Boolean).slice(0,6)
 return picked.length>1?picked:all.slice(0,3)
}
const chosenWorlds=()=>{const list=(S.setup?.worlds||[]).filter(w=>packs[w]);return list.length?list:Object.keys(packs)}
function edit(id,change){S.players??=[];let p=S.players.find(x=>x.id===id);if(!p)S.players.push(p={id});Object.assign(p,change)}
const setup=()=>S.setup??={}
const lengthName=n=>n===3?t('Quick','Швидка'):n===5?t('Classic','Класика'):t('Epic','Епічна')
const newId=()=>{let n=1;while(everyone().some(p=>p.id==='p'+n))n++;return 'p'+n}
const freeFace=list=>faces.find(f=>!list.some(p=>p.icon===f))||'🙂'
/** Adds a player in the welcome. The first child and the first two grown-ups get the ids that older saves use. */
function join(kid){
 const all=family(),id=(kid?['daughter']:['mum','dad']).find(id=>!all.some(p=>p.id===id))||newId()
 const names=(kid?'Daughter Son Sister Brother Cousin Friend':'Mum Dad Grandma Grandpa Aunt Uncle').split(' ').map(n=>presets.find(x=>x[0]===n))
 edit(id,{icon:freeFace(all),kid,name:names.find(n=>!all.some(p=>p.name[0]===n[0]))||['Guest','Гість'],gone:undefined})
 S.setup.who=[...S.setup.who,id]
}

/* Timer: starts after the question has been read, waits during Replay and Pause, and gives children half as long again. */
let countdown=null,clockCard=null,clockLeft=0,beeper=null
function pauseTimer(){clearInterval(countdown);countdown=null}
function runTimer(g,c,q){
 pauseTimer()
 if(g.v!==3||!g.opts.timer||c.pick!=null||page!=='play'||(q.type==='memory'&&!c.ready))return
 // A sound clue plays first; the clock starts when it ends.
 if(q.type==='sound'&&!clue.paused&&!clue.ended){clue.addEventListener('ended',()=>{if(S.g?.cards[S.g.i]===c)runTimer(g,c,q)},{once:true});return}
 if(clockCard!==c){clockCard=c;clockLeft=timeFor(g,g.who[seat(g)])}
 let before=Date.now();showClock()
 countdown=setInterval(()=>{
  const now=Date.now(),was=Math.ceil(clockLeft);clockLeft-=(now-before)/1000;before=now
  if(clockLeft<=0){pauseTimer();c.timeout=1;return answer(9)}
  if(Math.ceil(clockLeft)!==was){showClock();if(clockLeft<5)tick()}
 },200)
}
const timeFor=(g,p)=>g.opts.timer*(p.kid?1.5:1)
function showClock(){const e=document.querySelector('.clock');if(e){e.textContent=Math.ceil(clockLeft);e.style.setProperty('--left',Math.max(0,clockLeft/timeFor(S.g,S.g.who[seat(S.g)]))*360+'deg');e.classList.toggle('soon',clockLeft<=5)}}
/** A soft tick, made on the device, for the last five seconds. */
function tick(){
 if(!S.sound&&!S.music)return
 try{beeper??=new AudioContext();const o=beeper.createOscillator(),v=beeper.createGain();o.frequency.value=880;v.gain.setValueAtTime(.05,beeper.currentTime);v.gain.exponentialRampToValueAtTime(.001,beeper.currentTime+.09);o.connect(v).connect(beeper.destination);o.start();o.stop(beeper.currentTime+.1)}catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&page==='play'&&clockCard&&clockCard===S.g?.cards[S.g.i])runTimer(S.g,clockCard,byId[clockCard.id])})

/* Small additions to the play, score and winner screens. All of them are empty for older games. */
function playBadges(g,c,rev){
 if(g.v!==3)return ''
 const bonus=!rev&&underdog(g)
 return (c.hinted?icon('💡'):'')+(bonus?'<i class="boost">'+icon('🚀')+'+'+bonus+'</i>':'')+(!rev&&g.opts.timer?'<i class="clock">'+Math.ceil(clockCard===c?clockLeft:timeFor(g,g.who[seat(g)]))+'</i>':'')
}
function hintButton(g,c,q,p){
 const n=hintsLeft(g,p)
 if(n<1||c.hinted||kind(q).hint===false||(q.type==='memory'&&!c.ready)||c.seq?.length)return ''
 // A hint halves the points for a right answer (docs/COMPETITION.md), so the button says so before it is pressed.
 return btn('<span>'+icon('💡')+t('Hint','Підказка')+' · '+n+'</span><small>'+t('half points','половина балів')+'</small>',()=>{if(useHint(g,c,p))render()},'minor hint')
}
function roundNote(g,end,round,n){
 if(g.v!==3)return ''
 if(end){const k=g.cards.filter(c=>c.shift).length;return k?'<small class="note">'+t('Keep it close adjusted '+k+(k===1?' question.':' questions.'),'«Рівна гра» змінила складність запитань: '+k+'.')+'</small>':''}
 return round===lateFrom(g)?'<small class="note">'+icon('🚀')+t('Comeback time! Players behind earn bonus points, and the final island is golden.','Час наздоганяти! Хто позаду, отримує додаткові бали, а останній острів золотий.')+'</small>':''
}

/* Setup screens. Each page has one parent, so Back always goes one step up. */
let editing=null,typed='',alphabet=1,creditsLeaf=0
const parentPage={solo:'home',stamps:'rewards',stars:'rewards',look:'rewards',leaders:'results',progress:'results',audio:'settings',help:'settings',players:'rules',categories:'rules',difficulty:'rules',people:'players',joining:'welcome',presets:'person',letters:'person',lastgames:'leaders',clearstats:'leaders',credits:'help',privacy:'help'}
const parentOf=name=>name==='person'?(S.welcome?'joining':'people'):name==='soloboard'?boardFrom:name==='rewards'?rewardsFrom:name==='faces'?facesFrom:
 name==='adventure'&&S.alone&&family().length>1?'solo':name==='people'&&family().length<2?'home':parentPage[name]||'home'
const panel=(title,body,cl='')=>'<section class="panel sheet '+cl+'"><h2>'+title+'</h2>'+body+'</section>'
const cycle=(list,x)=>list[(list.indexOf(x)+1)%list.length]
const levelName=n=>[t('Auto','Авто'),t('Easy','Легко'),t('Medium','Середньо'),t('Hard','Складно')][n||0]
/** Home's setup button shows who plays, so the last choice is visible before the one-press start. */
const setupButton=()=>door(party().map(p=>faceIcon(p)).join('')+' '+t('Players and rules','Гравці й правила'),'rules')
function startQuiz(){starting=null;S.g?go('replace'):begin()}

/* Single player (web/solo.js, docs/SINGLE-PLAYER.md). `starting` is the solo player waiting for the answer on "End the
   current game?", and `soloInRow` counts solo quizzes one after another, to suggest a break. `choosing` is what a name on "Who is playing?" starts: a solo quiz or that player's own adventure. */
let starting=null,soloWho=null,boardFrom='solo',soloInRow=0,choosing='quiz'
function chooseSolo(what){choosing=what;go('solo')}
const soloPlayer=()=>family().find(p=>p.id===soloWho)||party()[0]||family()[0]
/** A paused family quiz is set aside and comes back afterwards; only a paused solo quiz has to be given up. */
function startSolo(id){starting=id;S.g?.solo?go('replace'):beginSolo(id)}
function beginSolo(id){
 starting=null;soloWho=id;soloInRow++
 if(S.g)S.kept=S.g
 S.quiz=(S.quiz||0)+1;S.g={...newSolo(person(id)),l:S.l};nextWorld()
}
/** Opens the family's adventure, or one player's own. */
function openJourney(id){if(id){S.alone=soloWho=id;soloInRow=0}else delete S.alone;go('adventure')}
const chooser=pick=>family().length<2?'':'<div class="row people'+(family().length>4?' many':'')+'">'+family().map((p,i)=>{const on=p.id===soloPlayer().id;return btn(faceIcon(p)+(family().length<5||on?escapeText(nameOf(p)):''),()=>{soloWho=p.id;render(i)},on?'chosen':'',false,on)}).join('')+'</div>'
function soloTable(p){
 return '<table class="ladder">'+nearby(soloBoard(p,family(),Date.now()),p.id).map(x=>{
  const [face,name]=x.id?[faceIcon(person(x.id)),escapeText(nameOf(person(x.id)))]:[icon(rivals[x.rival][0]),rivals[x.rival][2+S.l]+' <small>'+t('computer','комп’ютер')+'</small>']
  return '<tr'+(x.id===p.id?' class="me"':'')+'><td>'+x.place+'. '+face+' '+name+'</td><td>'+(x.score||'–')+'</td></tr>'}).join('')+'</table>'
}
/* Rewards (web/rewards.js). `rewardsFrom` and `facesFrom` say where Back leads: these pages open from two places each. */
let rewardsFrom='results',facesFrom='person'
const kindName=kind=>({icon:t('Player icon','Іконка гравця'),hat:t('Outfit','Убрання'),pal:t('Companion','Супутник')})[kind]
const thousands=n=>n.toLocaleString(S.l?'uk-UA':'en-GB')
/** Ukrainian needs бал, бали or балів after a number. */
const pointsText=n=>thousands(n)+' '+t('points',n%10===1&&n%100!==11?'бал':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'бали':'балів')
const starRow=n=>'<em aria-label="'+n+' / 3">'+[1,2,3].map(i=>i<=n?'<u>★</u>':'☆').join('')+'</em>'
function trailBar(points){
 const at=trail.findIndex(x=>x[1]>points),from=at>0?trail[at-1][1]:0
 return '<div class="bar"><i style="width:'+(at<0?100:Math.round(100*(points-from)/(trail[at][1]-from)))+'%"></i></div>'
}
function trailNext(points){
 const next=trail.find(x=>x[1]>points);if(!next)return t('You have reached every island!','Ви дісталися всіх островів!')
 const [world,goal,r]=next,left=pointsText(goal-points)
 return t(left+' to '+worlds[world][1]+': ','Ще '+left+' до острова «'+worlds[world][2]+'»: ')+'<span class="who">'+icon(r[1])+r[2+S.l]+'</span>'
}
const stampNews=id=>icon('📅')+t('New stamp: ','Нова наклейка: ')+Math.min(prizesOf(id).stamps,cardSize)+' / '+cardSize
/** Opens the page where a new reward can be put on. */
function tryOn(id,r){
 soloWho=id
 if(r[0]==='icon'){editing=id;facesFrom='look';go('faces')}else go('look')
}
/** What a solo quiz brought: a new reward or the way to the next one, then today's stamp and new stars. */
function soloNews(id,{won=[],stars=[],stamp}){
 const {points}=prizesOf(id),first=won[0],signs=won.map(r=>'<span class="who">'+icon(r[1])+r[2+S.l]+'</span>').join(' ')
 const title=!first?trailNext(points):won.length>1?t('New rewards: ','Нові нагороди: ')+signs:({icon:t('New player icon: ','Нова іконка: '),hat:t('New outfit: ','Нове вбрання: '),pal:t('New companion: ','Новий супутник: ')})[first[0]]+signs
 const small=[...(stamp?[stampNews(id)]:[]),...stars.map(w=>icon(worlds[w][0])+categoryOf(w)+' '+starRow(starsFor(rightIn(id,w))))]
 return '<div class="box"><b><span>'+title+'</span></b>'+trailBar(points)+(small.length?'<small class="news">'+small.map(x=>'<span class="who">'+x+'</span>').join('')+'</small>':'')+'</div>'
}
/** The end of a solo quiz: the score, this month's neighbours, and a break after three in a row. */
function soloResult(g){
 const {score,record,won=[]}=g.outcome,p=person(g.who[0].id)
 return '<section class="panel sheet solo-end"><h2>'+icon('🏆')+' '+t('Your score: ','Ваш результат: ')+score+'</h2>'+(record?'<b class="best">'+t('New personal best!','Новий особистий рекорд!')+'</b>':'')+soloNews(p.id,g.outcome)+soloTable({...p,kid:g.who[0].kid})+
  (soloInRow>2?'<small>'+icon('🌙')+t('Three quizzes in a row! A good moment for a break: everything is saved.','Уже три вікторини поспіль! Саме час перепочити: усе збережено.')+'</small>':'')+
  '<div class="row after">'+btn(t('Home','Додому'),back,'minor',soloInRow>2)+(won.length?btn(icon('🎭')+t('Try it on','Приміряти'),()=>{rewardsFrom='home';tryOn(p.id,won.at(-1))}):btn(icon('🎁')+t('Rewards','Нагороди'),()=>{rewardsFrom='home';soloWho=p.id;go('rewards')}))+btn(t('Play again','Зіграти ще'),()=>startSolo(p.id),'gold',soloInRow<3)+'</div></section>'
}
/** Everything in the game made by others. Addresses are plain text, because the game never opens the network. */
const creditPages=()=>{
 const ccby='CC BY 4.0 · creativecommons.org/licenses/by/4.0',apache='Apache 2.0 · apache.org/licenses/LICENSE-2.0',uk='ukrainian-tts-datasets · github.com/egorsmkv/ukrainian-tts-datasets · '+apache
 const sounds=Object.values(soundCredits).map(([author,licence,file])=>[escapeText(file),(author==='Unknown'?t('Unknown author','Автор невідомий'):escapeText(author))+' · '+licenceName(licence)])
 const note=t('Recordings from commons.wikimedia.org. The clips were trimmed and converted. Clips made from CC BY-SA recordings stay under that same licence. Licences: creativecommons.org/licenses','Записи з commons.wikimedia.org. Їх обрізано й перетворено на інший формат. Уривки із записів під CC BY-SA лишаються під тією самою ліцензією. Ліцензії: creativecommons.org/licenses')
 return [[t('Pictures and music','Малюнки й музика'),'',[
   [t('Pictures','Малюнки'),'Twemoji 16.0.1 · Twitter, Inc. & contributors · github.com/jdecked/twemoji · '+ccby],
   [t('Islands','Острови'),t('Drawn for this game, with Twemoji icons','Намальовано для цієї гри, зі значками Twemoji')],
   [t('Logo lettering','Літери логотипа'),'Nunito · The Nunito Project Authors · SIL Open Font License 1.1'],
   [t('Map','Мапа'),'Natural Earth · naturalearthdata.com · '+t('public domain','суспільне надбання')],
   [t('Music','Музика'),t('Original, made for this game','Оригінальна, створена для цієї гри')]]],
  [t('Voices','Голоси'),t('Synthetic voices, made with Piper · github.com/OHF-Voice/piper1-gpl','Синтезовані голоси, створені за допомогою Piper · github.com/OHF-Voice/piper1-gpl'),[
   ['Alba','University of Edinburgh · datashare.ed.ac.uk/handle/10283/3270 · '+t('base voice','базовий голос')+': Hi-Fi TTS, NVIDIA · '+ccby],
   ['Cori','Cori Samuel, LibriVox · Hi-Fi TTS, NVIDIA · openslr.org/109 · '+ccby],
   [t('Tetiana, Mykyta, Lada','Тетяна, Микита, Лада'),uk]]],
  ...Array.from({length:Math.ceil(sounds.length/6)},(_,i)=>[t('Sounds','Звуки'),note,sounds.slice(i*6,i*6+6)])]
}
const screens={
 credits(){
  const pages=creditPages(),[title,note,rows]=pages[creditsLeaf],last=pages.length-1
  // The arrow that was pressed keeps the focus while there is a page to turn to.
  const turn=(n,forward)=>()=>{creditsLeaf=n;render(forward?(n<last?2:1):(n?0:1))}
  return panel(title+' · '+(creditsLeaf+1)+' / '+pages.length,(note?'<small>'+note+'</small>':'')+'<div class="sources">'+rows.map(([name,text])=>'<p><b>'+name+'</b><small>'+text+'</small></p>').join('')+'</div><div class="row">'+
   (creditsLeaf?btn('←',turn(creditsLeaf-1,false),'minor'):'')+btn(t('Back','Назад'),back,'gold',creditsLeaf===last)+(creditsLeaf<last?btn('→',turn(creditsLeaf+1,true),'minor',true):'')+'</div>','wide')
 },
 privacy(){
  return panel(t('Privacy','Приватність'),'<p>'+t('Quizipelago does not collect or share personal information. Names, scores and progress stay on this device. To delete them, clear this site’s data in your browser.','«Дивоострови» не збирають і не передають особистих даних. Імена, бали й поступ зберігаються лише на цьому пристрої. Щоб стерти їх, очистьте дані цього сайту в браузері.')+'</p><p>'+t('Questions about privacy: ','Запитання про приватність: ')+'yhadzhylov@gmail.com</p><p><a href="'+t('https://ad3pt14-maker.github.io/quizipelago/privacy/','https://ad3pt14-maker.github.io/quizipelago/privacy/uk/')+'" target="_blank" rel="noopener">'+t('Full privacy policy','Повна політика приватності')+'</a></p>'+btn(t('Back','Назад'),back,'gold',true))
 },
 welcome(){
  const language=(l,name)=>btn(name,()=>{S.l=l;go('joining')},S.l===l?'chosen':'',S.l===l,S.l===l)
  return panel('<img class="fox" src="fox.svg" alt="">'+t('Choose your language','Оберіть мову'),'<div class="row languages">'+language(0,'English')+language(1,'Українська')+'</div>')
 },
 // Start goes straight into a Quick quiz, so a new family plays before it meets the menu.
 joining(){
  const who=S.setup.who,add=(kid,i)=>()=>{join(kid);render(S.setup.who.length<6?S.setup.who.length+i:undefined)}
  return panel(t('Who is playing?','Хто грає?'),'<small>'+t('Add one to six players. You can change them later.','Додайте від одного до шести гравців. Їх можна змінити пізніше.')+'</small>'+
   (who.length?'<div class="cards two">'+who.map(person).map(p=>btn(faceIcon(p)+'<span>'+escapeText(nameOf(p))+'<small>'+(p.kid?t('Child','Дитина'):t('Adult','Дорослий'))+'</small></span>',()=>{editing=p.id;go('person')})).join('')+'</div>':'')+
   (who.length<6?'<div class="row">'+btn(icon('➕')+t('Add a child','Додати дитину'),add(true,0))+btn(icon('➕')+t('Add a grown-up','Додати дорослого'),add(false,1))+'</div>':'')+
   (who.length?btn(t('Start','Почати')+' ➜',()=>{delete S.welcome;who.length>1?begin(3):startSolo(who[0])},'gold',true):''))
 },
 rules(){
  const o=setup(),who=party(),list=chosenWorlds(),timer=o.timer||0
  const left=islandsLeft(who,list).reduce((n,[,k])=>n+k,0),enough=Math.floor(left/S.size)
  return panel(t('Set up the quiz','Налаштування гри'),
   btn(icon('👥')+who.map(p=>'<span class="who">'+faceIcon(p)+escapeText(nameOf(p))+'</span>').join(''),()=>go('players'),'crew')+
   '<div class="row">'+btn(icon('🎯')+t('Categories: ','Категорії: ')+(list.length===10?t('all','усі'):list.length),()=>go('categories'))+btn(icon('⭐')+t('Difficulty','Складність'),()=>go('difficulty'))+'</div>'+
   '<div class="row">'+btn(icon('⏱')+(timer?t('Timer: '+timer+' s','Таймер: '+timer+' с'):t('Timer: off','Без таймера')),()=>{o.timer=cycle([0,45,30,20],timer);render(3)},timer?'chosen':'')+
   btn(icon('💡')+t('Hints','Підказки')+(o.hints===false?' ×':' ✓'),()=>{o.hints=o.hints===false;render(4)},o.hints===false?'':'chosen')+
   btn(icon('⚖')+t('Keep it close','Рівна гра')+(o.close===false?' ×':' ✓'),()=>{o.close=o.close===false;render(5)},o.close===false?'':'chosen')+'</div>'+
   '<small class="'+(enough?'':'warn')+'">'+(enough?t('Fresh questions for '+enough+' more '+lengthName(S.size)+(enough===1?' game like this.':' games like this.'),'Нових запитань вистачить ще на стільки ігор «'+lengthName(S.size)+'»: '+enough+'.'):t('Too few fresh questions. Choose more categories, or a shorter game on Home.','Замало нових запитань. Додайте категорії або оберіть коротшу гру на головному екрані.'))+'</small>'+
   '<div class="row">'+btn(t('Home','Додому'),back,'minor')+btn(t('Start quiz','Почати гру')+' ➜',startQuiz,'gold',true)+'</div>')
 },
 players(){
  const all=family(),who=party().map(p=>p.id)
  return panel(t('Who is playing?','Хто грає?'),'<small>'+t('Two to six players. The number shows whose turn comes when.','Від двох до шести гравців. Число показує чергу.')+'</small><div class="cards">'+
   all.map((p,i)=>{const at=who.indexOf(p.id);return btn((at<0?'':'<i class="step">'+(at+1)+'</i>')+faceIcon(p)+'<span>'+escapeText(nameOf(p))+'<small>'+(p.kid?t('Child','Дитина'):t('Adult','Дорослий'))+'</small></span>',()=>{
    if(at>=0&&who.length<3||at<0&&who.length>5)return
    setup().who=at<0?[...who,p.id]:who.filter(x=>x!==p.id);render(i)},at<0?'':'chosen')}).join('')+'</div><div class="row">'+
   btn(icon('✏️')+t('Names and icons','Імена й іконки'),()=>go('people'),'minor')+btn(t('Done','Готово'),back,'gold',true)+'</div>')
 },
 people(){
  const all=family()
  return panel(t('Names and icons','Імена й іконки'),'<div class="cards">'+all.map(p=>btn(faceIcon(p)+'<span>'+escapeText(nameOf(p))+'</span>',()=>{editing=p.id;go('person')})).join('')+
   (all.length<12?btn(icon('➕')+t('New player','Новий гравець'),()=>{
    editing=newId()
    edit(editing,{icon:freeFace(everyone()),kid:false,name:['Guest','Гість']});const who=party().map(p=>p.id);if(who.length<6)setup().who=[...who,editing];go('person')}):'')+'</div>'+btn(t('Done','Готово'),back,'gold',true))
 },
 person(){
  // At least one player always stays; the welcome checks that at Start instead.
  const p=person(editing),spare=S.welcome||family().length>1
  return panel(faceIcon(p)+' '+escapeText(nameOf(p)),
   btn(icon('✏️')+t('Choose a name','Обрати ім’я'),()=>go('presets'))+btn(icon('🎭')+t('Choose an icon','Обрати іконку'),()=>{facesFrom='person';go('faces')},'to-faces')+
   '<div class="row">'+btn(t('Child','Дитина'),()=>{edit(p.id,{kid:true});render(2)},p.kid?'chosen':'')+btn(t('Adult','Дорослий'),()=>{edit(p.id,{kid:false});render(3)},p.kid?'':'chosen')+'</div>'+
   (spare?btn(icon('🗑')+t('Remove player','Прибрати гравця'),()=>{edit(p.id,{gone:1});if(setup().who)S.setup.who=S.setup.who.filter(x=>x!==p.id);go(parentOf('person'))},'minor'):'')+
   btn(t('Done','Готово'),back,'gold',true))
 },
 presets(){
  const now=person(editing).name
  return panel(t('Choose a name','Обрати ім’я'),'<div class="cards">'+presets.map(x=>btn(x[S.l],()=>{edit(editing,{name:x});go('person')},now[0]===x[0]&&typeof now!=='string'?'chosen':'')).join('')+'</div><div class="row">'+
   btn(icon('✏️')+t('Type a name','Написати ім’я'),()=>{typed=typeof now==='string'?now:'';alphabet=S.l;go('letters')})+btn(t('Back','Назад'),back,'gold',true)+'</div>')
 },
 letters(){
  const letters=[...(alphabet?'АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ’-':'ABCDEFGHIJKLMNOPQRSTUVWXYZ’-')]
  // Names look right without a shift key: the first letter, and one after a space or hyphen, is a capital.
  const add=(x,i)=>{if(typed.length<10)typed+=!typed||/[ -]$/.test(typed)?x:x.toLowerCase();render(i)}
  return panel('<span class="typed">'+(escapeText(typed)||'…')+'</span>','<div class="keys">'+letters.map((x,i)=>btn(x,()=>add(x,i))).join('')+'</div><div class="row">'+
   btn(alphabet?'ABC':'АБВ',()=>{alphabet=1-alphabet;render()},'minor')+btn(t('Space','Пробіл'),()=>{if(typed&&!/ $/.test(typed)&&typed.length<10)typed+=' ';render(letters.length+1)},'minor')+
   btn('⌫',()=>{typed=typed.slice(0,-1);render(letters.length+2)},'minor')+btn(t('Save','Зберегти'),()=>{const name=typed.trim();if(name){edit(editing,{name});go('person')}},'gold')+'</div>')
 },
 rewards(){
  const p=soloPlayer(),{points,stamps}=prizesOf(p.id),full=cardFull(p.id),next=trail.find(x=>x[1]>points),stars=starsOf(p.id).reduce((a,b)=>a+b,0)
  return panel(icon('🎁')+' '+t('Rewards','Нагороди'),chooser()+
   '<div class="box"><b>'+icon('🏝️')+t('Island trail','Острівна стежка')+' · '+pointsText(points)+'</b><div class="trail">'+trail.map(x=>'<span class="'+(x[1]<=points?'on':x===next?'next':'')+'">'+icon(x[2][1])+'<small>'+(x[1]<=points?'✓':thousands(x[1]))+'</small></span>').join('')+'</div>'+trailBar(points)+'<small>'+trailNext(points)+'</small></div>'+
   '<div class="row">'+door(icon('📅')+'<span>'+t('Stamp card','Картка наклейок')+'<small>'+(full?t('Full! Choose a reward','Заповнено! Оберіть нагороду'):offers(p.id).length?stamps+' / '+cardSize:t('All collected','Усе зібрано'))+'</small></span>','stamps',full?'gold':'',full)+
   door(icon('🌟')+'<span>'+t('Category stars','Зірки категорій')+'<small>'+stars+' / 30</small></span>','stars','')+'</div>'+
   '<div class="row">'+btn(rewardsFrom==='home'?t('Home','Додому'):t('Back','Назад'),back,'minor')+door(faceIcon(p)+t('My look','Мій вигляд'),'look',full?'':'gold',!full)+'</div>','wide')
 },
 stamps(){
  const p=soloPlayer(),list=offers(p.id),full=cardFull(p.id),n=Math.min(prizesOf(p.id).stamps,cardSize)
  if(!list.length)return panel(icon('📅')+' '+t('Stamp card','Картка наклейок'),'<p>'+t('You have collected every reward from the stamp cards!','Ви зібрали всі нагороди з карток наклейок!')+'</p>'+btn(t('Back','Назад'),back,'gold',true))
  const row=Array.from({length:cardSize},(_,i)=>'<i class="'+(i<n?'on':'')+'">'+(i<n?icon('⭐'):i===cardSize-1?icon('🎁'):i+1)+'</i>').join('')
  return panel(icon('📅')+' '+(full?t('Card full! Choose one','Картку заповнено! Оберіть одне'):t('Stamp card','Картка наклейок')+' · '+n+' / '+cardSize),'<div class="card-stamps" aria-hidden="true">'+row+'</div><small>'+t('One stamp a day for playing solo. You can skip days.','Одна наклейка на день за одиночну гру. Дні можна пропускати.')+'</small><div class="cards two">'+
   list.map((r,i)=>{const html=icon(r[1])+'<span>'+r[2+S.l]+'<small>'+kindName(r[0])+'</small></span>';return full?btn(html,()=>{choosePrize(p.id,r[1]);tryOn(p.id,r)},'',!i):'<div class="offer">'+html+'</div>'}).join('')+'</div><small>'+
   (!full?t('Fill the card to choose one of these.','Заповніть картку й оберіть одну з цих нагород.'):list.length>1?t('The others come back on a later card.','Інші повернуться на наступних картках.'):'')+'</small>'+btn(full?t('Later','Пізніше'):t('Back','Назад'),back,full?'minor':'gold',!full),'pick')
 },
 stars(){
  const p=soloPlayer()
  return panel(icon('🌟')+' '+t('Category stars','Зірки категорій'),'<div class="star-grid">'+trail.map(([w])=>{const n=rightIn(p.id,w),k=starsFor(n);return '<span>'+icon(worlds[w][0])+'<b>'+categoryOf(w)+'</b>'+starRow(k)+'<small>'+(k>2?'✓':n+' / '+starSteps[k])+'</small></span>'}).join('')+'</div>'+
   '<small>'+t('Stars come at 5, 15 and 30 right answers.','Зірки дають за 5, 15 і 30 правильних відповідей.')+'</small><div class="cards two">'+starRewards.map((r,i)=>'<div class="offer">'+icon(r[1])+'<span>'+r[2+S.l]+'<small>'+t('All ten with ','Усі десять із ')+'★'.repeat(i+1)+(Math.min(...starsOf(p.id))>i?' ✓':'')+'</small></span></div>').join('')+'</div>'+btn(t('Back','Назад'),back,'gold',true),'wide')
 },
 look(){
  const p=soloPlayer(),won=wonBy(p.id);let at=0
  const line=kind=>{
   const list=won.filter(r=>r[0]===kind),from=at;if(!list.length)return ''
   at+=list.length+1
   return '<div class="line"><b>'+kindName(kind)+'</b><div>'+[null,...list].map((r,i)=>{const sign=r?r[1]:null,on=(p[kind]||null)===sign
    return btn(r?icon(sign)+'<span class="unseen">'+r[2+S.l]+'</span>':t('None','Без'),()=>{edit(p.id,{[kind]:sign});render(from+i)},on?'chosen':'',false,on)}).join('')+'</div></div>'}
  const lines=line('hat')+line('pal')
  return panel(t('My look','Мій вигляд')+' · '+escapeText(nameOf(p)),'<div class="mirror">'+faceIcon(p)+'</div>'+(lines||'<p>'+t('Outfits and companions that you win appear here.','Тут з’являться убрання й супутники, які ви здобудете.')+'</p>')+
   '<div class="row">'+btn(icon('🎭')+t('Choose an icon','Обрати іконку'),()=>{editing=p.id;facesFrom='look';go('faces')},'minor to-faces')+btn(t('Done','Готово'),back,'gold',true)+'</div>','wide')
 },
 faces(){
  const now=person(editing).icon,all=[...faces,...wonBy(editing).filter(r=>r[0]==='icon').map(r=>r[1])]
  return panel(t('Choose an icon','Обрати іконку'),'<div class="keys faces">'+all.map(f=>btn(icon(f),()=>{edit(editing,{icon:f});go(facesFrom)},f===now?'chosen':'',f===now)).join('')+'</div>'+btn(t('Back','Назад'),back,'minor'))
 },
 categories(){
  const list=chosenWorlds(),all=Object.keys(packs)
  return panel(t('Categories','Категорії'),'<div class="cards">'+all.map((w,i)=>btn(icon(worlds[w][0])+'<span>'+categoryOf(w)+'</span>',()=>{
   const next=list.length===10?[w]:list.includes(w)?list.filter(x=>x!==w):[...list,w]
   setup().worlds=next.length&&next.length<10?next:null;render(i)},list.includes(w)?'chosen':'')).join('')+'</div><div class="row">'+
   btn(t('All','Усі'),()=>{setup().worlds=null;render(10)},'minor')+btn(t('Done','Готово'),back,'gold',true)+'</div>')
 },
 difficulty(){
  const chosen=setup().level||{}
  return panel(t('Difficulty','Складність'),'<small>'+t('Auto follows how each child is doing, and mixes all levels for adults.','«Авто» підлаштовується під кожну дитину, а дорослим змішує всі рівні.')+'</small><div class="cards two">'+
   party().map((p,i)=>btn(faceIcon(p)+'<span>'+escapeText(nameOf(p))+'<small>'+levelName(chosen[p.id])+'</small></span>',()=>{setup().level={...chosen,[p.id]:((chosen[p.id]||0)+1)%4};render(i)},chosen[p.id]?'chosen':'')).join('')+'</div>'+btn(t('Done','Готово'),back,'gold',true))
 },
 results(){
  const together=family().length>1||!!S.stats,line=(face,name,note)=>icon(face)+'<span>'+name+'<small>'+note+'</small></span>'
  return panel(icon('🏆')+' '+t('Results','Успіхи'),(together?door(line('🥇',t('Family leaderboard','Сімейний рейтинг'),t('Points and wins in family quizzes','Бали й перемоги в сімейних іграх')),'leaders','',true):'')+btn(line('🎯',t('Solo leaderboard','Одиночний рейтинг'),t('Best solo quiz this month','Найкраща одиночна гра місяця')),()=>{boardFrom='results';go('soloboard')},'to-soloboard',!together)+btn(line('🎁',t('Rewards','Нагороди'),t('Islands, stamps and stars','Острови, наклейки й зірки')),()=>{rewardsFrom='results';go('rewards')},'to-rewards')+btn(line('🌱',t('Progress','Поступ'),t('What each player knows','Що знає кожен гравець')),()=>{viewing=0;go('progress')},'to-progress')+btn(t('Home','Додому'),back,'minor'))
 },
 solo(){
  const quiz=choosing==='quiz',now=Date.now(),pick=soloPlayer()
  return panel(icon(quiz?'🎯':'🌍')+' '+t('Who is playing?','Хто грає?'),'<div class="row people who">'+family().map(p=>{
   const r=soloRecord(p,now),a=S.solo[p.id].adv,place=r.score?soloBoard(p,family(),now).find(x=>x.id===p.id).place:0
   return btn(faceIcon(p)+'<span>'+escapeText(nameOf(p))+(quiz?place?'<small>'+t('Place ','Місце ')+place+'</small>':'':'<small>'+t('Chapter ','Розділ ')+(a?.story||1)+' · '+((a?.stage||0)+1)+' / 4</small>')+'</span>',()=>quiz?startSolo(p.id):openJourney(p.id),'',p.id===pick.id)}).join('')+'</div><div class="row part">'+
   btn(t('Back','Назад'),back,'minor')+(quiz?btn(icon('🎯')+t('Solo leaderboard','Одиночний рейтинг'),()=>{boardFrom='solo';go('soloboard')},'minor to-soloboard'):'')+'</div>')
 },
 soloboard(){
  const p=soloPlayer(),r=soloRecord(p,Date.now()),month=n=>new Date(Math.floor(n/12),n%12,1).toLocaleDateString(S.l?'uk-UA':'en-GB',{month:'long'})
  const medals=(r.medals||[]).map((n,i)=>n?icon(['🥇','🥈','🥉'][i])+'×'+n:'').filter(Boolean).join(' ')
  return panel(icon('🎯')+' '+t('Solo leaderboard','Одиночний рейтинг'),chooser()+'<small>'+(p.kid?t('Children','Діти'):t('Grown-ups','Дорослі'))+' · '+month(r.month)+' · '+t('best score counts','рахується найкращий результат')+'</small>'+soloTable(p)+
   (r.best?'<p>'+t('All-time best: ','Рекорд за весь час: ')+r.best+(r.last?' · '+month(r.last.month)+': '+t('place ','місце ')+r.last.place:'')+(medals?' · '+medals:'')+'</p>':'<p>'+t('Finish a solo quiz to climb the leaderboard.','Завершіть одиночну гру, щоб піднятися в рейтингу.')+'</p>')+btn(t('Back','Назад'),back,'gold',true))
 },
 settings(){
  const language=(l,name,i)=>btn(name+(S.l===l?' ✓':''),()=>{S.l=l;render(i)},S.l===l?'chosen':'',S.l===l,S.l===l)
  return panel(icon('⚙')+' '+t('Settings','Опції'),'<div class="row">'+language(1,'Українська',0)+language(0,'English',1)+'</div>'+door('♫ '+t('Sound','Звук'),'audio','')+door(t('How to play','Як грати'),'help','')+btn(t('Home','Додому'),back,'minor'))
 },
 leaders(){
  const rows=everyone().filter(p=>S.stats?.[p.id]?.games).map(p=>[p,S.stats[p.id]]).sort((a,b)=>b[1].points-a[1].points).slice(0,12)
  return panel(icon('🥇')+' '+t('Family leaderboard','Сімейний рейтинг'),rows.length?
   '<table'+(rows.length>7?' class="long"':'')+'><tr><th></th><th>'+t('Points','Бали')+'</th><th>'+t('Games','Ігри')+'</th><th>'+icon('🥇')+'</th><th>'+icon('🥈')+'</th><th>'+icon('🥉')+'</th><th>'+t('Average','У середн.')+'</th><th>'+t('Best','Рекорд')+'</th></tr>'+
   rows.map(([p,s])=>'<tr><td>'+faceIcon(p)+' '+escapeText(nameOf(p))+'</td>'+[s.points,s.games,s.first,s.second,s.third,Math.round(s.points/s.games),s.best].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table><div class="row">'+
   btn(t('Last games','Останні ігри'),()=>go('lastgames'))+btn(t('Reset','Скинути'),()=>go('clearstats'),'minor')+btn(t('Back','Назад'),back,'gold',true)+'</div>':
   '<p>'+t('Finish a quiz to see results here.','Завершіть вікторину, і тут з’являться результати.')+'</p>'+btn(t('Back','Назад'),back,'gold',true),'wide')
 },
 lastgames(){
  return panel(t('Last games','Останні ігри'),'<div class="games">'+(S.results||[]).map(r=>'<p><small>'+new Date(r.at).toLocaleDateString(S.l?'uk-UA':'en-GB',{day:'numeric',month:'short'})+' · '+[t('Quick','Швидка'),t('Classic','Класика'),t('Epic','Епічна')][[3,5,10].indexOf(r.size)]+'</small>'+
   r.players.slice().sort((a,b)=>a[2]-b[2]).map(([id,score,place])=>'<span>'+(place<4?icon(['🥇','🥈','🥉'][place-1]):'')+faceIcon(person(id))+score+'</span>').join('')+'</p>').join('')+'</div>'+btn(t('Back','Назад'),back,'gold',true),'wide')
 },
 clearstats(){
  return panel(t('Reset the leaderboard?','Скинути таблицю лідерів?'),'<p>'+t('All points and places will be deleted. Heroes and the Discovery Book stay.','Усі бали й місця буде видалено. Герої та Книга відкриттів залишаться.')+'</p><div class="row">'+
   btn(t('Keep','Залишити'),back,'gold',true)+btn(t('Reset','Скинути'),()=>{delete S.stats;delete S.results;go('leaders')})+'</div>')
 }
}

