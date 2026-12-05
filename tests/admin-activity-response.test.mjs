import test from 'node:test'
import assert from 'node:assert/strict'
import {activityErrorMessage,validActivityReport} from '../src/utils/adminActivityResponse.js'
test('admin activity errors distinguish authorization and unavailable configuration',()=>{assert.match(activityErrorMessage(401),/Session expired/);assert.match(activityErrorMessage(403),/authorization failed/);assert.match(activityErrorMessage(503),/environment variables/)})
test('activity report accepts zero counts and rejects malformed payloads',()=>{assert.equal(validActivityReport({active:0,returning:0,today:0,accounts:[]}),true);assert.equal(validActivityReport({active:1,returning:2,today:0,accounts:[]}),false);assert.equal(validActivityReport({active:1,returning:0,today:1,accounts:[null]}),false)})
