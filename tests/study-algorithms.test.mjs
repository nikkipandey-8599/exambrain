import test from 'node:test'
import assert from 'node:assert/strict'
import {analyzeNotes,daysUntil} from '../public/study-algorithms.js'
test('local analysis ranks recurring terms and extracts original sentences',()=>{const notes='Photosynthesis uses light. Photosynthesis makes sugars. Plants contain chlorophyll.';const result=analyzeNotes(notes);assert.deepEqual(result.terms[0],['photosynthesis',2]);assert.ok(result.summary.length);assert.ok(result.summary.every(s=>notes.includes(s)));assert.deepEqual(analyzeNotes(''),{terms:[],summary:[]})})
test('exam countdown uses calendar days and rejects invalid dates',()=>{const now=new Date(2026,11,4,23,59);assert.equal(daysUntil('2026-12-05',now),1);assert.equal(daysUntil('2026-12-04',now),0);assert.equal(daysUntil('2026-12-03',now),-1);assert.equal(daysUntil('2026-02-30',now),null);assert.equal(daysUntil('',now),null)})
