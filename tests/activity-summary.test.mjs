import test from 'node:test'
import assert from 'node:assert/strict'
import {summarizeActivity} from '../src/utils/activitySummary.js'
test('counts returning accounts using distinct activity days',()=>{const result=summarizeActivity([{user_id:'a',activity_day:'2026-12-04'},{user_id:'a',activity_day:'2026-12-04'},{user_id:'a',activity_day:'2026-12-03'},{user_id:'b',activity_day:'2026-12-04'}],'2026-12-04');assert.equal(result.active,2);assert.equal(result.returning,1);assert.equal(result.today,2);assert.equal(result.accounts[0].days,2)})
