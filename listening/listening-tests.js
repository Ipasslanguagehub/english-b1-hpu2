// The Listening tests (B1 Listening Tests 1-32 and A2 Listening Tests 1-44), adapted from the L19-L20 site's listening.html.
//   ListeningTests.open({el, id, user, best, onDone(score, total), hasWord(word), addWord({word, vi, example, topic})})
//   ListeningTests.stop()  – stops the vocabulary sound when the student leaves the test
// id = "b1-test-N" (listening-data.js) or "ket-test-N" (ket.js + ket/testNN.json). Answers are saved on this device for each student.
(function(){
  const FILES = ['listening-data.js', 'ket.js', 'listening-vocab.js', 'listening-dictation.js', 'listen-vocab.js', 'listen-dictation.js', 'listen-extras.js?v=2'];
  const LET = 'ABCDEFGH'.split('');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const store = {get(k){try{return localStorage.getItem(k)}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}}, del(k){try{localStorage.removeItem(k)}catch(e){}}};
  const nrm = s => String(s || '').toLowerCase().replace(/[.,!?'"’]/g, '').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  // KET gap fills are often times and prices: 4:20 = 4.20, £4 = 4, 10 am = 10am
  const tight = s => nrm(s).replace(/[\s:£$€]/g, '');
  const qnums = p => p.kind === 'gap' ? p.nums : p.items.map(i => i.no);

  // the data files are big, so they load only when the first test is opened
  let ready = null;
  function files(){
    return ready = ready || Promise.all(FILES.map(f => new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = 'listening/' + f; s.async = false; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(f)); };
      document.head.appendChild(s); }))).catch(e => { ready = null; throw e; });
  }
  async function getTest(id){
    await files();
    const n = id.split('-').pop();
    return id.startsWith('ket') ? KET.load(+n) : window.B1_LISTEN[n];
  }

  let now = 0;   // the newest open() call: an older test that loads late is not drawn
  async function open(o){
    const call = ++now, {el, id, user} = o;
    el.innerHTML = '<p class="intro" role="status">Loading the test… Đang tải bài nghe…</p>';
    let T;
    try { T = await getTest(id); if (!T) throw new Error('test not found'); }
    catch (e) {
      if (call !== now) return;
      el.innerHTML = '<p class="intro">The test could not be loaded. Check the internet and try again.</p><button type="button" class="btn">Try again</button>';
      el.querySelector('button').onclick = () => open(o); return;
    }
    if (call === now) run(T, o, el, id, user);
  }

  function run(T, o, el, id, user){
    const isKet = id.startsWith('ket'), num = id.split('-').pop(), name = (isKet ? 'A2' : 'B1') + ' Listening Test ' + num;
    const parts = T.parts, all = parts.flatMap(qnums), keys = {}; parts.forEach(p => p.answers.forEach(a => { keys[a.no] = a; }));
    // {d: {no: {ans}}, parts: [checked part numbers], view: {part number: 'dict' or 'text'}, end: {score, t}}
    const KEY = 'b1hpu2.listen.v1.' + user.toLowerCase() + '.' + id;
    let S; try { S = JSON.parse(store.get(KEY)); } catch (e) {} S = Object.assign({d: {}, parts: [], view: {}}, S);
    const save = () => store.set(KEY, JSON.stringify(S));
    const $ = s => el.querySelector(s), partEl = i => $(`[data-lp="${i}"]`);
    const isRight = no => { const a = (S.d[no] || {}).ans; return keys[no].key.split('|').some(z => nrm(z) === nrm(a) || (isKet && !!tight(a) && tight(z) === tight(a))); };
    const checked = i => S.parts.includes(i), right = nos => nos.filter(isRight).length;

    const X = ListenExtras({who: 'b1hpu2|' + user.toLowerCase(), peek: false, send(){}});
    window.MyWords = {has: o.hasWord, add: ws => { ws.forEach(o.addWord); return true; }};   // this site's own word bank

    const itemHTML = (p, it) => {
      const v = S.d[it.no] || {}, radio = i => `<input type="radio" name="lq${it.no}" data-no="${it.no}" value="${LET[i]}"${v.ans === LET[i] ? ' checked' : ''}>`;
      const field = it.pics
        ? `<div class="pics">${it.pics.map((src, i) => `<label>${radio(i)}<img src="${esc(src)}" alt="Picture ${LET[i]}" loading="lazy" referrerpolicy="no-referrer"><b>${LET[i]}</b></label>`).join('')}</div>`
        : `${it.pic ? `<img class="onepic" src="${esc(it.pic)}" alt="Picture with the places A, B and C" loading="lazy" referrerpolicy="no-referrer">` : ''}<div class="abc${it.pic || it.opts.length === 2 || p.kind === 'match' ? ' row' : ''}">${it.opts.map((x, i) => `<label>${radio(i)}<b>${LET[i]}</b>${it.pic ? '' : `<span>${esc(x)}</span>`}</label>`).join('')}</div>`;
      return `<div class="lq" data-q="${it.no}">${it.context ? `<p class="ctx">${esc(it.context)}</p>` : ''}<div class="lqh"><span class="lqn">${it.no}</span>${it.stem ? `<p class="stem">${esc(it.stem)}</p>` : ''}<span class="mark"></span></div>${field}<div class="explain"></div></div>`;
    };
    const gapHTML = p => `<div class="notes">${p.notes.replace(/\{(\d+)\}/g, (m, n) => `<span class="gapw" data-q="${n}"><span class="gn">${n}</span><input class="lgap" data-no="${n}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Answer ${n}" value="${esc((S.d[n] || {}).ans)}"><span class="mark"></span></span>`)}</div>${p.nums.map(n => `<div class="explain" data-x="${n}"></div>`).join('')}`;

    el.innerHTML = `<div class="ltest"><div class="lnavbox"></div><div class="lend" role="status"></div>
      ${parts.map((p, i) => `<section class="lpart" data-lp="${i}"><h3>${esc(p.title)} <small>${esc(p.qs)}</small></h3>
        <p class="instr">${p.instr}</p><div class="pgrid"><div class="pleft">
          <audio class="player" controls preload="none" src="${esc(p.audio)}"></audio>
          <div class="pbtns"><button type="button" class="btn ghost sm" data-skip="-5">⏪ 5 s</button><button type="button" class="btn ghost sm" data-skip="5">5 s ⏩</button>
          <label class="spd">Speed <select data-speed><option value="0.85">0.85×</option><option value="1" selected>1×</option><option value="1.15">1.15×</option></select></label></div></div>
        <div class="lvbox"></div><div class="pright">${p.kind === 'gap' ? gapHTML(p) : p.items.map(it => itemHTML(p, it)).join('')}</div></div>
        <div class="partbar"></div><div class="choose"></div><div class="dictbox"></div><div class="scriptbox savable"></div></section>`).join('')}
      <div class="lvall-box"></div>
      <div class="bar"><button type="button" class="btn" data-all-check>Check all parts</button><button type="button" class="btn ghost" data-redo>Redo from the beginning</button><span class="lmsg" role="status"></span></div>
      <p class="note">Recordings, pictures and questions: <a href="${esc(T.url)}" target="_blank" rel="noopener">englishpracticetest.net</a></p></div>`;
    const root = el.firstElementChild;

    function extras(){
      X.draw({id, pid: isKet ? 'ket-test' + num.padStart(2, '0') : 'b1-test' + num, title: name, done: false, byPart: true, freeText: true, showDict: i => view(i, 'dict'), nav: $('.lnavbox'), section: $('.lvall-box'),
        parts: parts.map((p, i) => { const q = c => partEl(i).querySelector(c);
          return {done: checked(i), script: p.script, items: p.dictation || (window.LISTENING_DICTATION || {})[num + '.' + (i + 1)], audio: q('audio.player'), vocab: q('.lvbox'), dict: q('.dictbox'), text: q('.scriptbox')}; })});
      parts.forEach((p, i) => view(i));
    }
    // after a part is checked the student chooses: the dictation or the full transcript
    function view(i, what){
      if (what) { S.view[i] = what; save(); }
      const box = partEl(i), v = checked(i) ? S.view[i] : '', has = !!box.querySelector('.dictbox').children.length;
      box.querySelector('.choose').innerHTML = !checked(i) ? '' : `<p>What would you like to do next? Bạn muốn làm gì tiếp theo?</p>${[['dict', '✍️ Do the dictation'], ['text', '📜 Show the full transcript']].filter(x => has || x[0] === 'text').map(([k, t]) => `<button type="button" class="btn${v === k ? '' : ' ghost'}" data-view="${k}" data-vi-part="${i}" aria-pressed="${v === k}">${t}</button>`).join('')}`;
      box.querySelector('.dictbox').hidden = v !== 'dict'; box.querySelector('.scriptbox').hidden = checked(i) && v !== 'text';
    }
    // ticks and crosses, the right answers, and the buttons under every part
    function marks(){
      parts.forEach((p, i) => {
        const box = partEl(i), on = checked(i), nos = qnums(p);
        box.classList.toggle('pchecked', on);
        box.querySelectorAll('.pright input').forEach(x => { x.disabled = on; });
        nos.forEach(no => {
          const q = box.querySelector(`[data-q="${no}"]`), k = keys[no], ok = on && isRight(no), m = q.querySelector('.mark'), x = q.querySelector('.explain') || box.querySelector(`[data-x="${no}"]`);
          m.textContent = !on ? '' : ok ? '✓' : '✗ ' + k.key.split('|')[0]; m.className = 'mark ' + (on ? ok ? 'ok' : 'no' : '');
          q.classList.toggle('right', ok); q.classList.toggle('wrong', on && !ok);
          x.innerHTML = on ? `<b>${no}. ${esc(k.key.split('|').join(' / ') + (k.text ? ' – ' + k.text : ''))}</b>${k.why ? ' – ' + esc(k.why) : ''}` : '';
        });
        box.querySelector('.partbar').innerHTML = on
          ? `<span>${esc(p.title)}: <b>${right(nos)} / ${nos.length}</b></span><button type="button" class="btn ghost sm" data-again="${i}">Do this part again</button>${i < parts.length - 1 ? `<button type="button" class="btn ghost sm" data-next="${i + 1}">Go to ${esc(parts[i + 1].title)}</button>` : ''}`
          : `<button type="button" class="btn" data-check="${i}">Check ${esc(p.title)}</button><span class="pmsg" role="status"></span>`;
      });
      $('.lend').innerHTML = S.end ? `You finished <b>${name}</b>: <b>${S.end.score} / ${all.length}</b>. Your answers are saved below.` : '';
      $('[data-all-check]').hidden = !!S.end;
    }
    // questions without an answer: marks them, goes to the first one, returns how many
    function missing(nos){
      root.querySelectorAll('.miss').forEach(x => x.classList.remove('miss'));
      const bad = nos.filter(no => {
        const none = !String((S.d[no] || {}).ans || '').trim();
        if (none) root.querySelector(`[data-q="${no}"]`).classList.add('miss');
        return none; });
      if (bad.length) root.querySelector(`[data-q="${bad[0]}"]`).scrollIntoView({behavior: 'smooth', block: 'center'});
      return bad.length;
    }
    const missText = n => `${n} question${n > 1 ? 's need' : ' needs'} an answer.`;
    function check(list, msg){
      const n = missing(list.flatMap(i => qnums(parts[i])));
      if (n) { msg.textContent = missText(n); return; }
      S.parts = [...new Set([...S.parts, ...list])].sort();
      if (S.parts.length === parts.length) { S.end = {score: right(all), t: Date.now()}; o.onDone(S.end.score, all.length); }
      save(); marks(); extras(); $('.lmsg').textContent = S.end ? `Your score: ${S.end.score} / ${all.length}` : '';
    }

    root.addEventListener('input', e => {
      const t = e.target, no = t.dataset.no; if (!no) return;
      S.d[no] = {ans: t.value};
      t.closest('[data-q]').classList.remove('miss'); save();
    });
    root.addEventListener('change', e => { if (e.target.matches('[data-speed]')) e.target.closest('.pleft').querySelector('audio').playbackRate = +e.target.value; });
    // one recording at a time
    root.addEventListener('play', e => root.querySelectorAll('audio.player').forEach(a => { if (a !== e.target) a.pause(); }), true);
    root.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
      if (D.skip) { const a = b.closest('.pleft').querySelector('audio'); a.currentTime = Math.max(0, Math.min(a.duration || 1e9, a.currentTime + +D.skip)); }
      else if (D.view) view(+D.viPart, D.view);
      else if (D.check) check([+D.check], b.parentElement.querySelector('.pmsg'));
      else if ('allCheck' in D) check(parts.map((p, i) => i).filter(i => !checked(i)), $('.lmsg'));
      else if (D.next) partEl(+D.next).scrollIntoView({behavior: 'smooth', block: 'start'});
      else if (D.again) {
        const i = +D.again; if (!confirm(`Do ${parts[i].title} again? Your answers in this part will be cleared. The other parts stay the same.`)) return;
        qnums(parts[i]).forEach(no => delete S.d[no]); S.parts = S.parts.filter(x => x !== i); delete S.view[i]; delete S.end; save();
        run(T, o, el, id, user); $(`[data-lp="${i}"]`).scrollIntoView({block: 'start'});
      } else if ('redo' in D) {
        if (!confirm(`Redo ${name} from the beginning? Your answers here will be cleared. Your best score stays.`)) return;
        store.del(KEY); X.forget(id); run(T, o, el, id, user); el.scrollIntoView({block: 'start'});
      }
    });
    marks(); extras();
  }
  window.ListeningTests = {open, stop(){ now++; if (window.ListenVocab) ListenVocab.stop(); }};
})();
