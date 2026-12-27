// Vocabulary for the Listening practices (words: listening-vocab.js, made by tools/make-listening-vocab.mjs).
//   ListenVocab.box(el, practice, part, opts)  – the clickable words under the audio player (one part)
//   ListenVocab.page(el, practice)             – the 📚 Vocabulary tab: every word of the test + word quiz
// practice = {id, title, who: student key, report(score, total, answers)}; who and report come from listen-extras.js.
(function(){
  const D = window.LISTENING_VOCAB; if(!D) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const get = w => { const x = D.words[w]; return x && {word: w, pos: x[0], ipa: x[1], vi: x[2], def: x[3], ex: x[4], gap: x[5]}; };
  const slug = w => w.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- sound: natural-voice recording, or the device's own voice when there is none ----------
  let au = null;
  function device(text){ try{ speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = .9; speechSynthesis.speak(u); }catch(e){} }
  function stop(){ if(au){ au.pause(); au = null; } try{ speechSynthesis.cancel(); }catch(e){} }
  function hear(w, example){
    stop(); const x = get(w); if(!x) return; const text = example ? x.ex : w;
    const a = au = new Audio('https://ipasslanguagehub.github.io/ielts-class/audio/lvocab/' + slug(w) + (example ? '-x' : '') + '.mp3'); let done = false;
    const fall = () => { if(!done && au === a){ done = true; device(text); } };
    a.addEventListener('error', fall); a.play().catch(e => { if(e && e.name !== 'AbortError') fall(); });
  }

  // ---------- 🇻🇳 the Vietnamese meaning stays hidden until the student clicks the flag (read the explanation and example first) ----------
  const flag = x => `<button type="button" class="lvflag" data-vi="${esc(x.vi)}" aria-expanded="false" title="Show the Vietnamese meaning" aria-label="Show the Vietnamese meaning">🇻🇳</button>`;
  function onFlag(e){
    const b = e.target.closest('[data-vi]'); if(!b) return false;
    const on = b.getAttribute('aria-expanded') !== 'true', t = (on ? 'Hide' : 'Show') + ' the Vietnamese meaning';
    b.setAttribute('aria-expanded', on); b.title = t; on ? b.removeAttribute('aria-label') : b.setAttribute('aria-label', t);
    b.innerHTML = '🇻🇳' + (on ? ` <span class="lvvi" lang="vi">${esc(b.dataset.vi)}</span>` : ''); return true;
  }

  // ---------- ★ My words (the student's word bank; MyWords is in listen-extras.js) ----------
  const saved = w => !!(window.MyWords && MyWords.has(w));
  function save(words, topic){ return window.MyWords ? MyWords.add(words.map(get).filter(Boolean).map(x => ({word: x.word, vi: x.vi, note: x.def, example: x.ex, topic: 'Listening · ' + topic}))) : false; }
  const saveBtn = w => `<button type="button" class="btn ghost sm lvsave${saved(w) ? ' on' : ''}" data-save="${esc(w)}">${saved(w) ? '★ Saved' : '☆ Save to My words'}</button>`;
  // after saving: every ☆ of a saved word becomes ★
  function marks(el){ el.querySelectorAll('[data-save]').forEach(b => { const on = saved(b.dataset.save); b.classList.toggle('on', on); b.textContent = on ? '★ Saved' : b.dataset.short ? '☆ Save' : '☆ Save to My words'; });
    el.querySelectorAll('[data-saveall]').forEach(b => { const ws = b.dataset.saveall.split('|'), n = ws.filter(w => !saved(w)).length; b.disabled = !n; b.textContent = n ? `☆ Save all ${n === ws.length ? ws.length : n + ' more'} words` : '★ All saved in My words'; });
    el.querySelectorAll('.lvchip').forEach(c => c.classList.toggle('saved', saved(c.dataset.w))); }
  function onSave(e, el, topic){
    const b = e.target.closest('[data-save]'), all = e.target.closest('[data-saveall]'); if(!b && !all) return false;
    if(b ? !saved(b.dataset.save) : true) save(b ? [b.dataset.save] : all.dataset.saveall.split('|'), topic);
    marks(el); return true;
  }

  // ---------- the box beside one part ----------
  function box(el, p, k, o){
    const part = (D.practices[p.id] || [])[k]; if(!part) return;
    const [ins, phrases] = part, all = ins.concat(phrases), open = new Set(); let cur = -1;
    const chips = (ws, from) => `<div class="lvchips">${ws.map((w, i) => `<button type="button" class="lvchip" data-i="${from + i}" data-w="${esc(w)}" aria-expanded="false">${esc(w)}</button>`).join('')}</div>`;
    el.innerHTML = `<details class="lvoc"${window.innerWidth > 860 ? ' open' : ''}><summary>📚 Vocabulary <span class="note">· ${ins.length ? ins.length + ' words + ' : ''}${phrases.length} phrases</span></summary>
      <p class="note lvtip">Click a word or phrase to learn it. Read the explanation and the example first. Still not sure? Click 🇻🇳.</p>
      ${ins.length ? `<h4>🎧 Words</h4>${chips(ins, 0)}` : ''}
      ${phrases.length ? `<h4>💬 Phrases and expressions</h4>${chips(phrases, ins.length)}` : ''}
      <div class="lvcard" aria-live="polite" hidden></div>
      <div class="lvfoot"><button type="button" class="btn ghost sm" data-saveall="${esc(all.join('|'))}"></button><button type="button" class="btn ghost sm" data-all>📚 All words + quiz</button></div></details>`;
    const card = el.querySelector('.lvcard');
    const show = i => {
      cur = (i + all.length) % all.length; const w = all[cur], x = get(w); open.add(cur);
      el.querySelectorAll('.lvchip').forEach(c => { const n = +c.dataset.i; c.classList.toggle('seen', open.has(n)); c.classList.toggle('on', n === cur); c.setAttribute('aria-expanded', n === cur); });
      card.hidden = false;
      card.innerHTML = `<div class="lvhead"><b class="lvw">${esc(w)}</b> <span class="lvipa">${esc(x.ipa)}</span> <i class="note">${esc(x.pos)}</i> <button type="button" class="btn ghost sm" data-hear title="Listen to the word" aria-label="Listen to ${esc(w)}">🔊</button></div>
        <p>${esc(x.def)}</p>
        <p class="lvex">“${esc(x.ex)}” <button type="button" class="btn ghost sm" data-hearx title="Listen to the example" aria-label="Listen to the example">🔊</button></p>
        <p>${flag(x)}</p>
        <div class="lvnav">${saveBtn(w)}<span><button type="button" class="btn ghost sm" data-go="-1" aria-label="Previous word">‹</button> <span class="note">${cur + 1} / ${all.length}</span> <button type="button" class="btn ghost sm" data-go="1" aria-label="Next word">›</button></span></div>`;
      o.pause(); hear(w);
      card.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    };
    el.onclick = e => {
      if(onFlag(e) || onSave(e, el, p.title)) return;
      const c = e.target.closest('.lvchip'), g = e.target.closest('[data-go]');
      if(c) show(+c.dataset.i); else if(g) show(cur + +g.dataset.go);
      else if(e.target.closest('[data-hear]')){ o.pause(); hear(all[cur]); } else if(e.target.closest('[data-hearx]')){ o.pause(); hear(all[cur], true); }
      else if(e.target.closest('[data-all]')) o.openAll();
    };
    marks(el);
  }

  // ---------- 📚 Vocabulary tab: the whole list + quiz ----------
  const QUIZ = 20, KEY = 'lv_learned_v1_';
  const learned = id => { try{ return new Set(JSON.parse(localStorage.getItem(KEY + id) || '[]')); }catch(e){ return new Set(); } };
  function page(el, p){
    const parts = D.practices[p.id]; if(!parts) return;
    // every word once, under the first part that has it
    const seen = new Set(), rows = parts.map(([a, b]) => [a, b].map(ws => ws.filter(w => !seen.has(w) && seen.add(w)))), all = [...seen], many = parts.length > 1;
    let part = -1;
    const row = w => { const x = get(w); return `<li class="lvrow"><button type="button" class="btn ghost sm" data-h="${esc(w)}" aria-label="Listen to ${esc(w)}">🔊</button>
      <div><b class="lvw">${esc(w)}</b> <span class="lvipa">${esc(x.ipa)}</span> <i class="note">${esc(x.pos)}</i><br>${esc(x.def)}<br><span class="lvex">“${esc(x.ex)}” <button type="button" class="lvmini" data-hx="${esc(w)}" aria-label="Listen to the example">🔊</button></span><br>${flag(x)}</div>
      <button type="button" class="btn ghost sm lvsave" data-short="1" data-save="${esc(w)}"></button></li>`; };
    function list(){
      stop();
      const shown = rows.map((r, k) => [r, k]).filter(([, k]) => part < 0 || k === part), ws = shown.flatMap(([r]) => r.flat());
      el.innerHTML = `<div class="lvall"><div class="lvbar"><div><h3 class="colh" style="margin:0">📚 ${many ? 'All the words and phrases in this test' : 'All the words and phrases'}</h3><p class="note" style="margin:2px 0 0">${all.length} words and phrases${many ? ' from all ' + parts.length + ' parts' : ''}. 🎧 = words · 💬 = phrases and expressions · 🇻🇳 = click to see the Vietnamese meaning.</p></div>
          <div class="lvbtns"><button type="button" class="btn" data-quiz>🎯 Word quiz (${Math.min(QUIZ, all.length)} questions)</button><button type="button" class="btn ghost" data-saveall="${esc(ws.join('|'))}"></button></div></div>
        ${many ? `<div class="lvfilter" role="group" aria-label="Choose a part">${['All parts', ...rows.map((r, k) => 'Part ' + (k + 1))].map((t, i) => `<button type="button" class="lvf${i - 1 === part ? ' on' : ''}" data-f="${i - 1}" aria-pressed="${i - 1 === part}">${t}</button>`).join('')}</div>` : ''}
        ${shown.map(([[a, b], k]) => `${many ? `<h4 class="lvpart">Part ${k + 1}</h4>` : ''}${a.length ? `<h5>🎧 Words</h5><ul class="lvlist">${a.map(row).join('')}</ul>` : ''}${b.length ? `<h5>💬 Phrases and expressions</h5><ul class="lvlist">${b.map(row).join('')}</ul>` : ''}`).join('')}</div>`;
      marks(el);
    }
    // quiz: words not answered correctly before come first; 3 kinds of question in turn
    function quiz(){
      stop(); const L = learned((p.who || '') + p.id), ws = shuffle(all.filter(w => !L.has(w))).concat(shuffle(all.filter(w => L.has(w)))).slice(0, QUIZ);
      const Q = shuffle(ws).map((w, i) => { const x = get(w), kind = ['def', 'gap', 'say'][i % 3];
        const others = shuffle(all.filter(o => o !== w && get(o).vi !== x.vi && get(o).def !== x.def)), same = others.filter(o => get(o).pos === x.pos), pick = [...new Set([...same, ...others])].slice(0, 3);
        return {w, x, kind, opts: shuffle([w, ...pick]), a: null}; });
      let i = 0;
      const gap = x => { if(x.gap) return x.gap.reduce((t, g) => t.replace(g, '_____'), x.ex);
        const at = x.ex.toLowerCase().indexOf(x.word.toLowerCase()); return at < 0 ? x.ex : x.ex.slice(0, at) + '_____' + x.ex.slice(at + x.word.length); };
      const ask = q => q.kind === 'def' ? 'Which word means: ' + q.x.def + '?' : q.kind === 'gap' ? gap(q.x) : 'Listen: what does the word mean?';
      const label = (q, o) => q.kind === 'say' ? get(o).def : o;
      function draw(){
        const q = Q[i];
        el.innerHTML = `<div class="lvquiz"><div class="lvbar"><button type="button" class="btn ghost sm" data-list>← Word list</button><span class="note">Question ${i + 1} / ${Q.length} · ✓ ${Q.filter(z => z.a === z.w).length}</span></div>
          <div class="lvprog"><span style="width:${i / Q.length * 100}%"></span></div>
          <div class="lvq">${q.kind === 'def' ? `<p class="note">Which word or phrase is it?</p><p class="lvask">${esc(q.x.def)}</p>` : q.kind === 'gap' ? `<p class="note">Choose the missing word or phrase.</p><p class="lvask">${esc(gap(q.x))}</p><p>${flag(q.x)}</p>` : `<p class="note">Listen. What does the word mean?</p><p class="lvask"><button type="button" class="btn" data-h="${esc(q.w)}">🔊 Listen again</button></p>`}</div>
          <div class="lvopts">${q.opts.map(o => `<button type="button" class="lopt" data-o="${esc(o)}">${esc(label(q, o))}</button>`).join('')}</div><div class="lvfb" aria-live="polite"></div></div>`;
        if(q.kind === 'say') hear(q.w);
      }
      function answer(o){
        const q = Q[i]; if(q.a !== null) return; q.a = o; const ok = o === q.w;
        el.querySelectorAll('.lopt').forEach(b => { b.disabled = true; if(b.dataset.o === q.w) b.classList.add('lvok'); else if(b.dataset.o === o) b.classList.add('lvno'); });
        el.querySelector('.lvfb').innerHTML = `<p>${ok ? '✅ <b>Correct!</b>' : '❌ <b>Not quite.</b>'} <b class="lvw">${esc(q.w)}</b> <span class="lvipa">${esc(q.x.ipa)}</span> = ${esc(q.x.def)}<br><span class="lvex">“${esc(q.x.ex)}”</span><br>${flag(q.x)}</p><button type="button" class="btn" data-next>${i + 1 < Q.length ? 'Next ›' : 'See my score'}</button>`;
        if(ok) L.add(q.w); else L.delete(q.w);
        try{ localStorage.setItem(KEY + (p.who || '') + p.id, JSON.stringify([...L])); }catch(e){}
        if(q.kind !== 'say') hear(q.w); el.querySelector('[data-next]').focus({preventScroll: true});
      }
      function end(){
        stop(); const bad = Q.filter(q => q.a !== q.w), right = Q.length - bad.length;
        el.innerHTML = `<div class="lvquiz"><h3 class="colh">${right === Q.length ? '🎉' : '🎯'} Your score: ${right} / ${Q.length}</h3><p class="note">${all.filter(w => L.has(w)).length} of ${all.length} words learned so far.</p>
          ${bad.length ? `<h4>Learn these words again</h4><ul class="lvlist">${bad.map(q => row(q.w)).join('')}</ul>` : ''}
          <div class="lvbtns">${bad.length ? `<button type="button" class="btn ghost" data-saveall="${esc(bad.map(q => q.w).join('|'))}"></button>` : ''}<button type="button" class="btn" data-quiz>🎯 New quiz</button><button type="button" class="btn ghost" data-list>← Word list</button></div></div>`;
        marks(el);
        p.report && p.report(right, Q.length, Q.map((q, n) => ({q: n + 1, s: ask(q) + (q.kind === 'say' ? ' “' + q.w + '”' : ''), a: label(q, q.a), ok: q.a === q.w, c: label(q, q.w)})));
      }
      el._quiz = {answer, next: () => { i++; i < Q.length ? draw() : end(); }};
      draw();
    }
    el.onclick = e => {
      if(onFlag(e) || onSave(e, el, p.title)) return;
      const t = s => e.target.closest(s); let b;
      if(b = t('[data-h]')) hear(b.dataset.h); else if(b = t('[data-hx]')) hear(b.dataset.hx, true);
      else if(b = t('[data-f]')){ part = +b.dataset.f; list(); }
      else if(t('[data-quiz]')) quiz(); else if(t('[data-list]')) list();
      else if(b = t('[data-o]')) el._quiz.answer(b.dataset.o); else if(t('[data-next]')) el._quiz.next();
    };
    list();
  }
  window.ListenVocab = {box, page, stop, has: id => !!D.practices[id]};
})();
