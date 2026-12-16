// Shows how often each café friend comes up across every tap combination in onboarding.
// Run: node tools/friend_balance.mjs
import fs from 'node:fs'; import vm from 'node:vm';
const box = {module:{exports:{}}};
vm.runInNewContext(fs.readFileSync(new URL('../public/friendscore.js', import.meta.url), 'utf8'), box);
const { score, WHY, MUST, NOISE, VIBE, FRIENDS } = box.module.exports;

const subsets = (opts, max) => { const out = [];
  const rec = (i, cur) => { if(cur.length) out.push([...cur]); if(cur.length === max) return;
    for(let k = i; k < opts.length; k++){ cur.push(opts[k]); rec(k + 1, cur); cur.pop(); } };
  rec(0, []); return out; };

function run(label, maxWhy, maxMust, maxNoise, maxVibe){
  const count = Object.fromEntries(FRIENDS.map(f => [f, 0])); let n = 0;
  for(const why of subsets(Object.keys(WHY), maxWhy))
    for(const must of subsets(Object.keys(MUST), maxMust))
      for(const noises of subsets(Object.keys(NOISE), maxNoise))
        for(const vibes of subsets(Object.keys(VIBE), maxVibe)){
          count[score({why, must, noises, vibes}).winner]++; n++; }
  console.log(`\n${label} (${n} combinations)`);
  for(const f of FRIENDS) console.log(`  ${f.padEnd(7)} ${(100 * count[f] / n).toFixed(1).padStart(5)}%  ${'#'.repeat(Math.round(50 * count[f] / n))}`);
}
run('Typical: 1–2 reasons, 1–2 must-haves, 1 noise, 1 vibe', 2, 2, 1, 1);
run('Everything: any number of picks on every question', 6, 6, 3, 4);
