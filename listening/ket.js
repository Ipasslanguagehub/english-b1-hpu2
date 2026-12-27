// New KET Listening tests: 44 full A2 Key tests (5 parts, 25 questions), copied from the ieltsmsdung082026 site.
// Questions, keys and audioscripts are in listening/ket/testNN.json and load only when a test is opened;
// recordings and pictures load from englishpracticetest.net.
// KET.load(n) returns a test in the same shape as window.B1_LISTEN[n] (see listening-data.js), used by listening-tests.js.
(function(){
  const LET = 'ABCDEFGH', cache = {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // explanations start with the answer ("B. The girl says…", "C dentist. Lucas says…"): cut it, the page shows the answer already
  function whyText(q, answers){
    const w = String(q.why || '');
    for(const a of answers.filter(Boolean)) if(w.toLowerCase().startsWith(a.toLowerCase() + '. ')) return w.slice(a.length + 2).trim();
    // "4/four. …", "coat(s). …"
    const lead = w.split('. ')[0], ok = answers.filter(Boolean).map(a => a.toLowerCase());
    if(lead.length < w.length && lead.split('/').every(x => ok.includes(x.trim().toLowerCase().replace(/\(s\)$/, '')))) return w.slice(lead.length + 2).trim();
    return w;
  }
  function convert(T){
    return {url: T.url, parts: T.parts.map(P => {
      const Q = P.questions, gap = Q.every(q => q.acc), kind = gap ? 'gap' : P.bank ? 'match' : Q[0].pics ? 'pic' : 'abc';
      const out = {title: 'Part ' + P.n, qs: `Questions ${Q[0].n}–${Q[Q.length - 1].n}`, kind, audio: P.audio, script: P.script, dictation: P.dictation,
        instr: [P.intro, P.instr, P.example].filter(Boolean).map(esc).join('<br>')};
      if(gap){
        let k = 0;   // {1}…{5} in the rows are the 1st…5th gap of the part
        out.nums = Q.map(q => q.n);
        out.notes = (P.title ? `<h3>${esc(P.title)}</h3>` : '') + P.rows.map(([a, b]) => `<p><b>${esc(a)}</b> ${esc(b).replace(/\{\d+\}/g, () => `{${Q[k++].n}}`)}</p>`).join('');
      } else out.items = Q.map(q => ({no: q.n, stem: q.q, ...(q.context ? {context: q.context} : {}), ...(q.pics ? {pics: q.pics} : {opts: P.bank || q.opts})}));
      out.answers = Q.map(q => {
        if(gap) return {no: q.n, key: q.acc.join('|'), why: whyText(q, q.acc)};
        const L = LET[q.a], text = q.pics ? '' : (P.bank || q.opts)[q.a];
        return {no: q.n, key: L, text, why: whyText(q, [L + ' ' + text, L])};
      });
      return out;
    })};
  }
  window.KET = {
    folder: 'New KET Listening tests',
    ids: Array.from({length: 44}, (_, i) => i + 1),
    load(n){
      if(!cache[n]) cache[n] = fetch(`listening/ket/test${String(n).padStart(2, '0')}.json`)
        .then(r => { if(!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(convert)
        .catch(e => { delete cache[n]; throw e; });
      return cache[n];
    }
  };
})();
