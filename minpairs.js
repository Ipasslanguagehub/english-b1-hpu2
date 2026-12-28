// Minimal pairs for the Pronunciation page: two sounds that are easy to mix up, word pairs that differ by only that sound,
// sentence pairs where only that word changes, practice sentences with both sounds, and a "Listen and choose" game.
// To edit: change the text below and keep the same shape. pairs: [word with sound A, word with sound B].
window.MIN_PAIRS = [
{id:"ee-i", a:"iː", b:"ɪ", ka:"sheep", kb:"ship",
 tip:"/iː/ dài, kéo môi sang hai bên như cười. /ɪ/ ngắn, miệng thả lỏng. Đừng đọc hai âm giống nhau!",
 pairs:[["sheep","ship"],["seat","sit"],["leave","live"],["feel","fill"],["heat","hit"],["cheap","chip"],["sleep","slip"],["peel","pill"],["beat","bit"],["eat","it"]],
 sentences:[["Look at that sheep.","Look at that ship."],["He wants to leave.","He wants to live."],["Did you feel it?","Did you fill it?"],["Don't sleep on the floor.","Don't slip on the floor."]],
 practice:["Sit in this seat, please.","The ship carried a lot of sheep.","I feel like filling the glass."]},
{id:"ae-e", a:"æ", b:"e", ka:"bad", kb:"bed",
 tip:"/æ/ mở miệng rộng, hạ hàm xuống (giữa 'a' và 'e'). /e/ miệng mở vừa, giống 'e' tiếng Việt.",
 pairs:[["bad","bed"],["man","men"],["pan","pen"],["sad","said"],["bag","beg"],["sat","set"],["had","head"],["bat","bet"],["pat","pet"],["tan","ten"]],
 sentences:[["I lost my pan.","I lost my pen."],["Pat the dog.","Pet the dog."],["Put it in the pan.","Put it in the pen."]],
 practice:["The man in the red hat sat on the bed.","Ten black bags are in the van.","Pat said that her pet was sad."]},
{id:"uh-ah", a:"ʌ", b:"ɑː", ka:"cup", kb:"cop",
 tip:"/ʌ/ ngắn, miệng mở vừa, giống 'â' trong 'cân'. /ɑː/ mở miệng to và rộng như 'a' dài.",
 pairs:[["cup","cop"],["luck","lock"],["duck","dock"],["hut","hot"],["nut","not"],["cut","cot"],["shut","shot"]],
 sentences:[["It's a duck.","It's a dock."],["What a cute cup!","What a cute cop!"]],
 practice:["My brother loves hot sunny Mondays.","Good luck with the lock!","The duck swam to the dock."]},
{id:"th-t", a:"θ", b:"t", ka:"three", kb:"tree",
 tip:"/θ/: đặt đầu lưỡi giữa hai hàm răng và thổi hơi ra. /t/: đầu lưỡi chạm lợi trên. Đừng đọc 'think' thành 'tink'!",
 pairs:[["thank","tank"],["three","tree"],["thin","tin"],["thick","tick"],["theme","team"],["through","true"],["both","boat"],["path","pat"]],
 sentences:[["Is it thin?","Is it tin?"],["They have a new theme.","They have a new team."]],
 practice:["Three thin trees.","Thank you for the tank of water.","I think it's true."]},
{id:"dh-d", a:"ð", b:"d", ka:"they", kb:"day",
 tip:"/ð/: lưỡi giữa hai hàm răng, rung cổ họng. /d/: đầu lưỡi chạm lợi trên, giống 'đ'.",
 pairs:[["they","day"],["then","den"],["those","doze"],["though","dough"],["breathe","breed"],["there","dare"]],
 sentences:[],
 practice:["They went there that day.","My mother and father don't like the weather.","This is the door."]},
{id:"s-sh", a:"s", b:"ʃ", ka:"see", kb:"she",
 tip:"/s/: răng gần nhau, hơi thổi ra thẳng như tiếng rắn 'sss'. /ʃ/: tròn môi, đưa lưỡi ra sau, như 'suỵt'.",
 pairs:[["see","she"],["sip","ship"],["save","shave"],["sort","short"],["seat","sheet"],["sell","shell"],["sign","shine"],["sock","shock"]],
 sentences:[["Can I have a seat?","Can I have a sheet?"],["He wants to save.","He wants to shave."],["I found a sock.","I found a shock."]],
 practice:["She sells sea shells by the sea shore.","Sue showed me her short story.","Sit on the sheet."]},
{id:"ch-sh", a:"tʃ", b:"ʃ", ka:"chip", kb:"ship",
 tip:"/tʃ/ bắt đầu bằng một tiếng 't' ngắn rồi bật ra 'ch'. /ʃ/ kéo dài, không có tiếng 't'.",
 pairs:[["chip","ship"],["chair","share"],["cheap","sheep"],["watch","wash"],["catch","cash"],["match","mash"],["chop","shop"]],
 sentences:[["I want to watch it.","I want to wash it."],["Can I have a chip?","Can I have a ship?"],["Let's chop.","Let's shop."]],
 practice:["Watch me wash the dishes.","Charlie sat on a cheap chair in the shop.","Catch the cash!"]},
{id:"l-n", a:"l", b:"n", ka:"light", kb:"night",
 tip:"/l/: đầu lưỡi chạm lợi trên, hơi đi qua hai bên lưỡi. /n/: hơi đi qua mũi. Nhiều bạn miền Bắc hay nhầm hai âm này!",
 pairs:[["light","night"],["low","know"],["lock","knock"],["line","nine"],["lead","need"],["lap","nap"],["lot","not"]],
 sentences:[["What a light!","What a night!"],["Draw a line.","Draw a nine."],["Take a lap.","Take a nap."]],
 practice:["Nine lines of light at night.","I need to lock the door.","Lily knows a lot of nice songs."]},
{id:"v-w", a:"v", b:"w", ka:"vest", kb:"west",
 tip:"/v/: răng trên chạm môi dưới, rung. /w/: tròn môi như 'u' rồi mở ra, răng không chạm môi.",
 pairs:[["vest","west"],["vine","wine"],["vet","wet"],["veil","whale"],["verse","worse"],["vow","wow"]],
 sentences:[["Look at the vine.","Look at the wine."]],
 practice:["We visited a village in the west.","Very well, Vivian!","William wore a warm vest."]},
{id:"final", a:"–", b:"t/k/n", ka:"bye", kb:"bike",
 tip:"Âm cuối: tiếng Anh luôn đọc âm cuối của từ. 'bye' khác 'bike', 'why' khác 'white'. Đọc rõ phụ âm cuối!",
 pairs:[["bye","bike"],["why","white"],["tie","tight"],["sea","seat"],["my","mine"],["row","road"],["play","plate"],["see","seen"]],
 sentences:[["I said bye.","I said bike."],["Look at the sea.","Look at the seat."]],
 practice:["Why is the white bike outside?","This bike is mine, not my brother's.","Write the right date on the plate."]}
];

window.initMinPairs = function(user){
  const SETS = window.MIN_PAIRS || []; const box = document.getElementById('pPairs'); if(!SETS.length || !box) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const store = {get(k){try{return localStorage.getItem(k)}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  const who = String(user||'').toLowerCase();
  const BEST = 'b1hpu2.pairs.best.v1.' + who;   // each student's best scores (kept after logging out)
  let best = {}; try{ best = JSON.parse(store.get(BEST)||'{}'); }catch(e){}
  // the last finished game of each set: {qs: [{o: [a, b], ans, pick}], score, t} – shown when the student comes back
  const LAST = 'b1hpu2.pairs.last.v1.' + who;
  let last = {}; try{ last = JSON.parse(store.get(LAST)||'{}') || {}; }catch(e){}
  function lastHTML(L){
    const n = L.score, of = L.qs.length, day = new Date(L.t).toLocaleDateString('en-GB', {day:'numeric', month:'short'});
    return `<div class="pitem mp-game"><p style="margin:0;font:600 22px Fredoka,sans-serif">${n===of?'🏆':n>=of*.8?'🎉':n>=of/2?'👍':'🔁'} ${n} / ${of}</p>
      <p class="note" style="margin:0">✅ Done on ${day}. Your answers are saved here.${best[cur.id]>n ? ` Best: ${best[cur.id]}/10.` : ''}</p>
      <ol style="margin:0;padding-left:24px;text-align:left">${L.qs.map(q => `<li>${q.pick===q.ans ? '✅ '+esc(q.o[q.ans]) : '❌ You chose <b>'+esc(q.o[q.pick])+'</b> → <b>'+esc(q.o[q.ans])+'</b>'} <button type="button" data-say="${esc(q.o[q.ans])}" title="Listen">🔊</button></li>`).join('')}</ol>
      <div><button class="btn" type="button" data-g="start">🔁 Redo from the beginning</button></div></div>`;
  }
  function voice(){
    const vs = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^en[-_]/i.test(v.lang));
    const q = v => (/natural|neural/i.test(v.name)?10:/online|enhanced|premium/i.test(v.name)?7:/google/i.test(v.name)?5:0) + (/en[-_]us/i.test(v.lang)?2:0);
    return vs.sort((a,b)=>q(b)-q(a))[0] || null;
  }
  function speak(t, rate){ if(!PronSay.play(t, {rate: (rate||0.85)/0.85, fail: () => deviceSpeak(t, rate)})) deviceSpeak(t, rate); }
  function deviceSpeak(t, rate){ if(!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); const v = voice(); if(v){u.voice=v;u.lang=v.lang;} else u.lang='en-US'; u.rate = rate||0.85; speechSynthesis.speak(u); }
  let cur = SETS[0], game = null;
  const label = s => s.a === '–' ? 'Final sounds' : `/${s.a}/ – /${s.b}/`;

  function drawPicker(){
    return `<div class="sgl mp-pick">${SETS.map((s,i)=>`<button type="button" class="sbtn${best[s.id]>=8?' full':''}" data-mp="${i}" aria-pressed="${s===cur}">${esc(label(s))}<small>${esc(s.ka)} · ${esc(s.kb)}</small></button>`).join('')}</div>`;
  }
  const hearBtn = t => `<button type="button" data-say="${esc(t)}" title="Listen">🔊</button>`;
  function drawSet(){
    const s = cur;
    return `<div class="shead"><span class="bigipa" style="font-size:28px">${esc(label(s))}</span><div><b>${esc(s.ka)} or ${esc(s.kb)}?</b><p>${esc(s.tip)}</p></div></div>
    <div class="pgh"><h3>🎧 Listen and choose</h3></div>${gameHTML()}
    <div class="pgh"><h3>Word pairs</h3><span class="note">Listen to both, then say them yourself.</span></div>
    <div class="mp-grid">${s.pairs.map(([x,y])=>`<div class="pitem"><div class="prow"><span class="ptext"><b>${esc(x)}</b></span><span class="pbtns">${hearBtn(x)}</span></div><div class="prow"><span class="ptext"><b>${esc(y)}</b></span><span class="pbtns">${hearBtn(y)}</span></div></div>`).join('')}</div>
    ${s.sentences.length ? `<div class="pgh"><h3>Sentence pairs</h3><span class="note">Only one word changes.</span></div>` : ''}
    <div style="display:grid;gap:8px">${s.sentences.map(([x,y])=>`<div class="pitem"><div class="prow"><span class="ptext">${esc(x)}</span><span class="pbtns">${hearBtn(x)}</span></div><div class="prow"><span class="ptext">${esc(y)}</span><span class="pbtns">${hearBtn(y)}</span></div></div>`).join('')}</div>
    <div class="pgh"><h3>Practice sentences</h3><span class="note">Both sounds in one sentence. Read slowly, then faster.</span></div>
    <div style="display:grid;gap:8px">${s.practice.map(x=>`<div class="pitem"><div class="prow"><span class="ptext">${esc(x)}</span><span class="pbtns">${hearBtn(x)}<button type="button" data-slow="${esc(x)}" title="Listen slowly">🐢</button></span></div></div>`).join('')}</div>`;
  }
  function newGame(){
    const items = [...cur.pairs.map(p=>({opts:p, sent:false})), ...cur.sentences.map(p=>({opts:p, sent:true}))];
    for(let i=items.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [items[i],items[j]]=[items[j],items[i]]; }
    game = {qs: items.slice(0,10).map(it => ({...it, ans: Math.random()<.5?0:1})), i:0, score:0, picked:null};
  }
  function gameHTML(){
    if(!game && last[cur.id]) return lastHTML(last[cur.id]);
    if(!game) return `<div class="pitem mp-game"><p style="margin:0">You will hear ${Math.min(10, cur.pairs.length + cur.sentences.length)} words or sentences. Choose the one you hear.</p><div><button class="btn" type="button" data-g="start">▶ Start</button>${best[cur.id]!=null?` <span class="note">Best: ${best[cur.id]}/10</span>`:''}</div></div>`;
    if(game.i >= game.qs.length) return lastHTML(last[cur.id]);
    const q = game.qs[game.i], done = game.picked!==null;
    return `<div class="pitem mp-game"><div class="prow"><span class="note">Question ${game.i+1} of ${game.qs.length} · Score ${game.score}</span><span class="pbtns"><button type="button" data-g="play" title="Listen again">🔊 Listen</button><button type="button" data-g="slow" title="Listen slowly">🐢</button></span></div>
      <div class="mp-opts">${q.opts.map((o,k)=>{ const cls = !done ? '' : k===q.ans ? ' right' : k===game.picked ? ' wrong' : '';
        return `<button type="button" class="mp-opt${cls}" data-pick="${k}" ${done?'disabled':''}>${esc(o)}</button>`; }).join('')}</div>
      ${done ? `<div class="prow"><span class="pres">${game.picked===q.ans?'✅ <b>Correct!</b>':'❌ It was <b>'+esc(q.opts[q.ans])+'</b>.'}</span><button class="btn sm" type="button" data-g="next">${game.i+1<game.qs.length?'Next ›':'See score'}</button></div>` : ''}</div>`;
  }
  function draw(){ box.innerHTML = `<p class="note" style="margin:0 0 10px">Minimal pairs are two words that differ by only one sound. Choose two sounds, listen, and train your ears and mouth.</p>${drawPicker()}${drawSet()}`; }
  function playQ(rate){ const q = game && game.qs[game.i]; if(q) speak(q.opts[q.ans], rate); }
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    if(b.dataset.mp){ cur = SETS[+b.dataset.mp]; game = null; draw(); return; }
    if(b.dataset.say){ speak(b.dataset.say); return; }
    if(b.dataset.slow){ speak(b.dataset.slow, .6); return; }
    if(b.dataset.g === 'start'){ newGame(); draw(); setTimeout(()=>playQ(), 300); return; }
    if(b.dataset.g === 'play'){ playQ(); return; }
    if(b.dataset.g === 'slow'){ playQ(.55); return; }
    if(b.dataset.pick){ if(game.picked!==null) return; game.picked = game.qs[game.i].pick = +b.dataset.pick; if(game.picked===game.qs[game.i].ans) game.score++; draw(); return; }
    if(b.dataset.g === 'next'){ game.i++; game.picked = null;
      if(game.i >= game.qs.length){ if(!(best[cur.id] >= game.score)){ best[cur.id] = game.score; store.set(BEST, JSON.stringify(best)); }
        last[cur.id] = {qs: game.qs.map(q => ({o: q.opts, ans: q.ans, pick: q.pick})), score: game.score, t: new Date().toISOString()}; store.set(LAST, JSON.stringify(last)); }
      draw(); if(game.i < game.qs.length) setTimeout(()=>playQ(), 250); return; }
  });
  draw();
};
