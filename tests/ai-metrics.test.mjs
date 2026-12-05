import test from 'node:test'
import assert from 'node:assert/strict'
import {buildMetrics} from '../api/_metrics.js'
test('one request count and separate fallback attempts, without identifiers',()=>{assert.deepEqual(buildMetrics('exam',true,[{provider:'groq',outcome:'failure',user:'private'},{provider:'gemini',outcome:'success'}]),{'exam:success':1,'groq:failure':1,'gemini:success':1});assert.deepEqual(buildMetrics('grade',false,[]),{'grade:failure':1})})
test('unknown providers and kinds cannot create arbitrary metrics',()=>{assert.deepEqual(buildMetrics('personal',false,[{provider:'other',outcome:'success'}]),{'other:failure':1})})
