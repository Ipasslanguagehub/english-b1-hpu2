// Listening dictation: after a part is checked (or the whole test is submitted), its audioscript is shown with
// 5 gaps (connected speech / useful expressions). Students listen, type, check, and then learn from the key.
//   ListenDictation.draw(el, o)  – o = {test, part, script, items, st, save, report, play(from, to), stop}
// Phrases, meanings and times: listening-dictation.js / ket/testNN.json (made by tools/make-listening-dictation.py). Used through listen-extras.js.
(function(){
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const words = s => String(s || '').toLowerCase().replace(/[’'‘`]/g, '').replace(/[^a-z0-9£$%.]+/g, ' ').replace(/\.(?!\d)/g, ' ').trim().split(/\s+/).filter(Boolean);
  const same = (a, b) => words(a).join(' ') === words(b).join(' ');
  // which words of the phrase did the student write? (longest common subsequence, so one missing word doesn't spoil the rest)
  function heard(phrase, typed){
    const P = phrase.split(/\s+/), a = P.map(w => words(w).join('')), b = words(typed), n = a.length, m = b.length;
    const T = Array.from({length: n + 1}, () => new Array(m + 1).fill(0));
    for(let i = n - 1; i >= 0; i--) for(let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i+1][j+1] + 1 : Math.max(T[i+1][j], T[i][j+1]);
    const ok = new Array(n).fill(false); let i = 0, j = 0;
    while(i < n && j < m){ if(a[i] === b[j]){ ok[i] = true; i++; j++; } else if(T[i+1][j] >= T[i][j+1]) i++; else j++; }
    return P.map((w, k) => ({w, ok: ok[k]}));
  }

  // the audioscript with a <span class="ldgap"> where each phrase is; returns the phrases found
  function gaps(box, script, items){
    box.innerHTML = script;
    box.querySelectorAll('strong').forEach(s => { if(/^\s*\(\d+\)\s*$/.test(s.textContent)) s.remove(); });      // (1) = where the answer is
    box.querySelectorAll('u').forEach(u => u.replaceWith(...u.childNodes));
    box.normalize();
    const paras = [...box.querySelectorAll('p')].filter(p => !p.querySelector('em') && !/^\s*\d+\s*\./.test(p.textContent));
    items.forEach((it, i) => {
      const re = new RegExp("(^|[^\\w'’])(" + it.p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]").replace(/ /g, '\\s+') + ")(?![\\w'’])");
      for(const p of paras){
        const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); let t;
        while(t = w.nextNode()){
          if(t.parentElement.closest('.ldgap')) continue;
          const m = re.exec(t.data); if(!m) continue;
          const mid = t.splitText(m.index + m[1].length); mid.splitText(m[2].length);
          const g = document.createElement('span'); g.className = 'ldgap'; g.dataset.i = i; mid.replaceWith(g); return;
        }
      }
    });
    return items.filter((x, i) => box.querySelector(`.ldgap[data-i="${i}"]`)).length;
  }

  function draw(el, o){
    const {items, st} = o, N = items.length;
    // the phrases of this part were changed since the student last typed here: start with empty gaps (the last score stays)
    const sig = items.map(x => x.p).join('|');
    if(st.p !== sig){ if(st.p || st.v){ delete st.v; delete st.done; delete st.key; delete st.seen; } st.p = sig; }
    st.v = st.v || items.map(() => '');
    const right = () => items.filter((x, i) => same(x.p, st.v[i])).length;
    el.innerHTML = `<section class="ldict" aria-label="Listening dictation">
      <h3>✍️ Listening dictation – Part ${o.part}</h3>
      <p class="note">These ${N} phrases are easy to miss: the words join together or the expression may be new. Press 🔊 to hear the sentence again, as many times as you like, and write exactly what you hear. Then press Check.</p>
      <div class="ldscript kscript"></div>
      <div class="row"><button type="button" class="btn" data-ldcheck>✔ Check dictation</button><button type="button" class="btn ghost" data-ldkey hidden>🔑 See the key</button><button type="button" class="btn ghost" data-ldagain>↺ Start again</button><span class="score" data-ldscore role="status"></span></div>
      <div class="ldkey" hidden></div></section>`;
    const box = el.querySelector('.ldscript'), keyBox = el.querySelector('.ldkey'), score = el.querySelector('[data-ldscore]'), keyBtn = el.querySelector('[data-ldkey]');
    gaps(box, o.script, items);
    const hearBtn = (i, t) => `<button type="button" class="ldhear" data-ldhear="${i}" title="Listen to this part of the recording" aria-label="Listen to phrase ${i + 1}">🔊${t || ''}</button>`;
    box.querySelectorAll('.ldgap').forEach(g => { const i = +g.dataset.i, n = items[i].p.split(/\s+/).length;
      g.innerHTML = `<b class="ldn">${i + 1}</b>${hearBtn(i)}<input type="text" class="ldin" data-i="${i}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" style="width:${Math.max(9, Math.min(56, items[i].p.length + 5))}ch" placeholder="${n} words" aria-label="Phrase ${i + 1}, ${n} words"><span class="ldfb" aria-live="polite"></span>`;
      g.querySelector('input').value = st.v[i] || ''; });
    const input = i => box.querySelector(`.ldin[data-i="${i}"]`);

    // ✓ / which words are right (the missing words stay hidden until the student opens the key)
    function marks(){
      items.forEach((x, i) => { const inp = input(i); if(!inp) return; const g = inp.closest('.ldgap'), ok = same(x.p, st.v[i]), fb = g.querySelector('.ldfb');
        g.classList.toggle('ok', ok); g.classList.toggle('no', !ok);
        const h = heard(x.p, st.v[i]);
        fb.innerHTML = ok ? '✓' : st.key ? `→ <b>${esc(x.p)}</b>` : h.some(y => y.ok) ? '✗ ' + h.map(y => y.ok ? esc(y.w) : '___').join(' ') : '✗ listen again'; });
      const r = right(); score.textContent = `${r} / ${N}` + (r === N ? ' 🎉' : st.key ? '' : ' – listen again, or open the key'); keyBtn.hidden = !!st.key || r === N;
    }
    function showKey(){
      keyBox.hidden = false;
      keyBox.innerHTML = `<h4>🔑 Key – listen again and learn</h4><ol>${items.map((x, i) => { const ok = same(x.p, st.v[i]);
        return `<li><div class="ldrow">${hearBtn(i)}<b class="ldp">${esc(x.p)}</b> <span class="ldvi">🇻🇳 ${esc(x.vi)}</span><button type="button" class="btn ghost sm" data-ldsave="${i}"></button></div>
          <p class="ldsay">👂 <span>${esc(x.say)}</span>${x.tip ? ` <span class="note">· ${esc(x.tip)}</span>` : ''}</p>${ok ? '' : `<p class="note">You wrote: ${st.v[i].trim() ? esc(st.v[i]) : '(nothing)'}</p>`}</li>`; }).join('')}</ol>
        <p class="note"><b>‿</b> = the words often join together · <b>(t) (d) (h)</b> = often not heard clearly · /ə/ = weak, very short sound. Say each phrase aloud two or three times with the recording.</p>`;
      saved(); box.querySelectorAll('.ldin').forEach(i => i.readOnly = true); el.querySelector('[data-ldcheck]').disabled = true;
    }
    const has = i => !!(window.MyWords && MyWords.has(items[i].p));
    const saved = () => keyBox.querySelectorAll('[data-ldsave]').forEach(b => { const on = has(+b.dataset.ldsave); b.textContent = on ? '★ Saved' : '☆ Save to My words'; b.hidden = !window.MyWords; });

    if(st.done){ marks(); if(st.key || right() === N) showKey(); }
    box.oninput = e => { const inp = e.target.closest('.ldin'); if(!inp) return; st.v[+inp.dataset.i] = inp.value; const g = inp.closest('.ldgap'); g.classList.remove('ok', 'no'); g.querySelector('.ldfb').textContent = ''; o.save(); };
    box.onkeydown = e => { const inp = e.target.closest('.ldin'); if(!inp || e.key !== 'Enter') return; e.preventDefault(); const all = [...box.querySelectorAll('.ldin')], n = all[all.indexOf(inp) + 1]; n ? n.focus() : check(); };
    function check(){
      if(st.key) return;
      if(!st.v.some(v => String(v).trim())){ score.textContent = '✍️ Listen and write something first.'; const f = box.querySelector('.ldin'); f && f.focus(); return; }
      const first = !st.done; st.done = true; marks(); const r = right();
      // after the key was opened once, new tries are only practice: the teacher sees what the student heard without help
      if(!st.seen){ st.score = r; st.answers = items.map((x, i) => ({q: o.part + '.' + (i + 1), s: 'Dictation, Part ' + o.part + ' (' + x.vi + ')', a: st.v[i], ok: same(x.p, st.v[i]), c: x.p})); }
      if(r === N) showKey();
      o.save(); if(!st.seen) o.report(); if(first) o.opened();
    }
    el.onclick = e => {
      const t = s => e.target.closest(s); let b;
      if(b = t('[data-ldhear]')){ const [from, to] = items[+b.dataset.ldhear].t; o.play(from, to, b); }
      else if(t('[data-ldcheck]')) check();
      else if(t('[data-ldkey]')){ st.key = st.seen = true; o.save(); marks(); showKey(); keyBox.scrollIntoView({block: 'nearest', behavior: 'smooth'}); }
      else if(t('[data-ldagain]')){ o.stop(); st.v = items.map(() => ''); delete st.done; delete st.key; st.again = 1; o.save(); draw(el, o); }
      else if(b = t('[data-ldsave]')){ const i = +b.dataset.ldsave, x = items[i];
        if(!has(i) && window.MyWords) MyWords.add([{word: x.p, vi: x.vi, note: x.say, example: '', topic: 'Listening dictation · ' + o.test}]); saved(); }
    };
  }
  window.ListenDictation = {draw, gaps};
})();
