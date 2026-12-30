/* Question types, as specified in docs/FORMATS.md. Shared by the quiz (game.js), the adventure (adventure.js)
   and the build tools. Nothing here touches the page while loading, so Node can load it to build narration. */
const typeInfo={
 classic:['Quiz','Вікторина','❓'],tf:['True or false','Правда чи ні','❓'],odd:['Odd one out','Що зайве','🔍'],
 count:['Counting','Лічба','🔢'],seq:['What comes next','Що далі','➡️'],order:['Put in order','Упорядкуй','📶'],
 picture:['Find the picture','Знайди малюнок','🖼️'],clues:['Mystery clues','Загадка','🕵️'],memory:['Memory','Пам’ять','🧠'],
 map:['Map','Мапа','🗺️'],science:['Everyday science','Наука довкола','🔬'],sound:['Guess the sound','Вгадай звук','👂']}
// Interface narration shared by every question of a type, recorded as voice/<language><key>.ogg.
const uiSpeech={'ui-memory':['Look carefully and remember the pictures. Press Ready when you have remembered them.','Уважно подивися й запам’ятай малюнки. Коли запам’ятаєш, натисни «Готово».']}
const isPicture=s=>/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u.test(s)

const basic={
 question:(q,c,rev)=>'<h2 class="question">'+escapeText(q.text[S.l])+'</h2>',
 display:()=>'',
 body(q,i,rev){const opt=q.answers[i];return (opt[2]?icon(opt[2]):'')+'<b>'+escapeText(opt[S.l])+'</b>'},
 /** Choice buttons in display order. Hidden answers (adventure hints) show as ×; the first live choice is selected. */
 choices(q,c,{rev,order,hidden,pick}){
  let first=true
  return order.map(i=>{
   const html=this.body(q,i,rev)
   if(rev)return '<div class="answer '+(i===0?'right':i===c.pick?'wrong':'dim')+'">'+html+(i===0?' ✓':i===c.pick?' ×':'')+'</div>'
   if(hidden?.includes(i))return '<div class="answer dim">×</div>'
   const item=btn(html,()=>pick(i),'answer',first)
   first=false
   return item
  }).join('')
 },
 select:(q,c,i,commit)=>commit(i),
 part:(q,c,rev)=>rev?'f':'q',
 spoken(q,l){const a=q.answers.map(x=>x[l]);return {q:q.text[l]+' '+choiceOrder(q.id).map(i=>a[i]).join('. ')+'.',f:a[0]+'. '+q.fact[l]}},
 label:(q,l)=>q.answers[0][l],
 title(q,l){return this.label(q,l)},
 picture:()=>null,
 hint:true
}
const badge=q=>'<div class="kind">'+icon(typeInfo[q.type][2])+'<span>'+t(typeInfo[q.type][0],typeInfo[q.type][1])+'</span></div>'
const token=x=>isPicture(x)?icon(x):'<b>'+escapeText(x)+'</b>'
const groupsOf=show=>'<div class="show count">'+show.trim().split(/\s+/).map(g=>{const [e,n]=g.split('*');return '<span class="group">'+icon(e).repeat(Math.max(1,+n||1))+'</span>'}).join('')+'</div>'
const patternOf=(show,fill)=>'<div class="show pattern">'+show.trim().split(/\s+/).map(x=>x!=='?'?token(x):fill?'<span class="filled">'+token(fill)+'</span>':'<b class="ask">?</b>').join('')+'</div>'
const itemsOf=show=>'<div class="show memory">'+show.trim().split(/\s+/).map(icon).join('')+'</div>'
const cluesOf=(q,l)=>q.text[l].split(' / ')
const licenceName=x=>x==='Public domain'?t('public domain','суспільне надбання'):escapeText(x)
function soundCredit(name){
 const c=typeof soundCredits!=='undefined'&&soundCredits[name]
 return c?'<small class="credit">'+t('Recording: ','Запис: ')+escapeText(c[0])+' · '+licenceName(c[1])+'</small>':''
}

const formats={
 classic:basic,
 tf:{...basic,
  display:badge,
  spoken(q,l){return {q:q.text[l]+' '+['True or false?','Правда чи ні?'][l],f:q.answers[0][l]+'. '+q.fact[l]}},
  title:(q,l)=>q.text[l],
  picture:q=>q.show?icon(q.show):null,
  hint:false},
 odd:{...basic,display:badge},
 // `shown` types keep their payload on screen at the reveal, so the reveal does not repeat the picture.
 count:{...basic,shown:true,display:q=>badge(q)+groupsOf(q.show),picture:q=>icon(q.answers[0][2]||q.show.split('*')[0])},
 seq:{...basic,shown:true,display:(q,c,rev)=>badge(q)+patternOf(q.show,rev&&(q.answers[0][2]||q.answers[0][S.l])),picture:q=>q.answers[0][2]?icon(q.answers[0][2]):null},
 order:{...basic,
  display:(q,c,rev)=>badge(q)+(!rev&&c.seq?.length?btn(icon('🔄')+t('Start again','Почати знову'),()=>{c.seq=[];render()},'minor'):''),
  choices(q,c,{rev,order,pick}){
   if(rev)return q.answers.map((_,i)=>'<div class="answer right"><i class="step">'+(i+1)+'</i>'+this.body(q,i,true)+'</div>').join('')
   const seq=c.seq||[];let first=true
   return order.map(i=>{
    if(seq.includes(i))return '<div class="answer chosen"><i class="step">'+(seq.indexOf(i)+1)+'</i>'+this.body(q,i,false)+'</div>'
    const item=btn(this.body(q,i,false),()=>pick(i),'answer',first);first=false;return item
   }).join('')
  },
  /** Collects the chosen order; the card is answered once every item is placed. */
  select(q,c,i,commit){c.seq=(c.seq||[]).concat(i);if(c.seq.length<q.answers.length)return render();commit(c.seq.every((x,k)=>x===k)?0:1)},
  spoken(q,l){const a=q.answers.map(x=>x[l]);return {q:q.text[l]+' '+choiceOrder(q.id).map(i=>a[i]).join('. ')+'.',f:a.join(', ')+'. '+q.fact[l]}},
  label:(q,l)=>q.answers.map(x=>x[l]).join(' → '),
  picture:q=>q.answers.every(x=>x[2])?'<span class="multi">'+q.answers.map(x=>icon(x[2])).join('')+'</span>':null,
  hint:'first'},
 picture:{...basic,
  display:badge,
  body(q,i,rev){const opt=q.answers[i];return rev?basic.body(q,i,rev):icon(opt[2])},
  spoken(q,l){return {q:q.text[l],f:q.answers[0][l]+'. '+q.fact[l]}}},
 clues:{...basic,
  question(q,c,rev){const n=rev?3:c.clues||1;return '<h2 class="question clues">'+cluesOf(q,S.l).slice(0,n).map(x=>'<span>'+escapeText(x)+'</span>').join('')+'</h2>'},
  display:(q,c,rev)=>badge(q)+(!rev&&(c.clues||1)<3?btn(icon('🔎')+t('Next clue','Ще підказка'),()=>{c.clues=(c.clues||1)+1;render()},'minor'):''),
  part:(q,c,rev)=>rev?'f':(c.clues||1)>1?'c'+c.clues:'q',
  spoken(q,l){const a=q.answers.map(x=>x[l]),k=cluesOf(q,l);return {q:k[0]+' '+choiceOrder(q.id).map(i=>a[i]).join('. ')+'.',c2:k[1],c3:k[2],f:a[0]+'. '+q.fact[l]}}},
 memory:{...basic,
  question:(q,c,rev)=>!c.ready&&!rev?'<h2 class="question">'+escapeText(t('Remember the pictures!','Запам’ятай малюнки!'))+'</h2>':basic.question(q,c,rev),
  display:(q,c,rev)=>badge(q)+(!c.ready&&!rev?itemsOf(q.show)+btn(icon('✋')+t('Ready','Готово'),()=>{c.ready=1;render()},'gold',true):''),
  choices(q,c,o){return !c.ready&&!o.rev?'':basic.choices.call(this,q,c,o)},
  part:(q,c,rev)=>rev?'f':c.ready?'q':'ui-memory',
  picture:q=>itemsOf(q.show)},
 // At the reveal the map shrinks to make room for the fact, so long questions still fit the screen.
 map:{...basic,shown:true,display:(q,c,rev)=>badge(q)+'<div class="show geo'+(rev?' revealed':'')+'">'+mapSvg(q.show)+'</div>',picture:q=>'<span class="mapmini">'+mapSvg(q.show)+'</span>'},
 science:{...basic,display:q=>badge(q)+(q.show?'<div class="show">'+icon(q.show)+'</div>':'')},
 sound:{...basic,
  // The reveal credits the recording (web/soundcredits.js, from tools/sounds.py), as CC BY licences ask.
  display:(q,c,rev)=>badge(q)+(!rev?btn(icon('🔊')+t('Play the sound','Послухай звук'),()=>playClue(q,c),'minor'):soundCredit(q.show)),
  after:(q,c)=>playClue(q,c)}
}
function kind(q){return formats[q.type]||basic}
function spoken(q,l){return kind(q).spoken(q,l)}
/** Every narration clip the bank needs, as {clip key: text}; used by tools/content.cjs and the build checks. */
function allPrompts(){
 const data={}
 for(const q of Object.values(byId))for(const l of [0,1]){const s=spoken(q,l);for(const part in s)data[l+q.id+part]=s[part]}
 for(const key in uiSpeech)for(const l of [0,1])data[l+key]=uiSpeech[key][l]
 return data
}

let mapBase=null
/** Inline world map from web/maps.js with one continent or country highlighted. Spec: "continent:Africa" or "country:UA+zoom". */
function mapSvg(spec){
 const m=worldMap,[what,rest='']=spec.split(':'),[value,zoom]=rest.split('+')
 const hit=k=>what==='continent'?m.countries[k].c===value:k===value
 const keys=Object.keys(m.countries)
 let box=[0,0,m.w,m.h]
 if(zoom){
  const b=keys.filter(hit).map(k=>m.countries[k].b)
  if(b.length){const x0=Math.min(...b.map(v=>v[0])),y0=Math.min(...b.map(v=>v[1])),x1=Math.max(...b.map(v=>v[2])),y1=Math.max(...b.map(v=>v[3])),pad=Math.max(x1-x0,y1-y0)*.8+15;box=[x0-pad,y0-pad,x1-x0+2*pad,y1-y0+2*pad].map(Math.round)}
 }
 return '<svg class="worldmap" viewBox="'+box.join(' ')+'" role="img" aria-label="'+escapeText(value||'')+'"><rect class="sea" x="-100" y="-100" width="'+(m.w+200)+'" height="'+(m.h+200)+'"/>'+keys.map(k=>'<path class="land'+(hit(k)?' hit':'')+'" d="'+m.countries[k].d+'"/>').join('')+'</svg>'
}
