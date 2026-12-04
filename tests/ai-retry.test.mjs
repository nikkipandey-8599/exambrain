import test from 'node:test'
import assert from 'node:assert/strict'
import { retryDelayMs, createRetryGate } from '../src/utils/aiRetry.js'
test('Retry-After seconds and HTTP dates are respected',()=>{const now=Date.UTC(2026,0,1);assert.equal(retryDelayMs('15',30,now),15000);assert.equal(retryDelayMs(new Date(now+45000).toUTCString(),30,now),45000)})
test('invalid and excessive Retry-After values are bounded',()=>{assert.equal(retryDelayMs(null,30),30000);assert.equal(retryDelayMs('invalid',60),60000);assert.equal(retryDelayMs('9999999'),86400000)})
test('retry gate blocks until expiry and resets on account change',()=>{let now=100;const gate=createRetryGate(()=>now);gate.block(429,'limit',1000);assert.equal(gate.get().status,429);gate.block(503,'busy',500);assert.equal(gate.get().status,429);now=1100;assert.equal(gate.get(),null);gate.block(503,'busy',1000);gate.clear();assert.equal(gate.get(),null)})
