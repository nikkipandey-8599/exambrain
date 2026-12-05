import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8')
test('integrated planner retains countdown, reminder and checklist controls',async()=>{const html=await read('public/tools.html');const planner=html.match(/<section[^>]*id="planner"[^>]*>[\s\S]*?<\/section>/)?.[0];assert.ok(planner);for(const id of ['exam-date','reminder-time','countdown','reminder-download','task-text','task-add','task-list','plan-save','plan-clear'])assert.ok(planner.includes('id="'+id+'"'),id);assert.match(planner,/<details class="calendar-help">/);assert.match(html,/<div id="analysis-results" hidden>/);assert.match(html,/<div id="blank-play" hidden>/)})
test('all public study tool script IDs exist uniquely',async()=>{const html=await read('public/tools.html');const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);for(const path of ['public/tools.js','public/study-tools-extra.js']){const js=await read(path);for(const m of js.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(m[1]),m[1]);}})
