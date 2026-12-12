'use strict';
/* Salt & Starlight — The Tide Atlas
   An original roguelike deckbuilder. Map a drowned observatory, chart by chart. */
const $=s=>document.querySelector(s);
const params=new URLSearchParams(location.search);
let seed=(parseInt(params.get('seed'),10)||Math.floor(Math.random()*899999+100000))>>>0;
let rngState=seed;
function rnd(){rngState|=0;rngState=rngState+0x6D2B79F5|0;let t=Math.imul(rngState^rngState>>>15,1|rngState);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const pick=a=>a[Math.floor(rnd()*a.length)];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------------- Cards (30 distinct) ----------------
   fx keys: dmg,hits,block,draw,energy,soaked,dimmed,rot,current,grace,heal,all,exhaust,power */
const CARDS={
 saltcut:{n:'Salt Cut',c:1,t:'Attack',r:'starter',i:'🗡️',h:195,fx:{dmg:6},x:'Deal <b>6</b> damage.'},
 brineguard:{n:'Brine Guard',c:1,t:'Skill',r:'starter',i:'🛡️',h:210,fx:{block:5},x:'Gain <b>5 Block</b>.'},
 lanternjab:{n:'Lantern Jab',c:0,t:'Attack',r:'starter',i:'🏮',h:40,fx:{dmg:4},x:'Deal <b>4</b> damage.'},
 shellsplit:{n:'Shell Splitter',c:1,t:'Attack',r:'common',i:'🐚',h:25,fx:{dmg:8},x:'Deal <b>8</b> damage.'},
 tidehook:{n:'Tide Hook',c:1,t:'Attack',r:'common',i:'🪝',h:185,fx:{dmg:5,soaked:2},x:'Deal <b>5</b>. Apply <b>2 Soaked</b>.'},
 mistveil:{n:'Mist Veil',c:1,t:'Skill',r:'common',i:'🌫️',h:220,fx:{block:7},x:'Gain <b>7 Block</b>.'},
 undertow:{n:'Undertow',c:2,t:'Attack',r:'common',i:'🌊',h:200,fx:{dmg:13},x:'Deal <b>13</b> damage.'},
 gullfeather:{n:'Gull Feather',c:0,t:'Skill',r:'common',i:'🪶',h:55,fx:{draw:1,block:2},x:'Draw <b>1</b>. Gain <b>2 Block</b>.'},
 barnacle:{n:'Barnacle Bloom',c:1,t:'Skill',r:'common',i:'🦪',h:140,fx:{rot:4},x:'Apply <b>4 Rot</b>.'},
 kelpbind:{n:'Kelp Bind',c:1,t:'Skill',r:'common',i:'🌿',h:150,fx:{dimmed:2,block:4},x:'Apply <b>2 Dimmed</b>. Gain <b>4 Block</b>.'},
 lanternflare:{n:'Lantern Flare',c:1,t:'Attack',r:'common',i:'✨',h:45,fx:{dmg:4,all:1},x:'Deal <b>4</b> to <b>ALL</b> enemies.'},
 secondwind:{n:'Second Wind',c:1,t:'Skill',r:'common',i:'🍃',h:170,fx:{block:4,draw:1},x:'Gain <b>4 Block</b>. Draw <b>1</b>.'},
 riptide:{n:'Riptide',c:2,t:'Attack',r:'common',i:'🌀',h:205,fx:{dmg:7,hits:2},x:'Deal <b>7</b> damage <b>twice</b>.'},
 pearlguard:{n:'Pearl Guard',c:2,t:'Skill',r:'common',i:'🦪',h:300,fx:{block:12},x:'Gain <b>12 Block</b>.'},
 saltpsalm:{n:'Salt Psalm',c:1,t:'Skill',r:'common',i:'📜',h:48,fx:{heal:4,exhaust:1},x:'Heal <b>4</b>. <b>Exhaust</b>.'},
 mooncurrent:{n:'Moon Current',c:1,t:'Power',r:'uncommon',i:'🌙',h:255,fx:{current:1,power:1},x:'Gain <b>1 Current</b> (attacks +1).'},
 whirlpool:{n:'Whirlpool',c:2,t:'Attack',r:'uncommon',i:'🌀',h:215,fx:{dmg:9,soaked:1,all:1},x:'Deal <b>9</b> to ALL. Apply <b>1 Soaked</b> to ALL.'},
 glasswave:{n:'Glass Wave',c:1,t:'Attack',r:'uncommon',i:'🔷',h:190,fx:{dmg:11,exhaust:1},x:'Deal <b>11</b>. <b>Exhaust</b>.'},
 deepbreath:{n:'Deep Breath',c:0,t:'Skill',r:'uncommon',i:'🫧',h:180,fx:{energy:1,draw:1,exhaust:1},x:'Gain <b>1 Energy</b>. Draw <b>1</b>. Exhaust.'},
 anchorfall:{n:'Anchorfall',c:3,t:'Attack',r:'uncommon',i:'⚓',h:230,fx:{dmg:24},x:'Deal <b>24</b> damage.'},
 sirenverse:{n:'Siren Verse',c:1,t:'Skill',r:'uncommon',i:'🎵',h:285,fx:{dimmed:3,all:1},x:'Apply <b>3 Dimmed</b> to <b>ALL</b> enemies.'},
 coralarmor:{n:'Coral Armour',c:1,t:'Power',r:'uncommon',i:'🪸',h:15,fx:{power:1,armor:3},x:'At turn start, gain <b>3 Block</b>.'},
 eelspark:{n:'Eel Spark',c:1,t:'Attack',r:'uncommon',i:'⚡',h:52,fx:{dmg:4,hits:3},x:'Deal <b>4</b> damage <b>3 times</b>.'},
 fogbank:{n:'Fog Bank',c:2,t:'Skill',r:'uncommon',i:'☁️',h:225,fx:{block:14,dimmed:1,all:1},x:'Gain <b>14 Block</b>. Apply 1 Dimmed to ALL.'},
 tidecaller:{n:'Tidecaller',c:1,t:'Skill',r:'uncommon',i:'🔔',h:175,fx:{draw:2},x:'Draw <b>2</b> cards.'},
 rotbloom:{n:'Rotbloom',c:2,t:'Skill',r:'uncommon',i:'🍄',h:120,fx:{rot:5,all:1},x:'Apply <b>5 Rot</b> to <b>ALL</b> enemies.'},
 starcompass:{n:'Star Compass',c:2,t:'Power',r:'rare',i:'🧭',h:45,fx:{power:1,energyTurn:1},x:'Gain <b>1 Energy</b> every turn.'},
 leviathansong:{n:'Leviathan Song',c:3,t:'Attack',r:'rare',i:'🐋',h:240,fx:{dmg:19,all:1},x:'Deal <b>19</b> to <b>ALL</b> enemies.'},
 heartoftide:{n:'Heart of the Tide',c:2,t:'Power',r:'rare',i:'💙',h:205,fx:{power:1,current:2,grace:2},x:'Gain <b>2 Current</b> and <b>2 Grace</b>.'},
 moonfall:{n:'Moonfall',c:3,t:'Attack',r:'rare',i:'🌕',h:260,fx:{dmg:32,soaked:2},x:'Deal <b>32</b>. Apply <b>2 Soaked</b>.'},
 eternallantern:{n:'Eternal Lantern',c:2,t:'Power',r:'rare',i:'🕯️',h:38,fx:{power:1,drawTurn:1},x:'Draw <b>1 extra</b> card every turn.'},
};
function cardFx(inst){const d=CARDS[inst.id],fx={...d.fx};if(inst.up){if(fx.dmg)fx.dmg+=Math.ceil(fx.dmg*.4);if(fx.block)fx.block+=3;if(fx.rot)fx.rot+=2;if(fx.heal)fx.heal+=3}return fx}
function cardText(inst){const d=CARDS[inst.id];if(!inst.up)return d.x;const f=cardFx(inst);
 let x=d.x;if(f.dmg)x=x.replace(/<b>\d+<\/b>/,`<b>${f.dmg}</b>`);if(f.block)x=x.replace(/<b>\d+ Block<\/b>/,`<b>${f.block} Block</b>`);
 if(f.rot&&!f.dmg)x=x.replace(/<b>\d+ Rot<\/b>/,`<b>${f.rot} Rot</b>`);if(f.heal)x=x.replace(/<b>\d+<\/b>/,`<b>${f.heal}</b>`);return x}
const needsTarget=inst=>{const f=cardFx(inst);return !f.all&&(f.dmg||f.soaked||f.dimmed||f.rot)};

/* ---------------- Enemies (10) ---------------- */
const ENEMIES={
 crab:{n:'Brineback Crab',hp:[30,38],art:'crab',moves:[{k:'atk',v:7},{k:'def',v:8},{k:'atk',v:10}]},
 jelly:{n:'Lantern Jelly',hp:[24,30],art:'jelly',moves:[{k:'atk',v:5,hits:2},{k:'debuff',v:2},{k:'atk',v:9}]},
 gull:{n:'Thieving Gull',hp:[22,28],art:'gull',moves:[{k:'atk',v:6},{k:'atk',v:6},{k:'buff',v:2}]},
 hermit:{n:'Hermit Oracle',hp:[34,42],art:'hermit',moves:[{k:'rot',v:3},{k:'def',v:10},{k:'atk',v:11}]},
 eel:{n:'Glass Eel',hp:[28,36],art:'eel',moves:[{k:'atk',v:4,hits:3},{k:'atk',v:12},{k:'debuff',v:2}]},
 statue:{n:'Drowned Statue',hp:[46,56],art:'statue',moves:[{k:'def',v:12},{k:'atk',v:14},{k:'buff',v:3}]},
 witch:{n:'Kelp Witch',hp:[36,44],art:'witch',moves:[{k:'rot',v:4},{k:'atk',v:9},{k:'debuff',v:3}]},
 golem:{n:'Pearl Golem',hp:[52,62],art:'golem',moves:[{k:'atk',v:13},{k:'def',v:14},{k:'atk',v:8,hits:2}]},
 ghost:{n:"Captain's Ghost",hp:[72,82],art:'ghost',elite:1,moves:[{k:'atk',v:11,hits:2},{k:'debuff',v:3},{k:'atk',v:18},{k:'buff',v:3}]},
 leviathan:{n:'The Chartless Leviathan',hp:[150,150],art:'leviathan',boss:1,moves:[{k:'atk',v:16},{k:'atk',v:7,hits:3},{k:'rot',v:4},{k:'buff',v:3},{k:'atk',v:22}]},
};
const RELICS={
 compass:{n:'Brass Compass',i:'🧭',x:'+12 gold after every combat.'},
 saltpearl:{n:'Salt Pearl',i:'🦪',x:'Heal 4 HP after every combat.'},
 stormbottle:{n:'Storm Bottle',i:'🍾',x:'+1 Energy on your first turn.'},
 ironkelp:{n:'Iron Kelp',i:'🌿',x:'Start each combat with 8 Block.'},
 moondial:{n:'Moon Dial',i:'🌙',x:'Draw 2 extra cards on turn 1.'},
 coralheart:{n:'Coral Heart',i:'🪸',x:'+12 Max HP, heal 12.'},
 gullcharm:{n:'Gull Charm',i:'🪶',x:'Start each combat with 1 Current.'},
 drownedbell:{n:'Drowned Bell',i:'🔔',x:'Attackers take 3 damage back.'},
};

/* ---------------- SVG art (drawn in code, no images) ---------------- */
function art(kind,s=190){const u=kind+Math.floor(Math.random()*1e6);
 const g=(a,b)=>`<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
 const A={
 hero:`${g('#2ee6c8','#0a5d7d')}<path d="M100 18 L138 150 L62 150 Z" fill="url(#${u})"/><path d="M74 44 Q70 96 84 104 L92 66Z M126 44 Q130 96 116 104 L108 66Z" fill="#4a2c1a"/><circle cx="100" cy="52" r="24" fill="#f2c9a0"/><path d="M76 48 Q100 24 124 48 Q112 34 100 36 Q88 34 76 48Z" fill="#4a2c1a"/><path d="M62 46 Q100 8 138 46 L146 34 Q100 -2 54 34Z" fill="#123c5c"/><circle cx="92" cy="52" r="3.4" fill="#20303c"/><circle cx="108" cy="52" r="3.4" fill="#20303c"/><path d="M92 66 Q100 71 108 66" stroke="#a85f3c" fill="none" stroke-width="2.5"/><path d="M128 84 L158 112" stroke="#f2c9a0" stroke-width="10" stroke-linecap="round"/><rect x="146" y="104" width="30" height="38" rx="6" fill="#3a2703" stroke="#ffd166" stroke-width="3"/><circle cx="161" cy="123" r="10" fill="#ffe9a0"/><path d="M72 96 Q100 112 128 96" stroke="#ffd166" stroke-width="4" fill="none"/><path d="M58 152 Q100 138 142 152 L142 162 L58 162Z" fill="#082a4a"/>`,
 crab:`${g('#ff9e7a','#c23b4e')}<ellipse cx="100" cy="104" rx="58" ry="40" fill="url(#${u})"/><circle cx="52" cy="62" r="24" fill="#e8546a"/><circle cx="148" cy="62" r="24" fill="#e8546a"/><path d="M52 44 L66 66 M148 44 L134 66" stroke="#8f2438" stroke-width="6"/><path d="M46 128 L20 150 M58 140 L38 162 M154 128 L180 150 M142 140 L162 162" stroke="#c23b4e" stroke-width="9" stroke-linecap="round"/><circle cx="84" cy="88" r="7" fill="#fff"/><circle cx="116" cy="88" r="7" fill="#fff"/><circle cx="84" cy="90" r="3.4" fill="#20101a"/><circle cx="116" cy="90" r="3.4" fill="#20101a"/><path d="M82 122 Q100 112 118 122" stroke="#6e1626" stroke-width="5" fill="none"/><path d="M70 72 Q100 58 130 72" stroke="#ffd166" stroke-width="5" fill="none"/>`,
 jelly:`${g('#c9a6ff','#6a3fd0')}<path d="M42 96 Q42 28 100 28 Q158 28 158 96 Q128 80 100 96 Q72 80 42 96Z" fill="url(#${u})" opacity=".94"/><circle cx="78" cy="60" r="10" fill="#ffe9a0" opacity=".9"/><circle cx="116" cy="48" r="7" fill="#ffe9a0" opacity=".8"/><path d="M58 96 Q48 130 62 158 M86 100 Q78 136 92 164 M114 100 Q122 136 108 164 M142 96 Q152 130 138 158" stroke="#b18cff" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="86" cy="76" r="4" fill="#2a1740"/><circle cx="114" cy="76" r="4" fill="#2a1740"/>`,
 gull:`${g('#ffffff','#b9d6e8')}<ellipse cx="100" cy="108" rx="46" ry="36" fill="url(#${u})"/><path d="M62 96 Q14 62 8 24 Q52 40 78 78Z" fill="#dbeefb"/><path d="M138 96 Q186 62 192 24 Q148 40 122 78Z" fill="#dbeefb"/><circle cx="100" cy="66" r="26" fill="#fff"/><path d="M100 72 L132 82 L100 90Z" fill="#f2a63c"/><circle cx="108" cy="60" r="4.4" fill="#20303c"/><path d="M84 48 Q100 38 116 48" stroke="#8fb6cc" stroke-width="5" fill="none"/><circle cx="76" cy="122" r="11" fill="#ffd166" stroke="#b98a3e" stroke-width="3"/>`,
 hermit:`${g('#ffb199','#b85c38')}<path d="M100 26 a62 62 0 1 1 -44 106 a46 46 0 1 0 32-78 a32 32 0 1 1 -22 54" fill="none" stroke="url(#${u})" stroke-width="26"/><circle cx="142" cy="128" r="24" fill="#f2c9a0"/><circle cx="136" cy="124" r="3.4" fill="#20303c"/><circle cx="150" cy="124" r="3.4" fill="#20303c"/><path d="M132 140 Q142 146 152 140" stroke="#a85f3c" stroke-width="2.5" fill="none"/><path d="M128 106 L118 82 M156 106 L166 82" stroke="#b85c38" stroke-width="6" stroke-linecap="round"/><circle cx="118" cy="78" r="7" fill="#ffd166"/><circle cx="166" cy="78" r="7" fill="#ffd166"/>`,
 eel:`${g('#7dffd4','#0a8c7d')}<path d="M24 140 Q70 70 118 108 Q158 140 176 66" fill="none" stroke="url(#${u})" stroke-width="30" stroke-linecap="round"/><path d="M24 140 Q70 70 118 108 Q158 140 176 66" fill="none" stroke="#d8fff6" stroke-width="5" stroke-dasharray="3 17" stroke-linecap="round"/><circle cx="178" cy="58" r="21" fill="#12b598"/><circle cx="186" cy="52" r="4" fill="#04303a"/><path d="M190 66 L204 72 L190 78" fill="#fff"/><path d="M160 40 L146 18 L172 30Z" fill="#ffd166"/>`,
 statue:`${g('#9fc3d8','#3d6076')}<rect x="66" y="58" width="68" height="92" rx="16" fill="url(#${u})"/><circle cx="100" cy="42" r="27" fill="#7fa8c0"/><path d="M66 78 L30 118 M134 78 L170 118" stroke="#5d84a0" stroke-width="17" stroke-linecap="round"/><circle cx="90" cy="40" r="4.4" fill="#b8fff0"/><circle cx="110" cy="40" r="4.4" fill="#b8fff0"/><path d="M86 58 L114 58" stroke="#2c4658" stroke-width="5"/><path d="M74 92 Q100 104 126 92 M78 122 L122 122" stroke="#2ee6c8" stroke-width="4" fill="none" opacity=".8"/><path d="M58 158 L142 158 L152 172 L48 172Z" fill="#2c4658"/>`,
 witch:`${g('#4fae7d','#175c46')}<path d="M100 34 L142 158 L58 158Z" fill="url(#${u})"/><circle cx="100" cy="62" r="23" fill="#cfe8c9"/><path d="M54 52 Q100 20 146 52 L100 6Z" fill="#123d2c"/><ellipse cx="100" cy="52" rx="50" ry="9" fill="#0d2c20"/><path d="M72 44 Q100 54 128 44" stroke="#ffd166" stroke-width="5" fill="none"/><circle cx="92" cy="62" r="3.4" fill="#173d2c"/><circle cx="108" cy="62" r="3.4" fill="#173d2c"/><path d="M132 92 L164 66" stroke="#8a5a2c" stroke-width="7" stroke-linecap="round"/><circle cx="168" cy="60" r="13" fill="#b8ff9e" opacity=".9"/><path d="M66 130 Q100 116 134 130" stroke="#b8ff9e" stroke-width="4" fill="none"/>`,
 golem:`${g('#f3e2ba','#9a7c46')}<rect x="58" y="62" width="84" height="88" rx="20" fill="url(#${u})"/><circle cx="100" cy="44" r="28" fill="#e8d5a8"/><circle cx="100" cy="104" r="21" fill="#fff" stroke="#ffd166" stroke-width="5"/><path d="M58 84 L24 128 M142 84 L176 128" stroke="#b98a3e" stroke-width="19" stroke-linecap="round"/><circle cx="90" cy="42" r="4.4" fill="#3a2703"/><circle cx="110" cy="42" r="4.4" fill="#3a2703"/><path d="M84 150 L84 168 M116 150 L116 168" stroke="#9a7c46" stroke-width="15"/>`,
 ghost:`${g('#d6f2ff','#5d84c0')}<path d="M56 164 L56 84 Q56 30 100 30 Q144 30 144 84 L144 164 L126 146 L108 164 L92 146 L74 164Z" fill="url(#${u})" opacity=".92"/><path d="M62 52 Q100 26 138 52 L146 40 Q100 8 54 40Z" fill="#20365c"/><circle cx="84" cy="82" r="6" fill="#12304a"/><circle cx="116" cy="82" r="6" fill="#12304a"/><ellipse cx="100" cy="108" rx="10" ry="14" fill="#12304a"/><path d="M56 104 L22 132 M144 104 L178 84" stroke="#a8d4f0" stroke-width="13" stroke-linecap="round"/><path d="M170 58 L188 96" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/>`,
 leviathan:`${g('#7b4fd0','#2a1060')}<path d="M14 150 Q40 62 110 58 Q176 54 188 118 Q150 96 118 116 Q70 146 14 150Z" fill="url(#${u})"/><path d="M188 118 L198 76 L164 96Z" fill="#4a2c8c"/><circle cx="158" cy="88" r="8" fill="#ffd166"/><circle cx="158" cy="88" r="3.6" fill="#20101a"/><path d="M120 122 Q156 132 184 116" stroke="#fff" stroke-width="5" fill="none"/><path d="M132 126 L138 140 L146 128 M154 128 L160 142 L168 126" fill="#fff"/><path d="M52 84 L34 44 L74 66Z M96 66 L88 26 L120 54Z" fill="#4a2c8c"/><path d="M30 158 Q64 142 96 158 Q130 174 168 156" stroke="#2ee6c8" stroke-width="6" fill="none"/><circle cx="70" cy="104" r="6" fill="#2ee6c8" opacity=".8"/><circle cx="104" cy="92" r="4.5" fill="#2ee6c8" opacity=".8"/>`,
 };
 return `<svg width="${s}" height="${s*0.88}" viewBox="0 0 200 176" role="img" aria-label="${kind}">${A[kind]||A.crab}</svg>`;
}

/* ---------------- Run state ---------------- */
let G=null,C=null,muted=false;
function starterDeck(){return ['saltcut','saltcut','saltcut','saltcut','brineguard','brineguard','brineguard','brineguard','lanternjab','tidehook'].map(id=>({id,up:0}))}
function newRun(){rngState=seed;
 G={screen:'map',hp:72,maxhp:72,gold:55,deck:starterDeck(),relics:[],floor:-1,node:null,map:genMap(),kills:0,turns:0,msg:'',reward:null,shop:null,event:null,returnTo:'map'};
 C=null;render()}
function genMap(){const floors=[];const types=['combat','combat','combat','event','shop','treasure','elite','rest'];
 for(let f=0;f<9;f++){const n=f===0?3:ri(2,3),row=[];
  for(let i=0;i<n;i++){let t=f===0?'combat':f===8?'rest':pick(types);
   if(f<2&&t==='elite')t='combat';if(f===4&&i===0)t='treasure';if(f===6&&i===0)t='elite';
   row.push({id:f+'-'+i,floor:f,col:i,cols:n,type:t,next:[],done:false})}
  floors.push(row)}
 floors.push([{id:'9-0',floor:9,col:0,cols:1,type:'boss',next:[],done:false}]);
 for(let f=0;f<9;f++)for(const nd of floors[f]){const nx=floors[f+1];
  const c=Math.round(nd.col/Math.max(1,nd.cols-1)*(nx.length-1));
  nd.next=[...new Set([c,Math.min(nx.length-1,Math.max(0,c+(rnd()<.5?-1:1)))])].map(i=>nx[i].id)}
 return floors}
const allNodes=()=>G.map.flat();
const nodeById=id=>allNodes().find(n=>n.id===id);
function availNodes(){if(!G.node)return G.map[0];return nodeById(G.node).next.map(nodeById).filter(n=>n&&!n.done)}
function gainRelic(id){if(!G.relics.includes(id)){G.relics.push(id);if(id==='coralheart'){G.maxhp+=12;G.hp=Math.min(G.maxhp,G.hp+12)}}}
function randomRelic(){const pool=Object.keys(RELICS).filter(r=>!G.relics.includes(r));return pool.length?pick(pool):null}
function randomCard(rareBoost=0){const roll=rnd();const want=roll<.10+rareBoost?'rare':roll<.42?'uncommon':'common';
 const pool=Object.keys(CARDS).filter(id=>CARDS[id].r===want);return pick(pool)}
function heal(n){G.hp=Math.min(G.maxhp,G.hp+n)}

/* ---------------- Sound (WebAudio, no files) ---------------- */
let AC=null;function beep(f=440,d=.09,type='sine',v=.05){if(muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime);
 g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}

/* ---------------- Combat ---------------- */
function startCombat(kind){const f=G.floor;let ids=[];
 if(kind==='boss')ids=['leviathan'];
 else if(kind==='elite')ids=['ghost',pick(['jelly','eel'])];
 else if(f<=1)ids=[pick(['crab','jelly','gull'])];
 else if(f<=4)ids=shuffle(['crab','jelly','gull','hermit','eel']).slice(0,rnd()<.65?2:1);
 else ids=shuffle(['statue','witch','golem','eel','hermit']).slice(0,2);
 C={kind,enemies:ids.map(id=>makeEnemy(id)),hand:[],draw:shuffle(G.deck.map(c=>({...c}))),discard:[],exhaust:[],
   energy:3,block:G.relics.includes('ironkelp')?8:0,turn:0,current:G.relics.includes('gullcharm')?1:0,grace:0,
   dimmed:0,rot:0,armor:0,energyTurn:0,drawTurn:0,selected:-1,busy:false,log:kind==='boss'?'The water goes very quiet.':'Your lantern swings. Enemies approach!'};
 G.screen='combat';startTurn(true);render()}
function makeEnemy(id){const d=ENEMIES[id],hp=ri(d.hp[0],d.hp[1]);
 return{id,name:d.n,art:d.art,hp,maxhp:hp,block:0,soaked:0,dimmed:0,rot:0,str:0,mi:ri(0,d.moves.length-1),intent:null,elite:!!d.elite,boss:!!d.boss}}
function chooseIntent(e){const d=ENEMIES[e.id];e.intent=d.moves[e.mi%d.moves.length];e.mi++}
function drawCards(n){for(let i=0;i<n;i++){if(!C.draw.length){if(!C.discard.length)break;C.draw=shuffle(C.discard);C.discard=[]}
 C.hand.push(C.draw.pop())}}
function startTurn(first=false){C.turn++;G.turns++;C.block=first?C.block:0;
 if(C.rot>0){G.hp-=C.rot;C.rot--;C.log=`Rot gnaws for ${C.rot+1}.`}
 C.energy=3+C.energyTurn+(first&&G.relics.includes('stormbottle')?1:0);
 if(C.armor)C.block+=C.armor+C.grace;
 drawCards(5+C.drawTurn+(first&&G.relics.includes('moondial')?2:0));
 C.enemies.forEach(e=>{if(e.hp>0)chooseIntent(e)});
 if(G.hp<=0)defeat()}
function damageEnemy(e,base){let v=base+C.current;if(C.dimmed>0)v=Math.floor(v*.75);if(e.soaked>0)v=Math.floor(v*1.5);
 const blocked=Math.min(e.block,v);e.block-=blocked;v-=blocked;e.hp-=v;return v}
function damagePlayer(base,attacker){let v=base+(attacker?attacker.str:0);if(attacker&&attacker.dimmed>0)v=Math.floor(v*.75);
 const blocked=Math.min(C.block,v);C.block-=blocked;v-=blocked;G.hp-=v;
 if(v>0&&attacker&&G.relics.includes('drownedbell'))attacker.hp-=3;return v}
function floater(x,y,txt,cls=''){const d=document.createElement('div');d.className='floater '+cls;d.textContent=txt;
 d.style.left=x+'px';d.style.top=y+'px';$('#floaters').appendChild(d);setTimeout(()=>d.remove(),1200)}
function playCard(idx,target){if(!C||C.busy)return;const inst=C.hand[idx];if(!inst)return;const d=CARDS[inst.id],f=cardFx(inst);
 if(d.c>C.energy){C.log='Not enough Energy.';render();return}
 if(needsTarget(inst)&&!target){if(C.enemies.filter(e=>e.hp>0).length===1)target=C.enemies.find(e=>e.hp>0);
  else{C.selected=idx;C.log=`Choose a target for ${d.n}.`;beep(660,.06);render();return}}
 C.energy-=d.c;C.hand.splice(idx,1);C.selected=-1;beep(d.t==='Attack'?220:520,.1,d.t==='Attack'?'sawtooth':'sine',.04);
 const targets=f.all?C.enemies.filter(e=>e.hp>0):target?[target]:[];
 let dealt=0;for(const e of targets){for(let h=0;h<(f.hits||1);h++)if(f.dmg)dealt+=damageEnemy(e,f.dmg);
  if(f.soaked)e.soaked+=f.soaked;if(f.dimmed)e.dimmed+=f.dimmed;if(f.rot)e.rot+=f.rot;
  const el=document.querySelector(`[data-enemy="${C.enemies.indexOf(e)}"]`);
  if(el){el.classList.add('hit');const r=el.getBoundingClientRect();
   floater(r.left+r.width/2,r.top+70,f.dmg?'-'+dealt:(f.rot?'☠ Rot':'✦'),f.dmg?'':'block')}}
 if(f.block){C.block+=f.block+C.grace;floater(innerWidth*.22,innerHeight*.42,'🛡 +'+(f.block+C.grace),'block')}
 if(f.draw)drawCards(f.draw);if(f.energy)C.energy+=f.energy;if(f.heal){heal(f.heal);floater(innerWidth*.22,innerHeight*.4,'+'+f.heal+' HP','heal')}
 if(f.current)C.current+=f.current;if(f.grace)C.grace+=f.grace;if(f.armor)C.armor+=f.armor;
 if(f.energyTurn)C.energyTurn+=f.energyTurn;if(f.drawTurn)C.drawTurn+=f.drawTurn;
 if(f.exhaust||d.t==='Power')C.exhaust.push(inst);else C.discard.push(inst);
 C.log=`Played <b>${esc(d.n)}</b>.`;afterAction()}
function afterAction(){C.enemies.forEach(e=>{if(e.hp<=0&&!e.counted){e.counted=1;G.kills++}});
 if(G.hp<=0)return defeat();
 if(C.enemies.every(e=>e.hp<=0))return winCombat();
 render()}
function endTurn(){if(!C||C.busy)return;C.busy=true;C.selected=-1;
 C.discard.push(...C.hand);C.hand=[];render();
 let i=0;const alive=C.enemies.filter(e=>e.hp>0);
 const step=()=>{if(i>=alive.length){C.enemies.forEach(e=>{if(e.soaked>0)e.soaked--;if(e.dimmed>0)e.dimmed--});
   if(C.dimmed>0)C.dimmed--;C.busy=false;
   if(G.hp<=0)return defeat();if(C.enemies.every(e=>e.hp<=0))return winCombat();
   startTurn();C.log='Your turn. The tide is with you.';render();return}
  const e=alive[i++];if(e.hp<=0)return step();
  if(e.rot>0){e.hp-=e.rot;C.log=`<b>${esc(e.name)}</b> rots for ${e.rot}.`;e.rot--;beep(180,.12,'triangle');
   if(e.hp<=0){e.counted=1;G.kills++;render();return setTimeout(step,420)}}
  e.block=0;const m=e.intent;beep(150,.13,'sawtooth',.035);
  if(m.k==='atk'){let tot=0;for(let h=0;h<(m.hits||1);h++)tot+=damagePlayer(m.v,e);
   C.log=`<b>${esc(e.name)}</b> hits you for ${tot}.`;floater(innerWidth*.22,innerHeight*.4,tot>0?'-'+tot:'Blocked!','hurt')}
  else if(m.k==='def'){e.block+=m.v;C.log=`<b>${esc(e.name)}</b> braces (+${m.v} Block).`}
  else if(m.k==='buff'){e.str+=m.v;C.log=`<b>${esc(e.name)}</b> gathers strength (+${m.v}).`}
  else if(m.k==='debuff'){C.dimmed+=m.v;C.log=`Your lantern dims (${m.v} Dimmed).`}
  else if(m.k==='rot'){C.rot+=m.v;C.log=`Rot creeps over you (+${m.v}).`}
  render();setTimeout(step,560)};
 setTimeout(step,380)}
function winCombat(){const boss=C.kind==='boss',elite=C.kind==='elite';
 const gold=ri(18,30)+(elite?35:0)+(G.relics.includes('compass')?12:0);G.gold+=gold;
 if(G.relics.includes('saltpearl'))heal(4);
 let relic=null;if(elite||boss){relic=randomRelic();if(relic)gainRelic(relic)}
 const choices=[];while(choices.length<3){const id=randomCard(elite?.12:0);if(!choices.includes(id))choices.push(id)}
 G.reward={gold,relic,choices,boss};C=null;beep(784,.18);setTimeout(()=>beep(1046,.22),140);
 G.screen=boss?'victory':'reward';render()}
function defeat(){G.screen='defeat';C=null;beep(110,.5,'triangle',.06);render()}

/* ---------------- Rendering ---------------- */
const NODE_ICON={combat:'⚔️',elite:'👑',rest:'🔥',shop:'🛒',event:'❓',treasure:'🎁',boss:'🐋'};
const NODE_NAME={combat:'Combat',elite:'Elite',rest:'Rest',shop:'Shop',event:'Event',treasure:'Treasure',boss:'BOSS'};
function topbar(){return `<header class="topbar">
 <div class="logo">🌊 Salt <b>&amp;</b> Starlight<small>The Tide Atlas · Seed ${seed}</small></div>
 <div class="stat" title="Health"><span class="ic">❤️</span>${G.hp}/${G.maxhp}<span class="hpbar"><i style="width:${Math.max(0,G.hp/G.maxhp*100)}%"></i></span></div>
 <div class="stat" title="Gold"><span class="ic">🪙</span>${G.gold}</div>
 <div class="stat" title="Floor"><span class="ic">🗺️</span>Floor ${Math.max(0,G.floor)+1} / 10</div>
 <div class="relics">${G.relics.map(r=>`<div class="relic" data-tip="<b>${RELICS[r].n}</b><br>${RELICS[r].x}">${RELICS[r].i}</div>`).join('')}</div>
 <div class="spacer"></div>
 <button class="iconbtn" data-act="deck">🂠 Deck (${G.deck.length})</button>
 <button class="iconbtn" data-act="mapview">🗺️ Map</button>
 <button class="iconbtn" data-act="mute">${muted?'🔇':'🔊'}</button></header>`}
function cardHTML(inst,opts={}){const d=CARDS[inst.id];
 return `<button class="card ${d.r} ${opts.big?'big':''} ${opts.cls||''}" ${opts.attrs||''} data-tip="<b>${esc(d.n)}${inst.up?' +':''}</b> · ${d.t} · ${d.r}<br>${cardText(inst)}">
 <span class="cost">${d.c}</span><h3>${esc(d.n)}${inst.up?' +':''}</h3>
 <div class="art" style="background:linear-gradient(150deg,hsl(${d.h} 85% 78%),hsl(${d.h+40} 80% 52%))">${d.i}</div>
 <div class="type">${d.t} · ${d.r}</div><p>${cardText(inst)}</p>${opts.key?`<span class="key">${opts.key}</span>`:''}</button>`}
function intentHTML(e){const m=e.intent;if(!m)return'';
 const map={atk:['⚔️',`${m.v+e.str}${m.hits?' × '+m.hits:''}`,'ATTACK',''],
  def:['🛡️',m.v,'DEFEND','def'],buff:['💪','+'+m.v,'BUFF','buff'],
  debuff:['🌫️',m.v,'DIMMED','buff'],rot:['☠️',m.v,'ROT','buff']}[m.k];
 return `<div class="intent ${map[3]}" data-tip="Intent: next turn this enemy will ${map[2].toLowerCase()} (${map[1]}).">${map[0]} ${map[1]} <small>${map[2]}</small></div>`}
function chips(o,isPlayer){let h='';
 if(o.block)h+=`<span class="chip block">🛡️ ${o.block} Block</span>`;
 if(o.soaked)h+=`<span class="chip bad">💧 ${o.soaked} Soaked</span>`;
 if(o.dimmed)h+=`<span class="chip bad">🌫️ ${o.dimmed} Dimmed</span>`;
 if(o.rot)h+=`<span class="chip bad">☠️ ${o.rot} Rot</span>`;
 if(isPlayer&&C.current)h+=`<span class="chip good">🌊 ${C.current} Current</span>`;
 if(isPlayer&&C.grace)h+=`<span class="chip good">🪶 ${C.grace} Grace</span>`;
 if(!isPlayer&&o.str)h+=`<span class="chip bad">💪 +${o.str} Strength</span>`;
 return h||'<span class="chip">—</span>'}
function wavesSVG(){return `<svg class="waves" viewBox="0 0 1200 64" preserveAspectRatio="none">
 <path d="M0 34 Q75 8 150 34 T300 34 T450 34 T600 34 T750 34 T900 34 T1050 34 T1200 34 L1200 64 L0 64Z" fill="#0e5d7d"/>
 <path d="M0 46 Q75 24 150 46 T300 46 T450 46 T600 46 T750 46 T900 46 T1050 46 T1200 46 L1200 64 L0 64Z" fill="#2ee6c8" opacity=".35"/></svg>`}
function renderCombat(){const maxE=3+C.energyTurn+(C.turn===1&&G.relics.includes('stormbottle')?1:0);
 return topbar()+`<div class="turnbanner">${C.kind==='boss'?'🐋 <b>FINAL BOSS</b> · ':C.kind==='elite'?'👑 <b>ELITE</b> · ':''}Turn ${C.turn} · ${C.selected>=0?'<b>Choose a target ▼</b>':'Play cards, then End Turn (E)'}</div>
 <section class="arena">${wavesSVG()}
  <div class="hero"><div class="figure">${art('hero',188)}</div>
   <div class="nameplate">Wren, Tide-Cartographer<small>You · Lantern Keeper</small></div>
   <div class="bigbar"><i style="width:${Math.max(0,G.hp/G.maxhp*100)}%"></i><span>❤️ ${G.hp} / ${G.maxhp}</span></div>
   <div class="chips">${chips(C,true)}</div></div>
  <div class="enemies">${C.enemies.map((e,i)=>e.hp<=0?'':`<button class="enemy ${e.boss?'bossbox ':''}${C.selected>=0?'targetable':''}" data-enemy="${i}" data-act="enemy" data-i="${i}">
   ${intentHTML(e)}<div class="figure">${art(e.art,e.boss?320:204)}</div>
   <div class="nameplate">${esc(e.name)}<small>${e.boss?'Final Boss':e.elite?'Elite':'Enemy'}</small></div>
   <div class="bigbar"><i style="width:${Math.max(0,e.hp/e.maxhp*100)}%"></i><span>❤️ ${e.hp} / ${e.maxhp}</span></div>
   <div class="chips">${chips(e,false)}</div></button>`).join('')}</div></section>
 <div class="log">${C.log}</div>
 <section class="handzone">
  <div class="pile draw"><div class="stack">🂠<span class="count">${C.draw.length}</span></div><label>Draw Pile</label></div>
  <div class="energy"><div class="orb"><div><b>${C.energy}/${maxE}</b><br><small>⚡ ENERGY</small></div></div><label>Energy</label></div>
  <div class="hand">${C.hand.map((inst,i)=>cardHTML(inst,{key:i+1,cls:(CARDS[inst.id].c>C.energy?'unplayable ':'')+(C.selected===i?'selected':''),attrs:`data-act="card" data-i="${i}"`})).join('')||'<p class="subtitle">Hand empty — end your turn.</p>'}</div>
  <button class="endturn" data-act="end">END<br>TURN ➤</button>
  <div class="pile discard"><div class="stack">♻️<span class="count">${C.discard.length}</span></div><label>Discard</label></div>
 </section>`}
function nodePos(n){return{x:50+(n.col-(n.cols-1)/2)*27,y:90-n.floor/9*80}}
function renderMap(){const avail=new Set(availNodes().map(n=>n.id));
 let lines='';for(const n of allNodes())for(const id of n.next){const m=nodeById(id),a=nodePos(n),b=nodePos(m);
  const hot=n.done&&(m.done||avail.has(m.id));
  lines+=`<line x1="${a.x*10}" y1="${a.y*6.2}" x2="${b.x*10}" y2="${b.y*6.2}" stroke="${hot?'#ffd166':'rgba(159,195,216,.4)'}" stroke-width="${hot?4:2.5}" stroke-dasharray="7 6"/>`}
 return topbar()+`<div class="mapwrap"><section class="mapboard">
  <svg viewBox="0 0 1000 620" preserveAspectRatio="none">${lines}</svg>
  ${allNodes().map(n=>{const p=nodePos(n);const cls=[n.type==='boss'?'boss':'',n.done?'done':'',G.node===n.id?'current':'',avail.has(n.id)?'avail':''].join(' ');
   return `<button class="node ${cls}" style="left:${p.x}%;top:${p.y}%" ${avail.has(n.id)?`data-act="node" data-id="${n.id}"`:''} data-tip="<b>${NODE_NAME[n.type]}</b> · Floor ${n.floor+1}${avail.has(n.id)?'<br>Click to travel here.':''}">${n.done&&G.node!==n.id?'✓':NODE_ICON[n.type]}${(n.type==='boss'||avail.has(n.id)||G.node===n.id)?`<small>${NODE_NAME[n.type]}</small>`:''}</button>`}).join('')}
 </section><aside class="legend"><div class="panel"><h3>🗺️ Chart your course</h3><ul>
  <li>⚔️ Combat — win cards &amp; gold</li><li>👑 Elite — hard fight, earn a relic</li>
  <li>🔥 Rest — heal or upgrade a card</li><li>🛒 Shop — cards, relics, healing</li>
  <li>❓ Event — a strange tide-pool choice</li><li>🎁 Treasure — free relic &amp; gold</li>
  <li>🐋 <b>Boss</b> — the Chartless Leviathan</li></ul></div>
  <div class="panel"><h3>✦ Your run</h3><ul><li>❤️ ${G.hp}/${G.maxhp} HP · 🪙 ${G.gold} gold</li>
  <li>🂠 ${G.deck.length} cards · 🏺 ${G.relics.length} relics</li><li>⚔️ ${G.kills} foes charted</li>
  <li style="color:var(--gold)">${G.node?'Choose a glowing room above ▲':'Choose your first room ▲'}</li></ul></div></aside></div>`}
function renderReward(){const r=G.reward;return topbar()+`<section class="screen">
 <h1 class="title" style="font-size:40px">✦ Victory! <em>Choose a card</em></h1>
 <p class="subtitle">You gain <b style="color:var(--gold)">🪙 ${r.gold} gold</b>${r.relic?` and the relic <b style="color:var(--gold)">${RELICS[r.relic].i} ${RELICS[r.relic].n}</b> — ${RELICS[r.relic].x}`:''}. Add one card to your deck, or skip to keep it lean.</p>
 <div class="choices">${r.choices.map(id=>cardHTML({id,up:0},{big:1,attrs:`data-act="reward" data-id="${id}"`})).join('')}</div>
 <button class="btn ghost" data-act="skipreward">Skip — take no card</button></section>`}
function renderShop(){const s=G.shop;return topbar()+`<section class="screen">
 <h1 class="title" style="font-size:38px">🛒 The <em>Drowned Market</em></h1>
 <p class="subtitle">“Charts, charms and second chances, keeper.” &nbsp;🪙 <b style="color:var(--gold)">${G.gold} gold</b></p>
 <div class="shopgrid">${s.cards.map((it,i)=>`<div class="shopitem ${it.sold?'sold':''}">${cardHTML({id:it.id,up:0},{attrs:`data-act="buycard" data-i="${i}"`})}<div class="price">🪙 ${it.price}</div></div>`).join('')}
  ${s.relic?`<div class="shopitem ${s.relicSold?'sold':''}"><button class="choice" data-act="buyrelic"><div class="big-ic">${RELICS[s.relic].i}</div><h3>${RELICS[s.relic].n}</h3><p>${RELICS[s.relic].x}</p><div class="price">🪙 150</div></button></div>`:''}
  <div style="display:flex;flex-direction:column;gap:12px">
   <button class="btn gold" data-act="buyheal">❤️ Heal 20 HP — 🪙 50</button>
   <button class="btn ghost" data-act="buyremove">✂️ Remove a card — 🪙 75</button>
   <button class="btn" data-act="leave">Leave shop ➤</button></div></div>
 <div class="log">${G.msg}</div></section>`}
function renderSimple(){const s=G.screen;
 if(s==='rest')return topbar()+`<section class="screen"><h1 class="title" style="font-size:40px">🔥 A <em>Quiet Lighthouse</em></h1>
  <p class="subtitle">Dry socks, hot tea, and a whetstone by the fire. Choose one.</p><div class="choices">
  <button class="choice" data-act="restheal"><div class="big-ic">❤️</div><h3>Rest</h3><p>Heal ${Math.floor(G.maxhp*.3)} HP (30% of max).</p></button>
  <button class="choice" data-act="restupgrade"><div class="big-ic">⬆️</div><h3>Sharpen</h3><p>Upgrade a card in your deck (+damage / +block).</p></button></div></section>`;
 if(s==='treasure')return topbar()+`<section class="screen"><div style="font-size:96px">🎁</div>
  <h1 class="title" style="font-size:40px">A <em>Sunken Strongbox</em></h1><p class="subtitle">${G.msg}</p>
  <button class="btn" data-act="leave">Take it and sail on ➤</button></section>`;
 if(s==='event')return topbar()+`<section class="screen"><div style="font-size:80px">${G.event.icon}</div>
  <h1 class="title" style="font-size:38px">${G.event.title}</h1><p class="subtitle">${G.event.text}</p>
  <div class="choices">${G.event.choices.map((c,i)=>`<button class="choice" data-act="event" data-i="${i}"><div class="big-ic">${c.icon}</div><h3>${c.title}</h3><p>${c.text}</p></button>`).join('')}</div>
  <div class="log">${G.msg}</div></section>`;
 if(s==='upgrade'||s==='remove'){const up=s==='upgrade';
  return topbar()+`<section class="screen" style="justify-content:flex-start"><h1 class="title" style="font-size:34px">${up?'⬆️ Choose a card to <em>upgrade</em>':'✂️ Choose a card to <em>remove</em>'}</h1>
  <div class="deckgrid">${G.deck.map((inst,i)=>cardHTML(inst,{attrs:`data-act="${up?'doupgrade':'doremove'}" data-i="${i}"`,cls:up&&inst.up?'unplayable':''})).join('')}</div>
  <button class="btn ghost" data-act="back">← Back</button></section>`}
 if(s==='deck')return topbar()+`<section class="screen" style="justify-content:flex-start"><h1 class="title" style="font-size:34px">🂠 Your <em>Deck</em> (${G.deck.length})</h1>
  <p class="subtitle">💧 Soaked: takes +50% attack damage · 🌫️ Dimmed: deals −25% · ☠️ Rot: damage each turn · 🌊 Current: +attack · 🪶 Grace: +block</p>
  <div class="deckgrid">${[...G.deck].sort((a,b)=>CARDS[a.id].c-CARDS[b.id].c).map(inst=>cardHTML(inst)).join('')}</div>
  <button class="btn" data-act="back">← Back</button></section>`;
 if(s==='victory'||s==='defeat'){const win=s==='victory';
  return topbar()+`<section class="screen"><div style="font-size:88px">${win?'🏆':'🌊'}</div>
  <h1 class="title">${win?'The Atlas is <em>Complete!</em>':'The Tide <em>Takes the Chart</em>'}</h1>
  <p class="subtitle">${win?'The Leviathan sinks beneath a sky full of newly-charted stars. Every drowned street has a name again — and Wren wrote them all.':'Wren’s lantern gutters out… but every cartographer knows: a lost chart is only a reason to sail again.'}</p>
  <div class="panel" style="font-size:17px;line-height:1.9;text-align:center">Seed <b>${seed}</b> · Floors reached <b>${G.floor+1}/10</b> · Foes charted <b>${G.kills}</b><br>
  Deck <b>${G.deck.length} cards</b> · Relics <b>${G.relics.length}</b> · Gold <b>🪙 ${G.gold}</b> · HP <b>❤️ ${Math.max(0,G.hp)}/${G.maxhp}</b></div>
  <button class="btn" data-act="restart">↻ New Run (new seed)</button></section>`}
 return''}
function renderTitle(){return `<section class="screen">
 <div style="display:flex;align-items:flex-end;gap:8px">${art('jelly',120)}${art('hero',190)}${art('crab',130)}</div>
 <h1 class="title">🌊 Salt <em>&amp;</em> Starlight</h1>
 <p class="subtitle" style="font-size:19px"><b>The Tide Atlas</b> — a roguelike deckbuilder. You are Wren, tide-cartographer,
 charting a drowned observatory room by room. Build your deck, read enemy intents, spend your Energy wisely,
 and face the Chartless Leviathan on floor 10.</p>
 <div class="panel" style="display:flex;gap:34px;font-size:15.5px;line-height:1.75">
  <div>🖱️ <b>Click</b> a card to play it<br>🎯 Click an enemy to target</div>
  <div>⌨️ <b>1–7</b> play card · <b>E</b> end turn<br>🗺️ Branching map · shops · relics</div>
  <div>⚡ 3 Energy · draw 5 each turn<br>💧 Soaked · 🌫️ Dimmed · ☠️ Rot</div></div>
 <button class="btn" data-act="start" style="font-size:21px;padding:15px 46px">⚓ Begin the Run — Seed ${seed}</button>
 <p class="subtitle" style="font-size:13px">Tip: add <b>?seed=12345</b> to the address for a repeatable run. Death is permanent; the chart is not.</p></section>`}
function render(){const app=$('#app');
 app.innerHTML=G.screen==='title'?renderTitle():G.screen==='combat'?renderCombat():
  G.screen==='map'?renderMap():G.screen==='reward'?renderReward():G.screen==='shop'?renderShop():renderSimple()}

/* ---------------- Flow / interactions ---------------- */
function enterNode(n){n.done=true;G.node=n.id;G.floor=n.floor;G.msg='';beep(520,.08);
 if(n.type==='combat'||n.type==='elite'||n.type==='boss')return startCombat(n.type);
 if(n.type==='rest'){G.screen='rest';return render()}
 if(n.type==='treasure'){const r=randomRelic(),gold=ri(35,60);G.gold+=gold;if(r)gainRelic(r);
  G.msg=`Inside: <b style="color:var(--gold)">🪙 ${gold} gold</b>${r?` and <b style="color:var(--gold)">${RELICS[r].i} ${RELICS[r].n}</b> — ${RELICS[r].x}`:''}.`;
  G.screen='treasure';return render()}
 if(n.type==='shop'){G.shop={cards:[0,1,2].map(()=>{const id=randomCard(.05);
   return{id,price:CARDS[id].r==='rare'?160:CARDS[id].r==='uncommon'?95:55,sold:false}}),
   relic:randomRelic(),relicSold:false};G.screen='shop';return render()}
 const events=[
  {icon:'🪞',title:'The Mirror Pool',text:'Your reflection is holding a card you do not own, and smiling a little too early.',
   choices:[{icon:'🂠',title:'Take the card',text:'Gain a random uncommon card.',fn:()=>{const id=randomCard(.3);G.deck.push({id,up:0});return `Added ${CARDS[id].n} to your deck.`}},
    {icon:'🪙',title:'Skim the coins',text:'Gain 70 gold. Lose 6 HP to the cold.',fn:()=>{G.gold+=70;G.hp-=6;return '+70 gold, −6 HP.'}},
    {icon:'🚶',title:'Walk away',text:'Heal 10 HP in the quiet.',fn:()=>{heal(10);return 'Healed 10 HP.'}}]},
  {icon:'🐚',title:'The Singing Shell',text:'Press it to your ear and the whole drowned city hums one perfect note.',
   choices:[{icon:'🎵',title:'Hum along',text:'Upgrade a random card.',fn:()=>{const c=pick(G.deck.filter(c=>!c.up))||G.deck[0];c.up=1;return `${CARDS[c.id].n} upgraded!`}},
    {icon:'🏺',title:'Trade it',text:'Gain a relic, lose 40 gold.',fn:()=>{if(G.gold<40)return 'Not enough gold.';G.gold-=40;const r=randomRelic();if(r)gainRelic(r);return r?`Gained ${RELICS[r].n}.`:'No relics left.'}},
    {icon:'🌊',title:'Return it to the sea',text:'Heal 14 HP.',fn:()=>{heal(14);return 'Healed 14 HP.'}}]}];
 G.event=pick(events);G.screen='event';render()}
document.addEventListener('click',ev=>{const el=ev.target.closest('[data-act]');if(!el)return;
 const act=el.dataset.act,i=parseInt(el.dataset.i,10);
 if(act==='start'){G.screen='map';render()}
 else if(act==='restart'){seed=Math.floor(Math.random()*899999+100000);newRun()}
 else if(act==='mute'){muted=!muted;render()}
 else if(act==='deck'){G.returnTo=G.screen==='deck'?'map':G.screen;G.screen='deck';render()}
 else if(act==='mapview'){if(G.screen!=='combat'){G.returnTo=G.screen;G.screen='map';render()}}
 else if(act==='back'){G.screen=G.returnTo==='combat'&&!C?'map':G.returnTo;render()}
 else if(act==='node')enterNode(nodeById(el.dataset.id));
 else if(act==='card')playCard(i);
 else if(act==='enemy'){if(C&&C.selected>=0)playCard(C.selected,C.enemies[i])}
 else if(act==='end')endTurn();
 else if(act==='reward'){G.deck.push({id:el.dataset.id,up:0});G.screen='map';beep(880,.12);render()}
 else if(act==='skipreward'){G.screen='map';render()}
 else if(act==='leave'){G.screen='map';render()}
 else if(act==='restheal'){heal(Math.floor(G.maxhp*.3));G.screen='map';render()}
 else if(act==='restupgrade'){G.returnTo='map';G.screen='upgrade';render()}
 else if(act==='doupgrade'){if(!G.deck[i].up){G.deck[i].up=1;G.screen='map';render()}}
 else if(act==='doremove'){G.deck.splice(i,1);G.screen='shop';G.msg='Card removed from your deck.';render()}
 else if(act==='buycard'){const it=G.shop.cards[i];
  if(G.gold>=it.price&&!it.sold){G.gold-=it.price;it.sold=true;G.deck.push({id:it.id,up:0});G.msg=`Bought ${CARDS[it.id].n}.`}else G.msg='Not enough gold.';render()}
 else if(act==='buyrelic'){if(G.gold>=150&&!G.shop.relicSold){G.gold-=150;G.shop.relicSold=true;gainRelic(G.shop.relic);G.msg=`Bought ${RELICS[G.shop.relic].n}.`}else G.msg='Not enough gold.';render()}
 else if(act==='buyheal'){if(G.gold>=50){G.gold-=50;heal(20);G.msg='Healed 20 HP.'}else G.msg='Not enough gold.';render()}
 else if(act==='buyremove'){if(G.gold>=75){G.gold-=75;G.returnTo='shop';G.screen='remove'}else{G.msg='Not enough gold.'}render()}
 else if(act==='event'){G.msg=G.event.choices[i].fn();if(G.hp<=0)return defeat();G.screen='map';render()}
});
document.addEventListener('keydown',ev=>{if(!G||G.screen!=='combat')return;
 if(ev.key>='1'&&ev.key<='7')playCard(parseInt(ev.key,10)-1);
 else if(ev.key==='e'||ev.key==='E'||ev.key===' '){ev.preventDefault();endTurn()}
 else if(ev.key==='Escape'&&C){C.selected=-1;render()}});
document.addEventListener('mousemove',ev=>{const el=ev.target.closest('[data-tip]'),tip=$('#tooltip');
 if(!el){tip.style.display='none';return}tip.innerHTML=el.dataset.tip;tip.style.display='block';
 tip.style.left=Math.min(innerWidth-300,ev.clientX+16)+'px';tip.style.top=(ev.clientY+18)+'px'});

/* ---------------- Boot, screenshot states, self-test ---------------- */
newRun();G.screen='title';render();
function shotSetup(n){newRun();G.relics=['compass','saltpearl','moondial'];
 if(n===1){G.hp=58;G.gold=132;G.floor=3;G.deck.push({id:'whirlpool',up:0},{id:'mistveil',up:1},{id:'barnacle',up:0});
  startCombat('combat');
  C.enemies=[makeEnemy('crab'),makeEnemy('witch')];
  Object.assign(C.enemies[0],{hp:24,maxhp:38,soaked:2,intent:{k:'atk',v:10}});
  Object.assign(C.enemies[1],{hp:31,maxhp:44,intent:{k:'rot',v:4}});
  C.hand=['moonfall','tidehook','mistveil','riptide','barnacle'].map(id=>({id,up:id==='mistveil'?1:0}));
  C.draw=Array.from({length:7},()=>({id:'saltcut',up:0}));C.discard=Array.from({length:3},()=>({id:'brineguard',up:0}));
  C.energy=3;C.block=8;C.current=1;C.turn=3;C.log='The crab is <b>Soaked</b> — Moonfall would hit for 48. Choose wisely.';render()}
 else if(n===2){G.hp=61;G.gold=132;G.deck.push({id:'whirlpool',up:0},{id:'mistveil',up:1},{id:'barnacle',up:0});
  let cur=G.map[0][1];for(let f=0;f<=3;f++){cur.done=true;G.node=cur.id;G.floor=f;
   if(f<3)cur=nodeById(cur.next[0])}G.screen='map';render()}
 else if(n===3){G.hp=54;G.gold=166;G.floor=4;gainRelic('ironkelp');
  G.reward={gold:34,relic:'ironkelp',choices:['moonfall','whirlpool','eternallantern'],boss:false};
  G.screen='reward';render()}
 else if(n===4){G.hp=49;G.gold=210;G.floor=9;gainRelic('ironkelp');gainRelic('gullcharm');
  startCombat('boss');Object.assign(C.enemies[0],{hp:96,maxhp:150,soaked:1,intent:{k:'atk',v:22}});
  C.hand=['anchorfall','pearlguard','eelspark','deepbreath','leviathansong'].map(id=>({id,up:0}));
  C.draw=Array.from({length:6},()=>({id:'saltcut',up:0}));C.discard=Array.from({length:4},()=>({id:'brineguard',up:0}));
  C.energy=3;C.block=12;C.current=2;C.turn=6;C.log='It intends <b>22 damage</b>. Block, burst, or both?';render()}}
const shot=parseInt(params.get('shot'),10);if(shot>=1&&shot<=4)shotSetup(shot);
if(params.get('test')){const log=[];seed=424242;newRun();
 log.push('cards='+Object.keys(CARDS).length,'enemies='+Object.keys(ENEMIES).length,'relics='+Object.keys(RELICS).length);
 // boss reachable from floor 0?
 const seen=new Set(),q=[...G.map[0]];while(q.length){const n=q.pop();if(seen.has(n.id))continue;seen.add(n.id);n.next.forEach(id=>q.push(nodeById(id)))}
 log.push('bossReachable='+[...seen].some(id=>nodeById(id).type==='boss'));
 G.floor=0;startCombat('combat');log.push('hand='+C.hand.length,'energy='+C.energy,'intent='+!!C.enemies[0].intent);
 const e0=C.enemies[0],hp0=e0.hp;C.hand=[{id:'saltcut',up:0}];C.energy=3;playCard(0,e0);
 log.push('dmgDealt='+(hp0-e0.hp),'energyAfter='+C.energy);
 C.hand=[{id:'mistveil',up:0}];playCard(0);log.push('block='+C.block);
 const ok=Object.keys(CARDS).length>=24&&seen.size>10&&hp0-e0.hp===6&&C.block>=7;
 console.log('TEST '+(ok?'PASS':'FAIL')+' '+log.join(' '));document.title='TEST '+(ok?'PASS':'FAIL')}
