// Reads the Pronunciation texts aloud with recordings (audio/say/<name>.mp3) instead of the device's own computer voice,
// which is silent on some computers and phones (no English voice installed). Adapted from the ielts-class (L19 · L20) site.
// say-list.js (window.SAY_LIST) names the recordings there are; for any other text the page still uses the computer voice.
window.PronSay = (function(){
  const clean = t => String(t == null ? '' : t).replace(/[“”"]/g, '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
  // file name = cyrb53 hash of the text
  function name(t){
    let a = 0xdeadbeef, b = 0x41c6ce57; const s = clean(t);
    for(let i = 0; i < s.length; i++){ const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
  }
  let set = null, el = null, now = null;
  const has = t => { set = set || new Set((window.SAY_LIST || '').split(' ')); return !!clean(t) && set.has(name(t)); };
  function stop(){ const n = now; now = null; if(el) el.pause(); if(n && n.end) n.end(); }
  // Plays the recording and returns true, or returns false when there is none.
  // o: {rate: 1 = normal speed, end: called once when it stops for any reason, fail: called when the file can't be played}
  function play(t, o){
    stop(); if(!has(t)) return false;
    try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){}
    el = el || new Audio();   // one player for everything: once a tap has started it, phones let it play again by itself
    const me = now = o || {};
    const bad = () => { if(now === me){ stop(); if(me.fail) me.fail(); } };
    el.onended = () => { if(now === me) stop(); };
    el.onerror = bad;
    el.src = 'audio/say/' + name(t) + '.mp3';
    el.defaultPlaybackRate = el.playbackRate = me.rate || 1;
    const p = el.play();
    // NotAllowedError = the phone wants a tap first: the student presses the button again
    if(p) p.catch(e => { if(e && e.name === 'NotAllowedError'){ if(now === me) stop(); } else if(!e || e.name !== 'AbortError') bad(); });
    return true;
  }
  return {clean, name, has, play, stop, playing: () => !!now};
})();
