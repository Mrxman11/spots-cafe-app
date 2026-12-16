/* How Hopper picks your café friend when the AI isn't choosing (and as a check on it).
   Every answer adds points to one or more friends; the most points wins.
   - The first question ("what brings you to cafés?") is worth 2 per pick, shared out when several are picked
     (1 pick = 2, 2 picks = 1.4 each, 3 picks = 1.2 each), so it no longer decides everything on its own.
   - Must-haves, noise and vibe are shared out the same way, so picking lots of chips doesn't stack points.
   - Words people typed add a bonus.
   - Ties go to whoever did better on the later questions, then to the friend listed first in TIE_ORDER.
   Tune the numbers below and run: node tools/friend_balance.mjs  (shows how often each friend comes up). */
(function(){
  const WHY  = {'Work solo':{spot:2}, 'Take calls':{spot:2}, 'Meet people':{social:2}, 'Read & relax':{sipper:2},
                'Coffee to go':{pastry:2}, 'Treat myself':{sweet:2}};
  const MUST = {'Wifi':{spot:1}, 'Outlets':{spot:1}, 'Restroom':{sipper:.5, social:.5}, 'Snacks':{sweet:1.5, pastry:.5},
                'Sunlight':{sipper:.75, pastry:.75}, 'Big tables':{social:1.5, spot:.5}};
  const NOISE= {'Library quiet':{sipper:1.5, spot:1}, 'Soft buzz':{sweet:1, pastry:.75, sipper:.25}, 'Lively is fine':{social:1.5, pastry:1}};
  const VIBE = {'Warm & cozy':{sipper:1, sweet:1}, 'Bright & airy':{pastry:1.75, spot:.5}, 'Green & leafy':{sipper:1, social:.5},
                'Quirky & arty':{social:1, sweet:1.5}};
  const WORDS = [[/pastr|cake|croissant|sweet|dessert|cookie|treat|doughnut|donut|chocolate|babka|bombolon/i, {sweet:2.5}],
                 [/book|read|novel|journal|slow|linger|relax|unwind/i, {sipper:2}],
                 [/friend|date|group|people|catch up|hang/i, {social:2}],
                 [/to.?go|grab|quick|commute|on the way/i, {pastry:2}],
                 [/work|laptop|study|call|deadline|meeting/i, {spot:2}]];
  const TIE_ORDER = ['sweet', 'pastry', 'social', 'sipper', 'spot'];
  const FRIENDS = ['spot', 'sipper', 'social', 'sweet', 'pastry'];

  function score(p, words){
    const pts = {}, later = {}; FRIENDS.forEach(f => { pts[f] = 0; later[f] = 0; });
    const addSet = (picks, table, isLater) => {
      const list = (picks || []).filter(x => table[x]); if(!list.length) return;
      const share = 1 / Math.sqrt(list.length);
      for(const x of list) for(const [f, n] of Object.entries(table[x])){ pts[f] += n * share; if(isLater) later[f] += n * share; }
    };
    addSet(p.why, WHY, false);
    addSet(p.must, MUST, true);
    addSet(p.noises || [p.noise], NOISE, true);
    addSet(p.vibes || [p.vibe], VIBE, true);
    for(const [re, add] of WORDS) if(re.test(words || '')) for(const [f, n] of Object.entries(add)) pts[f] += n;
    const winner = FRIENDS.slice().sort((a, b) => (pts[b] - pts[a]) || (later[b] - later[a]) || (TIE_ORDER.indexOf(a) - TIE_ORDER.indexOf(b)))[0];
    return {winner, pts};
  }
  const api = {score, WHY, MUST, NOISE, VIBE, FRIENDS};
  if(typeof window !== 'undefined') window.FRIEND_SCORE = api;
  if(typeof module !== 'undefined') module.exports = api;
})();
