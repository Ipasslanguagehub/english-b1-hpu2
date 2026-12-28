// Pronunciation practice, adapted from the ielts-class (L19 · L20) site.
// Students read aloud; the browser's speech recognition writes what it heard; words it did not hear are highlighted.
window.initPron = function(user){
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const store = {get(k){try{return localStorage.getItem(k)}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

  const SOUNDS = window.PRON_SOUNDS || []; if(!SOUNDS.length) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const DONE_KEY = 'b1hpu2.pron.v1.' + String(user).toLowerCase();
  // progress is kept per student and on every device (progsync.js); without it, only in this browser
  const PS = null;
  const readDone = () => {
    if(!PS) { try{ return JSON.parse(store.get(DONE_KEY)||'{}'); }catch(e){ return {}; } }
    const d = {}; PS.list('pron:').forEach(k => { const i = k.lastIndexOf(':'), s = k.slice(5, i); (d[s] = d[s] || {})[k.slice(i+1)] = 1; }); return d;
  };
  let done = readDone();
  const markDone = (ipa, idx) => { (done[ipa] = done[ipa] || {})[idx] = 1; if(PS) PS.mark(`pron:${ipa}:${idx}`); else store.set(DONE_KEY, JSON.stringify(done)); };
  let cur = SOUNDS[0], active = null;

  // ---- text → comparable words ----
  const ONES = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
  const ORD = {first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,twelfth:12,twentieth:20,thirtieth:30};
  function numWords(n){ n=+n; if(n<20) return ONES[n]; if(n<100) return TENS[Math.floor(n/10)] + (n%10 ? ' '+ONES[n%10] : ''); if(n<1000) return ONES[Math.floor(n/100)]+' hundred'+(n%100?' '+numWords(n%100):''); return String(n); }
  function ordWords(n){ n=+n; const o = Object.entries(ORD).find(([,v])=>v===n); if(o) return o[0]; if(n>20 && n<100 && n%10){ const ow = Object.entries(ORD).find(([,v])=>v===n%10); return TENS[Math.floor(n/10)]+' '+(ow?ow[0]:numWords(n%10)+'th'); } return numWords(n)+'th'; }
  const CONTR = {"it's":"it is","that's":"that is","he's":"he is","she's":"she is","there's":"there is","what's":"what is","let's":"let us","i'm":"i am","i'll":"i will","i'd":"i would","you're":"you are","we're":"we are","they're":"they are","don't":"do not","doesn't":"does not","didn't":"did not","can't":"can not","cannot":"can not","won't":"will not","isn't":"is not","aren't":"are not"};
  // words that sound the same count as the same word
  const SAME = [['two','to','too'],['four','for'],['eight','ate'],['one','won'],['right','write'],['see','sea'],['their','there',"they're"],['new','knew'],['our','hour'],['by','buy','bye'],['no','know'],['red','read'],['week','weak'],['sun','son'],['piece','peace'],['meet','meat'],['whole','hole'],['wait','weight'],['tea','tee'],['hi','high'],['ok','okay'],['mum','mom'],['color','colour'],['math','maths'],['yo','yoyo'],['grey','gray'],['theatre','theater']];
  const canon = {}; SAME.forEach(g => g.forEach(w => canon[w] = g[0]));
  function words(text){
    let t = String(text).toLowerCase().replace(/[’‘`]/g,"'").replace(/(\d+)(st|nd|rd|th)\b/g,(m,n)=>' '+ordWords(n)+' ').replace(/\d+/g, n => ' '+numWords(n)+' ').replace(/-/g,' ');
    t = t.replace(/[a-z']+/g, w => CONTR[w] || w);
    return t.replace(/[^a-z' ]+/g,' ').split(/\s+/).map(w => w.replace(/^'+|'+$/g,'').replace(/'s$/,'s').replace(/'/g,'')).filter(Boolean).map(w => canon[w] || w);
  }
  // display tokens: keep original words, each mapped to its comparable word(s)
  function tokens(text){ return String(text).split(/(\s+)/).map(p => /^\s+$/.test(p) || !p ? {sp:p} : {raw:p, w:words(p)}); }
  function compare(target, heardList){
    const tw = []; target.forEach((t,i) => t.w && t.w.forEach(w => tw.push([w,i])));
    let best = null;
    for(const heard of heardList){
      const hw = words(heard);
      // longest common subsequence between target words and heard words
      const n = tw.length, m = hw.length, L = Array.from({length:n+1},()=>new Uint16Array(m+1));
      for(let i=n-1;i>=0;i--) for(let j=m-1;j>=0;j--) L[i][j] = tw[i][0]===hw[j] ? L[i+1][j+1]+1 : Math.max(L[i+1][j], L[i][j+1]);
      const okW = new Set(); let i=0,j=0;
      while(i<n && j<m){ if(tw[i][0]===hw[j]){ okW.add(i); i++; j++; } else if(L[i+1][j] >= L[i][j+1]) i++; else j++; }
      if(!best || okW.size > best.okW.size) best = {okW, heard};
    }
    const goodTok = new Set(), badTok = new Set();
    tw.forEach(([,ti],k) => (best && best.okW.has(k) ? goodTok : badTok).add(ti));
    badTok.forEach(t => goodTok.delete(t));   // a token with any missed part counts as missed
    const total = target.filter(t=>t.w && t.w.length).length;
    return {good: goodTok, bad: badTok, score: total ? (total - badTok.size)/total : 0, heard: best ? best.heard : ''};
  }

  // ---- speaking the model ----
  function enVoice(){
    const vs = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^en[-_]/i.test(v.lang));
    const q = v => (/natural|neural/i.test(v.name)?10:/online|enhanced|premium/i.test(v.name)?7:/google/i.test(v.name)?5:0) + (/en[-_]us/i.test(v.lang)?2:0);
    return vs.sort((a,b)=>q(b)-q(a))[0] || null;
  }
  function speak(t, rate){ if(!PronSay.play(t, {rate: (rate||0.9)/0.9, fail: () => deviceSpeak(t, rate)})) deviceSpeak(t, rate); }
  function deviceSpeak(t, rate){ if(!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); const v = enVoice(); if(v){u.voice=v;u.lang=v.lang;} else u.lang='en-US'; u.rate = rate||0.9; speechSynthesis.speak(u); }

  // ---- drawing ----
  const items = s => [...s.words.map(t=>['w',t]), ...s.phrases.map(t=>['p',t]), ...s.sentences.map(t=>['s',t])];
  const doneCount = s => Object.keys(done[s.ipa]||{}).length;
  function drawPicker(){
    const groups = ['Vowels','Diphthongs','Consonants'];
    $('soundPick').innerHTML = groups.map(g => `<div class="sg"><p class="sgh">${g}</p><div class="sgl">${SOUNDS.filter(x=>x.group===g).map(x => {
      const i = SOUNDS.indexOf(x), full = doneCount(x) >= 18;
      return `<button type="button" class="sbtn${full?' full':''}" data-s="${i}" aria-pressed="${x===cur}" title="${esc(x.key)}">/${esc(x.ipa)}/<small>${esc(x.key)}</small></button>`; }).join('')}</div></div>`).join('');
  }
  // IPA with the target sound highlighted (same symbols as the chart)
  const SYM = ['ɜːr','tʃ','dʒ','eɪ','aɪ','ɔɪ','aʊ','oʊ','iː','ɑː','ɔː','uː','ər'], VOW = 'iɪeæɑɔʊuʌəao';
  function ipaTokens(ipa){
    const out = []; let i = 0;
    while(i < ipa.length){
      const c = ipa[i]; if(c==='ˈ' || c==='ˌ'){ out.push([c, false]); i++; continue; }
      let m = SYM.find(x => ipa.startsWith(x, i)); const nx = ipa[i + (m||'').length];
      if(m && (m==='ər' || m==='ɜːr') && nx && VOW.includes(nx)) m = m==='ər' ? 'ə' : 'ɜː';   // r starts the next syllable
      if(!m) m = c; out.push([m, true]); i += m.length;
    }
    return out;
  }
  function ipaHTML(word, target){
    const ipa = (window.PRON_IPA||{})[word.toLowerCase()]; if(!ipa) return '';
    const t = target.replace(/g/g,'ɡ');
    return `<span class="wipa">/${ipaTokens(ipa).map(([x,ph]) => ph && x===t ? `<b>${esc(x)}</b>` : esc(x)).join('')}/</span>`;
  }
  function itemHTML(kind, text, idx){
    const toks = tokens(text), passed = (done[cur.ipa]||{})[idx];
    return `<div class="pitem${passed?' ok':''}" data-i="${idx}"><div class="prow"><span class="ptext">${toks.map((t,k)=> t.sp!==undefined ? t.sp : `<span class="tk" data-k="${k}">${esc(t.raw)}</span>`).join('')}${kind==='w' ? ipaHTML(text, cur.ipa) : ''}</span>
      <span class="pbtns"><button type="button" data-a="hear" title="Listen">🔊</button><button type="button" data-a="rec" title="Read aloud">🎤</button></span></div>
      <div class="pres">${passed ? '✅ Done' : ''}</div></div>`;
  }
  function drawSound(){
    const s = cur, list = items(s);
    const sec = (title, kind, from, n) => `<div class="pgh"><h3>${title}</h3></div><div class="${kind==='w'?'wgrid':''}" style="${kind==='w'?'':'display:grid;gap:8px'}">${list.slice(from, from+n).map((it,k)=>itemHTML(kind, it[1], from+k)).join('')}</div>`;
    $('soundHead').innerHTML = `<div class="shead"><span class="bigipa">/${esc(s.ipa)}/</span><div><b>as in “${esc(s.key)}”</b> <button class="btn ghost sm" type="button" id="hearKey">🔊</button>
        <p>${esc(s.tip)}</p><p class="pprog" id="pprog"></p></div></div>
      ${SR ? '' : '<p class="err">This browser cannot listen to your voice. Please use Google Chrome or Microsoft Edge (on a phone: Chrome).</p>'}`;
    $('soundBox').innerHTML = `${sec('Words', 'w', 0, 8)}${sec('Phrases', 'p', 8, 5)}${sec('Sentences', 's', 13, 5)}`;
    $('hearKey').onclick = () => speak(s.key, .8);
    progress();
  }
  function progress(){ const n = doneCount(cur); $('pprog').textContent = n ? `✓ ${n} / 18 done` + (n>=18 ? ' – great job! 🎉' : '') : ''; }
  $('soundPick').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if(!b) return; stopRec(); cur = SOUNDS[+b.dataset.s]; drawPicker(); drawSound(); });

  // ---- recording ----
  function stopRec(){ if(active){ const a = active; active = null; try{ a.rec.abort(); }catch(e){} if(a.vrec) a.vrec.cancel(); clearTimeout(a.timer); a.btn.classList.remove('rec'); a.btn.textContent = '🎤'; } }
  function record(box){
    if(!SR){ box.querySelector('.pres').innerHTML = 'Please use Google Chrome or Microsoft Edge.'; return; }
    PronSay.stop(); if(window.speechSynthesis) speechSynthesis.cancel();
    const btn = box.querySelector('[data-a=rec]');
    if(active && active.box === box){ active.rec.stop(); return; }
    stopRec();
    const idx = +box.dataset.i, text = items(cur)[idx][1], toks = tokens(text), heard = [];
    const rec = new SR(); rec.lang = 'en-US'; rec.continuous = false; rec.interimResults = false; rec.maxAlternatives = 5;
    const me = {rec, box, btn, timer: setTimeout(() => { try{ rec.stop(); }catch(e){} }, 12000)};
    // assigned? also record the voice for the teacher
    if(window.Assign && Assign.wants && Assign.wants('pron:' + cur.ipa)) me.vrec = Assign.recStart();
    active = me;
    btn.classList.add('rec'); btn.textContent = '⏹';
    box.querySelector('.pres').innerHTML = '<b>Listening…</b> read it now';
    box.querySelectorAll('.tk').forEach(t => t.classList.remove('good','bad'));
    rec.onresult = ev => { for(let i=ev.resultIndex;i<ev.results.length;i++){ const r = ev.results[i]; for(let a=0;a<r.length;a++){ if(heard[a]===undefined) heard[a]=''; heard[a] = (heard[a]+' '+r[a].transcript).trim(); } } };
    rec.onerror = ev => { me.err = ev.error; };
    rec.onend = () => {
      clearTimeout(me.timer); if(active === me) active = null;
      if(me.vrec){ const ipa = cur.ipa; me.vrec.stop().then(b => { if(b && heard.length) Assign.voice('pron:' + ipa, idx + 1, text, b, () => heard[0] || ''); }); if(me.err === 'audio-capture') me.vrec.disable(); }
      btn.classList.remove('rec'); btn.textContent = '🎤';
      const res = box.querySelector('.pres');
      if(!heard.length){
        res.innerHTML = me.err==='not-allowed' ? 'The microphone is blocked – allow it in the address bar and try again.'
          : me.err==='aborted' ? '' : 'I didn\'t hear anything – press 🎤 and read a little louder.';
        return;
      }
      const c = compare(toks, heard.filter(Boolean).slice(0,1));   // strict: only the app's first (most likely) guess
      box.querySelectorAll('.tk').forEach(t => { const k = +t.dataset.k; t.classList.toggle('good', c.good.has(k)); t.classList.toggle('bad', c.bad.has(k)); });
      const pct = Math.round(c.score*100);
      const msg = pct===100 ? '✅ <b>Excellent!</b>' : pct>=70 ? `👍 <b>${pct}%</b> – press 🔊, listen to the red word${c.bad.size>1?'s':''} and try again.` : `🔁 <b>${pct}%</b> – press 🔊 to listen first, then read slowly and clearly.`;
      res.innerHTML = msg + ` <span>· I heard: “${esc(c.heard)}”</span>`;
      if(pct===100){ markDone(cur.ipa, idx); box.classList.add('ok'); progress(); if(doneCount(cur)===18) drawPicker();
        window.Assign && Assign.report('pron:' + cur.ipa, doneCount(cur), 18); }
    };
    try{ rec.start(); }catch(e){ stopRec(); }
  }
  $('soundBox').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if(!b) return; const box = b.closest('.pitem');
    if(b.dataset.a==='hear'){ stopRec(); speak(items(cur)[+box.dataset.i][1]); }
    else record(box);
  });
  document.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => {
    document.querySelectorAll('[data-pt]').forEach(x => x.setAttribute('aria-pressed', x===b));
    $('pPractice').hidden = b.dataset.pt!=='practice'; $('pVideos').hidden = b.dataset.pt!=='videos'; $('pPairs').hidden = b.dataset.pt!=='pairs'; stopRec(); PronSay.stop();
  });
  drawPicker(); drawSound();
  // progress from another device arrived
  if(PS) PS.watch(() => { done = readDone(); drawPicker(); if(!active) drawSound(); else progress(); });
};
