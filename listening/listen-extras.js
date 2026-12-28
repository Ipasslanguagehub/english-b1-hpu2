// Puts the 📚 vocabulary and the ✍️ dictation on the Listening page (the same file on the L19·L20 site and on Roll and Speak).
//   const X = ListenExtras({who, peek, send})      who = "name|class" · peek = the teacher is looking (dictation open at once) · send(kind, test, label, score, total, answers, state), kind "lvocab" or "ldict"
//   X.draw({id, pid, title, done, nav, section, parts: [{script, items, audio, vocab, dict, text}]})   after the test is drawn and again after Submit
//       a part can also have done = this part is checked (its dictation opens before Submit); byPart = the page has a Check button for every part
//       id = test · pid = its name in listening-vocab.js · done = submitted · items = the 5 dictation phrases
//       nav, section, vocab, dict, text = the elements to fill (text = the full audioscript)
//       freeText = the transcript opens when the part is checked, without the dictation · showDict(k) = called before going to the dictation of part k
//   X.go('vocab' | 'dictation')  – homework links …#<test>/vocab and …#<test>/dictation
//   X.restore(id, dict)          – dictation work saved in the class sheet (state.dict); fills only the parts not started on this device
//   X.forget(id)                 – "Redo from the beginning"
(function(){
  const get = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } }, set = (k, v) => { try{ localStorage.setItem(k, v); }catch(e){} };
  const read = (k, d) => { try{ return JSON.parse(get(k)) || d; }catch(e){ return d; } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

  // the audioscript as plain paragraphs, without the marks that show where the answers are: "(1)", "(Q1)", underlined answers
  function clean(script){
    const d = document.createElement('div'); d.innerHTML = script.replace(/<br\s*\/?>/gi, ' ');
    return [...d.querySelectorAll('p')].map(p => {
      const head = p.querySelector('em') || /^\s*\d+\s*\./.test(p.textContent);   // a question or an instruction, not the recording
      const t = p.textContent.replace(/\s*\(?\bQ\s?\d+(\s*[-–&/,]\s*Q?\d+)*\)?\.?/g, '').replace(/\s*\(\d+\)/g, '').replace(/\s+/g, ' ').trim();
      if(!t || /^[-–—\s]+$/.test(t)) return '';
      if(head) return `<p><em>${esc(t)}</em></p>`;
      const m = t.match(/^([A-Z][\w .’'-]{0,24}):\s*(.*)$/);
      return m ? `<p><b>${esc(m[1])}:</b> ${esc(m[2])}</p>` : `<p>${esc(t)}</p>`; }).join('');
  }

  window.ListenExtras = function({who, peek, send}){
    const bankKey = 'rs_vocab_' + who, dictKey = id => 'rs_ldict_' + who + '_' + id;
    // ⭐ My words: the student's word bank (the same one as Speaking and the word games)
    const bank = () => read(bankKey, []);
    window.MyWords = {
      has: w => bank().some(x => norm(x.word) === norm(w)),
      add: words => {
        const b = bank(), fresh = words.filter(w => !b.some(x => norm(x.word) === norm(w.word)));
        fresh.forEach(w => b.unshift({id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), word: w.word, vi: w.vi, note: w.note, example: w.example, topic: w.topic, added: Date.now(), box: 1, due: Date.now(), right: 0, wrong: 0}));
        if(fresh.length){ const [name, cls] = who.split('|'), st = read('rs_student', {name, cls}); window.WordSync && st.cls ? WordSync.commit(st, b) : set(bankKey, JSON.stringify(b)); }
        return true;
      }};

    // plays only one short piece of the recording (🔊 in the dictation); pressing the same 🔊 again stops it
    let clip = null;
    function stopClip(){ if(!clip) return; const c = clip; clip = null; c.a.removeEventListener('timeupdate', c.tick); c.a.removeEventListener('pause', c.end); if(!c.a.paused) c.a.pause(); c.b.classList.remove('on'); }
    function playClip(a, from, to, b){
      const again = clip && clip.b === b; stopClip(); if(again || !a) return;
      window.ListenVocab && ListenVocab.stop(); a.pause();
      const c = clip = {a, b, tick: () => { if(a.currentTime >= to) stopClip(); }, end: () => { if(clip === c) stopClip(); }};
      const start = () => { if(clip !== c) return; a.currentTime = from;
        // a pause event from before this clip must not stop it, so listen for it only once the clip is playing
        a.play().then(() => { if(clip === c){ a.addEventListener('timeupdate', c.tick); a.addEventListener('pause', c.end); } }).catch(() => { if(clip === c) stopClip(); }); };
      b.classList.add('on');
      if(a.readyState >= 1) start(); else { a.addEventListener('loadedmetadata', start, {once: true}); a.preload = 'metadata'; a.load(); }
    }

    let T = null, st = {};
    const has = p => !!(window.ListenDictation && p.items && p.items.length);
    const ready = k => T.done || peek || !!T.parts[k].done, anyReady = () => T.parts.some((p, k) => ready(k));
    const checked = k => { const s = st[k] || {}; return !!(s.done || s.seen); };
    const save = () => set(dictKey(T.id), JSON.stringify(st));
    const topOf = el => { const s = el.closest('section') || el; window.scrollTo({top: s.getBoundingClientRect().top + window.scrollY - 10, behavior: 'smooth'}); };

    function nav(){
      if(!T.nav) return;
      const D = T.parts.map((p, k) => k).filter(k => has(T.parts[k])), n = D.filter(checked).length, R = anyReady(), todo = D.some(k => ready(k) && !checked(k));
      T.nav.innerHTML = `<nav class="lnav" aria-label="Go to">${T.parts.map((p, k) => `<button type="button" class="pill" data-xpart="${k}">Part ${k + 1}${T.byPart && (T.done || p.done) ? ' ✓' : ''}</button>`).join('')}${window.ListenVocab && ListenVocab.has(T.pid) ? '<button type="button" class="pill" data-x="vocab">📚 Vocabulary</button>' : ''}${D.length ? `<button type="button" class="pill${todo ? ' go' : ''}" data-x="dictation">✍️ Dictation${R ? ` · ${n}/${D.length} parts` : ' 🔒'}</button>` : ''}</nav>`;
      T.nav.onclick = e => { const p = e.target.closest('[data-xpart]'), x = e.target.closest('[data-x]'); if(p) topOf(T.parts[+p.dataset.xpart].vocab); else if(x) go(x.dataset.x); };
    }
    function text(k){
      const p = T.parts[k], open = ready(k) && (!has(p) || checked(k) || peek);
      if(T.freeText){ p.text.innerHTML = ready(k) ? `<div class="transcript"><h4>📜 Full transcript – Part ${k + 1}</h4>${p.script}</div>` : '<p class="locked">🔒 The answers, the dictation and the full transcript open after you check this part.</p>'; return; }
      p.text.innerHTML = open ? `<details class="script"><summary>📜 Audioscript – Part ${k + 1}</summary>${p.script}</details>`
        : ready(k) ? '<p class="locked">🔒 The full audioscript opens after you check the dictation.</p>'
        : `<p class="locked">🔒 The answers${has(p) ? ', the ✍️ listening dictation' : ''} and the audioscript open after you ${T.byPart ? 'check this part' : 'submit'}.</p>`;
    }
    function dictation(k){
      const p = T.parts[k]; if(!has(p)) return; if(!ready(k)){ p.dict.innerHTML = ''; return; }
      const id = T.id, s = st[k] = st[k] || {};
      ListenDictation.draw(p.dict, {test: T.title, part: k + 1, script: clean(p.script), items: p.items, st: s, save, stop: stopClip,
        play: (from, to, b) => playClip(p.audio, from, to, b),
        opened: () => { text(k); nav(); },
        report: () => { const all = T.parts.flatMap((x, i) => (st[i] || {}).answers || []); nav();
          send('ldict', id, 'Listening dictation · ' + T.title, all.filter(a => a.ok).length, T.parts.reduce((n, x) => n + (x.items || []).length, 0), all, {dict: st, u: Date.now()}); }});
    }

    // 📚 the whole word list + quiz, under the test
    const practice = () => { const id = T.id, title = T.title; return {id: T.pid, title, who: who + '_', report: (score, total, answers) => send('lvocab', id, 'Listening vocabulary · ' + title, score, total, answers)}; };
    function section(open){
      if(!T.section) return; const on = window.ListenVocab && ListenVocab.has(T.pid); T.section.hidden = !on; if(!on) return;
      T.section.innerHTML = `<section class="card lvsec">${open ? '<div data-xpage></div>' : '<h2>📚 Vocabulary</h2><p class="note" style="margin:0 0 10px">All the words and phrases of this test in one list, with sound, examples and a word quiz.</p><button type="button" class="btn" data-xopen>📚 Open the word list and quiz</button>'}</section>`;
      if(open) ListenVocab.page(T.section.querySelector('[data-xpage]'), practice());
      else T.section.querySelector('[data-xopen]').onclick = () => { section(true); topOf(T.section.firstElementChild); };
    }
    function go(what){
      if(!T) return;
      if(what === 'vocab'){ if(!T.section.querySelector('[data-xpage]')) section(true); topOf(T.section.firstElementChild); }
      else if(what === 'dictation'){
        const D = T.parts.map((p, k) => k).filter(k => has(T.parts[k])), O = D.filter(k => ready(k)), k = O.find(k => !checked(k)) ?? O[0];
        if(k !== undefined){ T.showDict && T.showDict(k); const el = T.parts[k].dict; window.scrollTo({top: el.getBoundingClientRect().top + window.scrollY - 10, behavior: 'smooth'}); }
        else { T.nav.querySelector('.hwnote') || T.nav.insertAdjacentHTML('beforeend', `<p class="hwnote">✍️ The listening dictation opens under each part after you ${T.byPart ? 'do that part and check it' : 'do this test and press Submit'}.</p>`); T.nav.scrollIntoView({block: 'start', behavior: 'smooth'}); }
      }
    }
    function draw(o){
      const same = T && T.id === o.id && T.parts[0].vocab === o.parts[0].vocab && T.parts[0].vocab.children.length;   // only Check or Submit was pressed: keep the vocabulary as it is
      stopClip(); window.ListenVocab && ListenVocab.stop(); T = o; st = read(dictKey(o.id), {});
      o.parts.forEach((p, k) => { if(!same){
          if(window.ListenVocab && ListenVocab.has(o.pid)) ListenVocab.box(p.vocab, practice(), k, {pause: () => p.audio.pause(), openAll: () => go('vocab')});
          p.audio.addEventListener('play', () => window.ListenVocab && ListenVocab.stop()); }
        dictation(k); text(k); });
      if(!same) section(false); nav();
    }
    const restore = (id, d) => { const s = read(dictKey(id), {}); let ch = false;
      Object.keys(d || {}).forEach(k => { const a = s[k] || {}, b = d[k]; if(!b || !b.done || a.done || a.seen || a.again || (a.v || []).some(v => String(v).trim())) return; s[k] = b; ch = true; });
      if(ch) set(dictKey(id), JSON.stringify(s)); return ch; };
    return {draw, go, restore, forget: id => { try{ localStorage.removeItem(dictKey(id)); }catch(e){} }};
  };
  window.ListenExtras.clean = clean;
})();
