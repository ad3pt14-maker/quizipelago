// Topics for the learning loop (docs/TOPICS.md). Every question belongs to one topic of its own world.
// topicNames gives each topic its English and Ukrainian name. Each addTopics call covers consecutive IDs of one world,
// starting at first, like pictures.js and levels.js. Append only.
// categoryNames says what the questions of a world are about; the quiz shows it. The adventure keeps the island names of
// `worlds` in game.js for its story. subject() adds the topic, which can give the answer away: only show it afterwards.
const categoryNames={
 animals:['Animals','Тварини'],ocean:['Ocean','Океан'],dinos:['Dinosaurs','Динозаври'],nature:['Nature and weather','Природа й погода'],earth:['Geography','Географія'],
 food:['Food','Їжа'],puzzle:['Puzzles and arts','Загадки й мистецтво'],space:['Space','Космос'],science:['Science','Наука'],body:['Human body','Тіло людини']
}
const categoryOf=world=>categoryNames[world][S.l]
const subject=q=>'<small class="subject">'+[categoryOf(q.world),topicNames[topics[q.id]]?.[S.l]].filter(Boolean).join(' · ')+'</small>'
const topicNames={
 'animals.farm':["Pets and farm animals","Свійські тварини"],
 'animals.wild':["Wild animals","Дикі тварини"],
 'animals.bodies':["Animal superpowers","Суперсили тварин"],
 'animals.birds':["Birds","Птахи"],
 'animals.bugs':["Bugs and spiders","Комахи й павуки"],
 'ocean.fish':["Fish and sharks","Риби й акули"],
 'ocean.whales':["Whales, seals and penguins","Кити, тюлені й пінгвіни"],
 'ocean.shells':["Shells and tentacles","Мушлі й щупальця"],
 'ocean.seas':["Oceans and seas","Океани й моря"],
 'ocean.secrets':["Secrets of the sea","Таємниці моря"],
 'dinos.meat':["Meat eaters","Хижаки"],
 'dinos.plants':["Plant eaters","Травоїдні"],
 'dinos.times':["Dinosaur times","Часи динозаврів"],
 'dinos.fossils':["Fossil hunters","Шукачі скам’янілостей"],
 'dinos.cousins':["Dinosaur or not?","Динозавр чи ні?"],
 'nature.rain':["Rain, snow and clouds","Дощ, сніг і хмари"],
 'nature.storms':["Wind and storms","Вітер і грози"],
 'nature.seasons':["Day, night and seasons","День, ніч і пори року"],
 'nature.growing':["How plants grow","Як ростуть рослини"],
 'nature.trees-flowers':["Trees and flowers","Дерева й квіти"],
 'nature.tasty':["Tasty plants","Смачні рослини"],
 'earth.countries':["Countries and cities","Країни й міста"],
 'earth.water':["Rivers, lakes and seas","Річки, озера й моря"],
 'earth.lands':["Mountains and deserts","Гори й пустелі"],
 'earth.planet':["Our planet","Наша планета"],
 'earth.travel':["Travel and world wonders","Подорожі й дива світу"],
 'food.fruit-veg':["Fruit and vegetables","Фрукти й овочі"],
 'food.dishes':["Dishes of the world","Страви світу"],
 'food.origins':["Where food comes from","Звідки береться їжа"],
 'food.flavours':["Tastes and spices","Смаки й прянощі"],
 'food.kitchen':["In the kitchen","На кухні"],
 'puzzle.numbers':["Numbers and shapes","Числа й фігури"],
 'puzzle.patterns':["Patterns and memory","Візерунки й пам’ять"],
 'puzzle.riddles':["Riddles and brain teasers","Загадки й головоломки"],
 'puzzle.music':["Music and dance","Музика й танці"],
 'puzzle.art':["Paintings and books","Картини й книжки"],
 'space.sun-moon':["Sun, Moon and Earth","Сонце, Місяць і Земля"],
 'space.planets':["Planets and comets","Планети й комети"],
 'space.stars':["Stars and galaxies","Зірки й галактики"],
 'space.travel':["Rockets and astronauts","Ракети й космонавти"],
 'science.light-sound':["Light and sound","Світло й звук"],
 'science.electricity':["Electricity and magnets","Електрика й магніти"],
 'science.hot-cold':["Hot and cold","Тепло й холод"],
 'science.materials':["What things are made of","З чого все зроблено"],
 'science.motion':["Motion and machines","Рух і механізми"],
 'body.senses':["Senses and brain","Чуття й мозок"],
 'body.bones':["Bones, muscles and skin","Кістки, м’язи й шкіра"],
 'body.heart':["Heart and breathing","Серце й дихання"],
 'body.tummy':["Teeth and tummy","Зубки й животик"],
 'body.health':["Staying healthy","Бережемо здоров’я"]
}
const topics={}
function addTopics(world,list,first){list.trim().split(/\s+/).forEach((v,i)=>{topics[world+'-'+(first+i)]=world+'.'+v})}
addTopics('animals',`farm bodies bodies farm bodies bugs bugs wild bodies bugs farm wild birds bodies bodies farm birds bugs farm bugs bodies birds bodies bodies bodies wild birds wild birds bodies wild bugs bugs birds bodies wild wild bugs bodies bodies bugs bodies wild birds bodies bodies bugs wild wild bugs bodies bodies bodies bugs wild farm birds wild wild bodies birds wild birds farm farm wild farm farm wild wild wild wild`,1)
addTopics('ocean',`shells shells whales whales shells fish whales shells fish seas shells whales whales seas shells whales secrets secrets shells secrets seas secrets fish shells seas shells fish shells whales seas whales seas fish secrets seas shells fish whales fish seas shells whales secrets shells whales secrets seas seas whales fish secrets shells seas seas secrets secrets shells secrets fish secrets fish secrets whales shells whales shells seas seas fish seas secrets secrets`,1)
addTopics('dinos',`times plants meat plants plants fossils meat times meat times fossils cousins cousins times times times plants meat fossils fossils times times plants plants cousins plants plants meat plants cousins plants times times fossils fossils meat meat fossils times times cousins plants meat times plants fossils cousins plants fossils times meat fossils fossils fossils plants plants times times plants fossils cousins plants cousins meat fossils plants meat fossils fossils cousins fossils cousins`,1)
addTopics('nature',`seasons rain rain rain storms tasty growing tasty storms seasons trees-flowers growing rain rain trees-flowers tasty trees-flowers rain storms seasons growing growing storms storms tasty rain seasons growing seasons growing rain tasty storms seasons storms tasty rain growing trees-flowers storms storms trees-flowers growing storms tasty rain rain trees-flowers storms growing seasons growing rain trees-flowers storms tasty storms tasty rain tasty seasons trees-flowers storms trees-flowers seasons growing trees-flowers rain seasons tasty trees-flowers growing`,1)
addTopics('earth',`water lands lands lands travel planet lands travel planet lands countries countries water countries lands planet travel planet lands travel countries countries countries countries countries countries countries countries countries countries water water water water water water water water water water travel travel travel travel travel travel travel travel travel travel planet lands lands water planet lands water lands water countries planet lands planet lands countries countries lands water planet lands countries lands`,1)
addTopics('food',`fruit-veg origins origins fruit-veg kitchen fruit-veg origins dishes flavours fruit-veg kitchen kitchen fruit-veg dishes fruit-veg kitchen dishes origins kitchen fruit-veg dishes dishes dishes dishes dishes dishes dishes dishes dishes dishes origins origins origins origins origins origins origins origins origins origins flavours flavours flavours flavours kitchen origins origins origins flavours fruit-veg kitchen kitchen kitchen origins flavours flavours flavours kitchen origins origins fruit-veg fruit-veg dishes dishes origins fruit-veg fruit-veg flavours dishes fruit-veg dishes fruit-veg`,1)
addTopics('puzzle',`numbers numbers patterns numbers numbers numbers riddles riddles riddles music music music music art art art music music art patterns art art art art art art art art music music music music music music music music art art art art art art riddles riddles riddles riddles riddles patterns numbers riddles numbers patterns patterns numbers riddles riddles riddles numbers riddles riddles patterns numbers patterns art patterns patterns numbers numbers patterns art numbers riddles`,1)
addTopics('space',`sun-moon sun-moon travel travel sun-moon travel stars planets sun-moon planets planets stars sun-moon travel sun-moon travel travel travel travel sun-moon planets planets stars sun-moon sun-moon planets planets travel stars planets sun-moon planets travel stars planets stars sun-moon planets travel planets stars sun-moon planets travel planets stars sun-moon sun-moon travel stars planets sun-moon sun-moon stars planets travel planets stars travel sun-moon planets sun-moon travel travel travel planets travel planets sun-moon travel planets stars`,1)
addTopics('science',`hot-cold electricity light-sound electricity materials motion motion light-sound light-sound motion materials hot-cold hot-cold materials light-sound materials motion electricity light-sound hot-cold electricity hot-cold materials hot-cold light-sound materials light-sound materials light-sound materials motion hot-cold light-sound electricity materials motion hot-cold materials motion materials light-sound electricity materials materials motion hot-cold light-sound light-sound motion hot-cold motion materials light-sound electricity materials hot-cold hot-cold electricity hot-cold motion light-sound electricity light-sound light-sound hot-cold light-sound materials motion motion electricity motion electricity`,1)
addTopics('body',`senses senses senses tummy senses heart senses heart bones bones tummy bones senses tummy bones bones heart senses bones health bones bones heart bones tummy bones heart bones senses tummy heart tummy health senses tummy bones heart heart senses tummy heart bones heart senses senses bones bones heart bones tummy tummy heart tummy bones senses heart senses tummy health bones senses health bones health heart senses health senses senses health health health`,1)
addTopics('animals',`wild wild birds bugs farm bodies wild bugs birds farm bugs birds`,73)
addTopics('ocean',`secrets fish whales seas fish whales secrets seas shells whales fish shells`,73)
addTopics('food',`flavours kitchen dishes origins fruit-veg origins fruit-veg kitchen kitchen dishes flavours flavours`,73)
addTopics('science',`materials motion electricity hot-cold motion hot-cold light-sound electricity electricity materials light-sound materials`,73)
addTopics('body',`health tummy heart heart tummy senses heart senses health bones tummy health`,73)
addTopics('dinos',`cousins fossils cousins fossils meat times cousins plants fossils fossils times cousins`,73)
addTopics('nature',`growing trees-flowers tasty trees-flowers tasty storms seasons rain rain tasty trees-flowers seasons`,73)
addTopics('earth',`water planet travel countries lands countries countries countries travel planet planet lands`,73)
addTopics('puzzle',`riddles patterns numbers music music riddles patterns patterns numbers numbers art art`,73)
addTopics('space',`stars planets stars travel stars travel sun-moon stars travel stars sun-moon travel`,73)
addTopics('animals',`farm wild bugs birds wild wild bugs bodies bodies wild wild birds`,85)
addTopics('ocean',`secrets whales whales secrets secrets whales shells shells shells secrets seas secrets`,85)
addTopics('dinos',`times times plants times plants cousins plants cousins plants times fossils fossils`,85)
addTopics('space',`travel travel planets travel travel planets travel stars travel stars sun-moon planets`,85)
addTopics('earth',`travel travel planet water countries countries travel travel countries countries countries planet`,85)
addTopics('body',`bones health health senses bones heart bones bones bones senses health tummy`,85)
addTopics('nature',`tasty growing growing tasty trees-flowers growing growing trees-flowers trees-flowers rain rain seasons`,85)
addTopics('food',`flavours fruit-veg dishes fruit-veg kitchen origins dishes origins fruit-veg flavours kitchen fruit-veg`,85)
addTopics('puzzle',`art art music riddles riddles music art music art music music patterns`,85)
addTopics('science',`light-sound electricity light-sound motion materials hot-cold materials motion materials materials light-sound materials`,85)
addTopics('animals',`wild farm wild wild birds wild wild farm wild birds wild farm`,97)
addTopics('ocean',`secrets shells shells secrets secrets fish whales seas secrets shells fish whales`,97)
addTopics('dinos',`meat times times cousins plants cousins fossils times times fossils times cousins`,97)
addTopics('space',`travel stars travel sun-moon sun-moon planets planets travel travel travel travel sun-moon`,97)
addTopics('earth',`travel planet travel travel countries water countries countries lands water water countries`,97)
addTopics('body',`health health bones health heart tummy bones health tummy senses senses heart`,97)
addTopics('nature',`seasons growing trees-flowers rain trees-flowers trees-flowers trees-flowers trees-flowers growing tasty seasons tasty`,97)
addTopics('food',`kitchen fruit-veg fruit-veg dishes flavours kitchen origins dishes kitchen flavours dishes fruit-veg`,97)
addTopics('puzzle',`numbers patterns music numbers riddles art patterns riddles music music numbers art`,97)
addTopics('science',`motion motion hot-cold light-sound materials electricity materials motion materials materials motion motion`,97)
addTopics('animals',`farm birds wild bugs wild birds farm bugs birds bodies birds wild`,109)
addTopics('ocean',`secrets seas whales secrets whales secrets seas whales fish whales shells whales`,109)
addTopics('dinos',`cousins meat cousins fossils plants times meat plants times fossils meat fossils`,109)
addTopics('space',`stars travel travel stars travel planets travel planets stars planets stars travel`,109)
addTopics('earth',`water travel lands planet lands lands countries countries lands countries travel countries`,109)
addTopics('body',`health senses bones bones bones heart bones bones tummy bones health health`,109)
addTopics('nature',`rain trees-flowers trees-flowers seasons growing storms trees-flowers trees-flowers tasty rain storms storms`,109)
addTopics('food',`fruit-veg dishes kitchen origins origins kitchen origins fruit-veg origins dishes kitchen kitchen`,109)
addTopics('puzzle',`art patterns riddles patterns art art music patterns art music music art`,109)
addTopics('science',`motion hot-cold electricity motion light-sound materials light-sound light-sound electricity electricity motion materials`,109)
