import test from 'node:test'
import assert from 'node:assert/strict'
import {activityErrorMessage,validActivityReport} from '../src/utils/adminActivityResponse.js'
test('admin activity errors distinguish authorization and unavailable configuration',()=>{assert.match(activityErrorMessage(401),/Session expired/);assert.match(activityErrorMessage(403),/authorization failed/);assert.match(activityErrorMessage(503),/environment variables/)})
test('activity report accepts zero counts and rejects malformed payloads',()=>{assert.equal(validActivityReport({active:0,returning:0,today:0,accounts:[]}),true);assert.equal(validActivityReport({active:1,returning:2,today:0,accounts:[]}),false);assert.equal(validActivityReport({active:1,returning:0,today:1,accounts:[null]}),false)})

import {validAdminOverview} from '../src/utils/adminActivityResponse.js'
const daily=Array.from({length:30},(_,i)=>({day:'2026-11-'+String(i+1).padStart(2,'0'),count:0}))
const overview={active:0,returning:0,today:0,accounts:[],registrations:{total:0,today:0,month:0,daily},dailyActivity:daily,subscribers:0,reviews:{total:0,average:null},feedback:{yes:0,somewhat:0,no:0},ai:{},aiFirstDay:null,quotaRows:0}
test('overview validates complete series and aggregates',()=>{assert.equal(validAdminOverview(overview),true);assert.equal(validAdminOverview({...overview,dailyActivity:[null]}),false);assert.equal(validAdminOverview({...overview,ai:{'exam:success':-1}}),false);assert.equal(validAdminOverview({...overview,registrations:null}),false)})
