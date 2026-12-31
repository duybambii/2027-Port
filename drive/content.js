// Everything Jerry may want to edit lives here. Project facts come from jerrydn.com.
const SITE='https://jerrydn.com';
// The corner of the drive's screen. open: a short availability line, such as 'Open to summer roles'. It replaces the 'now' line once it is filled in.
const STATUS={zone:'America/Los_Angeles',now:'Working on this drive',open:null};
// Where you are, for the clock and weather on the cloud sticker. The weather comes from open-meteo.com, which is free and needs no key.
const PLACE={name:'the Bay Area',lat:37.77,lon:-122.42};
// The black card that previews a page when you hover over its name on the drive. Set to false for the color change alone.
const HOVER_CARDS=true;
// The wall of pictures that drifts across the screen when the drive is left alone. Names of .jpg files in media/, any shape, 20 fills it without repeats.
const WALL=['jerry','type','coffee','thread','friend','sky','glass','team','stole','icon','grad','airspace','folder','glowguard','dial','playback','team2','insights','profile','needs'];
const PROJECTS=[
 // Jerry has approved naming the clinic and showing its screens here.
 {id:'clchc',short:'CLCHC',name:'Celebrating Life Community Health Center',title:'Streamlining healthcare quota management',meta:'Quota tracker, launched in four clinics, 2026',src:'quota',video:1,more:[{src:'needs',alt:'Map of what the clinics needed',ar:1.32}],
  stats:[['65%','faster to update a quota'],['63%','faster to set daily quotas (projected)'],['10+','hours of staff time saved a week (projected)'],['4','clinics using it']],
  text:['Provider capacity was tracked in three disconnected places, so daily counts were wrong and providers became overbooked.','I turned the fragmented call center into one live, trusted system. One rule guided every decision: the more damage a mistake can do, the more deliberate the action.'],url:SITE+'/case-studies/clchc',cta:'Read the full case study'},
 {id:'airspace',short:'Raytheon',name:'Raytheon airspace replay',title:'Rebuilding a better sky in a 3D VR environment',meta:'Raytheon, defense, deployed 2026',src:'airspace',more:[{src:'sky',video:1,alt:'Aircraft details shown inside the airspace',ar:1.78},{src:'playback',video:1,alt:'Playback and plane search panels in VR',ar:1.78},{src:'insights',alt:'Three research insights',ar:1.84},{src:'loop',alt:'The investigation loop: find, follow, replay, inspect',ar:1.84}],
  stats:[['10+','investigators and analysts interviewed'],['2','platforms: desktop and Meta Quest 3'],['7','people: 3 designers, 4 engineers']],
  text:['Investigators were using flat radar screens and picturing a 3D emergency in their heads. This lets them see, replay and explore an incident in the airspace itself.','We demoed it live to Raytheon engineers and presented it at the Texas A&M Capstone Design Conference.'],url:SITE+'/case-studies/raytheon',cta:'Read the full case study'},
 {id:'cch',short:"Colette's Home",name:"Colette's Children's Home platform",title:'Protecting user privacy and data tracking',meta:"Colette's Children's Home, enterprise, deployed 2025",src:'cch',video:1,more:[{src:'forms',video:1,alt:'Forms and form history',ar:1.4},{src:'profile',video:1,alt:'Client profile',ar:1.4},{src:'intake',alt:'Sectioned intake, review and confirmation',ar:1.88},{src:'system',alt:'Design system',ar:1.5}],
  stats:[['+30%','task success in usability testing'],['−45%','time on task in usability testing'],['10','interviews']],
  text:['A nonprofit shelter for women and children ran entirely on paper, and every grant report was rebuilt by hand in Excel.','I designed its first digital platform for admins, case managers and clients: one source of truth, with permissions that keep sensitive data in the right hands.'],url:SITE+'/case-studies/cch',cta:'Read the full case study'},
 {id:'thread',name:'Thread',title:'Journaling that meets you where you are',meta:'Concept, first place at a designathon',src:'thread',video:1,stats:[['1st','place, designathon']],
  text:['A journaling concept that ties what is bothering you into a knot, then helps you revisit it once it has resolved.'],url:'https://devpost.com/software/thread-4uvoqk',cta:'See Thread on Devpost'},
 {id:'dial',name:'Dial',title:'Rethinking how we browse digital media',meta:'Concept for FigBuild, mobile-first',src:'dial',video:1,stats:[],
  text:['A mobile-first concept for moving through your photos with a dial.'],url:'https://devpost.com/software/dial-rpkutc',cta:'See Dial on Devpost'},
 {id:'glowguard',name:'GlowGuard',title:"Your smile's best friend",meta:'Product incubator, first place',src:'glowguard',stats:[['1st','place, product incubator'],['$15k','in investment secured']],
  text:['A product incubator project that took first place and secured $15k in investment.'],url:SITE+'/work',cta:'See it on jerrydn.com'}
];
// Every folder is a list of files. Projects, experiments, about and contact all open the same way.
// screen: the section's colour. Its name takes it on hover, and it fills the drive's screen when the section opens. White text sits on it, so keep it fairly deep.
const FOLDERS=[
 {id:'work',screen:'#12824a',name:'Work',note:'Product design case studies, from healthcare to VR.',files:PROJECTS},
 {id:'experiments',screen:'#2b5fe3',name:'Experiments',note:'Interactive prototypes and creative coding.',files:[
  {name:'Airspace in VR',title:'Airspace in VR',src:'airspace',text:['Flight trails you can stand inside, built with Unity and the Meta XR SDK.']},
  {name:'Photo folder',title:'Photo folder',src:'folder',video:1,text:['A folder that opens on hover and fans out its photos.']},
  {name:'Glass widgets',title:'Glass widgets',src:'glass',text:['Translucent system widgets over a ribbed-glass wallpaper.']}]},
 {id:'motion',screen:'#d4481f',name:'Motion',note:'Visual and motion experiments.',files:[
  {name:'Art, in letters',title:'Art, in letters',src:'type',video:1,text:['Three letters, three colour fields, one word.']},
  {name:'Icon in progress',title:'Icon in progress',src:'icon',video:1,text:['An app icon drawing itself, guides and all.']}]},
 {id:'journal',screen:'#a8690a',name:'Journal',note:'Writing and personal observations. No entries yet.',files:[]},
 {id:'about',screen:'#cf3a78',name:'About',note:'Who I am, where I studied and what I believe.',files:[
  {name:'Biography',title:'Endlessly curious',src:'jerry',text:["I'm a product designer with an endless curiosity for people, technology, and all the little things that make life interesting.","I've always loved exploring new ideas, learning how things work, and seeing just how far creativity can take us."]},
  {name:'Education',title:'HCI and Psychology, UC Irvine',src:'stole',text:['Psychology taught me about people and Informatics taught me about systems. Somewhere along the way, I realized design was the bridge between the two.']},
  {name:'Philosophy',title:'The best technology feels effortlessly human',text:['With a background in psychology, design, and engineering, I love making sense of complicated problems and turning them into thoughtful, intuitive experiences.',"I'm especially drawn to the messy, early stages of building something new, where curiosity, experimentation, and a little imagination can go a long way."]},
  {name:'Résumé',title:'Résumé',todo:'The résumé file has not been added yet.'}]},
 {id:'contact',screen:'#6d45d9',name:'Contact',note:'Plug in and say hello.',files:[
  {id:'hello',name:'Say hello',title:'Get in touch',text:['LinkedIn is the best place to reach me for now.'],url:'https://www.linkedin.com/in/duyjerry',cta:'Message me on LinkedIn'},
  {name:'Availability',title:'Availability',todo:'Availability has not been set yet.'},
  {name:'jerrydn.com',title:'jerrydn.com',text:['My main portfolio site, with the full case studies.'],url:SITE,cta:'Visit the site'}]}
];
// Stickers are only for fun facts. side b is the back of the drive. In say, *stars* mark the bright words.
// say shows on hover. under is the surprise you find by peeling the sticker off. peel is the corner it lifts from.
// feel is what it is made of: 'paper', 'stitch' (an embroidered patch), 'cracked' (old vinyl) or 'gloss'. worn goes from 0 to 1.
const STICKERS=[
 {id:'me',feel:'paper',worn:1,side:'f',x:.38,y:-2.1,w:1.12,h:1.03,r:-.07,peel:[1,-1],say:'Hi, *that\'s me*.',under:'Little secret: I have *four dogs*.'},
 {id:'ball',img:'st-ball',feel:'gloss',side:'f',x:-.86,y:-2.56,w:.68,h:.68,r:.16,peel:[-1,-1],say:'Always playing *two at once*.',under:'I studied *psychology and informatics*. Design turned out to be the bridge.'},
 {id:'pomegranate',img:'st-pomegranate',feel:'paper',worn:.35,side:'f',x:1.42,y:-2.36,w:.86,h:.91,r:.1,peel:[1,1],say:'If I were a fruit, I\'d be *a pomegranate*.',under:'One fruit, hundreds of seeds. I\'m *everything that has touched my life*.'},
 // the cloud shows the time and weather for PLACE instead of a line of text
 {id:'cloud',img:'st-cloud',side:'f',x:1.51,y:-1.4,w:1.06,h:.727,r:-.06,peel:[1,-1],say:'Bay Area time and weather',under:'The fog here has a name. *It\'s Karl*.'},
 {id:'owner',side:'b',x:-.05,y:1.72,w:3.1,h:1.45,r:.06,peel:[1,1],photo:'jerry',say:'This drive belongs to *Jerry Nguyen*.',under:'I always forget to charge my devices, *and then they die*.'},
 {id:'ciao',img:'st-ciao',side:'b',x:-.62,y:-.2,w:2.3,h:1.64,r:-.1,peel:[1,-1],say:'Ciao means hello *and* goodbye. Handy on a drive.',under:'I\'m always hunting for *good food*. Say ciao and bring a recommendation.',photo2:'coffee'},
 {id:'lab',side:'b',x:1.36,y:-.5,w:1.05,h:1.2,r:.14,peel:[1,1],say:'I lose sleep to *silly little side quests*.',under:'This whole drive is *one of them*.'},
 {id:'camera',feel:'gloss',side:'b',x:.72,y:-1.86,w:1.3,h:1.04,r:.09,peel:[-1,1],say:'Outside of design, I\'m *taking film photos*.',under:'No undo, no delete. *Good practice* for a designer.'},
 {id:'monkey',img:'st-monkey',feel:'cracked',worn:1,side:'b',x:-1.08,y:-1.82,w:1.3,h:1.163,r:.08,peel:[1,1],say:'Born in the *Year of the Monkey*.',under:'*Tuổi Thân*, the Monkey, in the Vietnamese zodiac.'},
 {id:'chicken',img:'st-chicken',feel:'stitch',worn:.15,side:'b',x:1.38,y:.62,w:.94,h:.993,r:-.09,peel:[1,-1],say:'*Stardew Valley* is one of my favorite games.',under:'Other games *I love*',list:['God of War','Elden Ring','League of Legends','Overwatch']}
];
