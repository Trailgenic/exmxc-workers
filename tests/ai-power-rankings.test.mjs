import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { getPowerRankings, POWER_EDITIONS, POWER_METHODOLOGY, powerScore } from '../lib/ai-power-rankings.js';
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
assert.equal(powerScore({compute:80,interface:60,alignment:40,energy:20}),65);
assert.throws(()=>powerScore({compute:101,interface:50,alignment:50,energy:50}));
assert.equal(getPowerRankings({edition:'missing'}).status,404);
assert.equal(getPowerRankings({year:'2028'}).status,400);
assert.equal(hash(await readFile('data/ai_power_rankings/methodology.json')),POWER_EDITIONS.methodology_sha256);
assert.equal(POWER_METHODOLOGY.id,'ai-power-rankings-2.1.0');
assert.ok(POWER_METHODOLOGY.event_policy.triggers.includes('Major model or product launch'));
// Earlier methodologies stay byte-identical to what their editions were made under.
for(const m of POWER_EDITIONS.methodology_history) assert.equal(hash(await readFile(`data/ai_power_rankings/${m.file}`)),m.sha256);
assert.deepEqual(getPowerRankings({edition:'2026-11-18',year:2027}).rows.find(r=>r.id==='nvidia').assessments[2027].forces.compute,95);
// Nov 30 event review: NVIDIA current Compute 95 (#7, Apple #6); Oracle and OpenAI 2027 forecasts lowered; Nov 18 calls stay as published.
{const now=getPowerRankings({edition:'2026-11-30'}),f27=getPowerRankings({edition:'2026-11-30',year:2027}),was=getPowerRankings({edition:'2026-11-18',year:2027});
const at=(d,id,y)=>d.rows.find(r=>r.id===id).assessments[y];

assert.equal(at(now,'nvidia',2026).forces.compute,95);assert.equal(at(now,'nvidia',2026).rank,7);assert.equal(at(now,'apple',2026).rank,6);
assert.deepEqual([at(f27,'oracle',2027).forces.compute,at(f27,'oracle',2027).forces.energy,at(f27,'oracle',2027).rank],[90,65,9]);
assert.deepEqual([at(f27,'openai',2027).forces.compute,at(f27,'openai',2027).forces.energy,at(f27,'openai',2027).rank],[90,50,4]);
assert.equal(at(was,'oracle',2027).rank,6);}
// Dec 9 quarterly review (repaired Dec 15): evidence rule applied to every current score of 75+; ten Alignment caps, Alibaba kept at 75; Anthropic's scores unchanged, with evidence records.
{assert.equal(POWER_EDITIONS.latest,'2026-12-09');
const now=getPowerRankings({edition:'2026-12-09'}),prev=getPowerRankings({edition:'2026-11-30'});
const at=(d,id,y)=>d.rows.find(r=>r.id===id).assessments[y];
const capped=['apple','oracle','sap','crowdstrike','servicenow','palo-alto-networks','palantir','ibm','huawei','tencent'];
assert.equal(at(now,'openai',2026).forces.alignment,80);assert.equal(at(now,'alibaba',2026).forces.alignment,75);
assert.deepEqual(['alibaba','oracle','tencent','anthropic'].map(id=>at(now,id,2026).rank),[10,11,12,13]);
for(const id of capped) assert.equal(at(now,id,2026).forces.alignment,70);
for(const row of now.rows) for(const y of [2027,2030]) assert.deepEqual(row.assessments[y].forces,at(prev,row.id,y).forces);
const raw=JSON.parse(await readFile('data/ai_power_rankings/editions/2026-12-09.json','utf8')), rawPrev=JSON.parse(await readFile('data/ai_power_rankings/editions/2026-11-30.json','utf8'));
for(const y of [2026,2027,2030]) assert.deepEqual(raw.rows.find(r=>r.id==='anthropic').assessments[y].forces,rawPrev.rows.find(r=>r.id==='anthropic').assessments[y].forces);
const changed=raw.rows.filter(r=>JSON.stringify(r.assessments[2026].forces)!==JSON.stringify(rawPrev.rows.find(p=>p.id===r.id).assessments[2026].forces)).map(r=>r.id).sort();
assert.deepEqual(changed,[...capped].sort());
const mirrors=['fool.com','last10k.com','finviz.com','investingnews.com','singjupost.com','pulse2.com','teslanorth.com','webdisclosure.com','taiwannews.com','mobileworldlive.com'];
for(const row of raw.rows) {
  const f=row.assessments[2026].forces;
  for(const force of ['compute','interface','energy']) if(f[force]>=75) assert.ok(row.evidence.some(e=>e.force===force&&e.year===2026&&e.score===f[force]&&e.figure&&e.url&&['yes','closest available'].includes(e.meets_rule)&&['primary','secondary'].includes(e.source_type)&&!mirrors.some(m=>e.url.includes(m))),`${row.id} ${force} evidence record`);
  for(const e of row.evidence||[]) if(e.meets_rule==='closest available') assert.ok(e.limits,`${row.id} ${e.force} says what the figure does not show`);
  if(f.alignment>=75) assert.ok(row.evidence.some(e=>e.force==='alignment'&&e.result==='documented'&&e.block_url&&e.revoke_url&&e.audit_url),`${row.id} alignment evidence`);
}
// The public method page prints these counts.
const ruled=raw.rows.flatMap(r=>r.evidence||[]).filter(e=>e.force!=='alignment');
assert.deepEqual([ruled.length,ruled.filter(e=>e.meets_rule==='yes').length,ruled.filter(e=>e.meets_rule==='closest available').length,ruled.filter(e=>e.source_type==='secondary').length],[55,27,28,3]);
assert.ok((await readFile('webflow/ai-power-index-methodology-footer.html','utf8')).includes('27 use the requested measure and 28 use the closest available measure we could verify'));
for(const y of ['2026','2027','2030']) {
  const v=now.rows.map(r=>r.assessments[y].score_unrounded).sort((a,b)=>a-b);
  assert.equal(raw.cohort_stats[y].mean,Math.round(v.reduce((a,b)=>a+b,0)/50*100)/100);
  assert.equal(raw.cohort_stats[y].median,Math.round((v[24]+v[25])/2*100)/100);
}
// A search gap is not proof that a company publishes nothing: evidence notes from December 2026 on say what we could verify.
for(const item of POWER_EDITIONS.editions.filter(e=>e.edition_id>='2026-12-09')) {
  const ed=JSON.parse(await readFile(`data/ai_power_rankings/editions/${item.edition_id}.json`,'utf8'));
  const notes=[ed.change_note,...ed.rows.flatMap(r=>(r.evidence||[]).map(e=>e.limits||''))];
  for(const t of notes) assert.ok(!/\bpublish(es|ed)? (no|none|nothing)\b|\bhas published none\b/i.test(t),`${item.edition_id}: unverifiable non-publication claim: ${t}`);
}
const f27=getPowerRankings({edition:'2026-12-09',year:2027});
for(const r of f27.rows) assert.equal(raw.frozen_calls.ranks[r.id],r.assessments[2027].rank);
assert.equal(at(now,'apple',2026).rank,7);assert.equal(at(now,'nvidia',2026).rank,6);assert.equal(at(now,'palantir',2026).rank,39);assert.equal(at(now,'openai',2026).rank,4);}
for(const item of POWER_EDITIONS.editions) {
  assert.equal(hash(await readFile(`data/ai_power_rankings/editions/${item.edition_id}.json`)),item.sha256);
  for(const year of [2026,2027,2030]) {
    const data=getPowerRankings({edition:item.edition_id,year});
    assert.equal(data.rows.length,50);assert.equal(new Set(data.rows.map(r=>r.id)).size,50);
    assert.deepEqual(data.rows.map(r=>r.assessments[year].rank),Array.from({length:50},(_,i)=>i+1));
    assert.ok(data.rows.every((r,i)=>i===0||data.rows[i-1].assessments[year].score_unrounded>=r.assessments[year].score_unrounded));
    assert.ok(data.rows.every(r=>r.sources.length&&r.thesis&&r.reconsider_if));
  }
}
// Independent approved baseline table: preserve all 150 displayed scores and ranks.
const report=await readFile('docs/ai-power-rankings-baseline-2026-09-18.md','utf8');
const approved=report.split('\n').filter(l=>/^\| \d+ \|/.test(l)).slice(0,50);
const baseline=getPowerRankings({edition:'2026-09-18'});
assert.equal(approved.length,50);
for(const line of approved) {
  const cells=line.split('|').slice(1,-1).map(s=>s.trim());
  const row=baseline.rows.find(r=>r.company===cells[1]);assert.ok(row);
  for(const [year,rankIndex,scoreIndex] of [[2026,0,2],[2027,3,4],[2030,5,6]]) {
    assert.equal(row.assessments[year].rank,Number(cells[rankIndex]));
    assert.equal(row.assessments[year].score.toFixed(1),cells[scoreIndex]);
  }
}
// Request sorting must not mutate the baseline or another horizon.
const initialOrder=getPowerRankings().rows.map(r=>r.id);
getPowerRankings({year:2030});assert.deepEqual(getPowerRankings().rows.map(r=>r.id),initialOrder);
const html=await readFile('webflow/ai-power-index-footer.html','utf8');
assert.equal((html.match(/<th scope="row"/g)||[]).length,50);
assert.ok(html.length<50000);
console.log('AI Power: 50 companies, all 150 approved ranks/scores, immutable hashes, sorting and error cases verified.');
