import test from 'node:test'
import assert from 'node:assert/strict'
import {createFocusSound,focusGain} from '../public/focus-sound.js'
const contexts=[]
class FakeContext{
 constructor(){this.sampleRate=100;this.currentTime=0;this.state='suspended';this.destination={};contexts.push(this)}
 createGain(){return {connect(){},gain:{value:0,setTargetAtTime(v){this.value=v}}}}
 createBufferSource(){const s={connect(){},start(){this.started=true},stop(){this.stopped=true}};this.source=s;return s}
 createBuffer(){return {getChannelData:()=>new Float32Array(300)}}
 createBiquadFilter(){return {connect(){},frequency:{},Q:{}}}
 async resume(){this.state='running'}
 async close(){this.state='closed'}
}
test('focus sound defaults to silence and clamps volume',async()=>{const s=createFocusSound({AudioContextClass:FakeContext});const n=contexts.length;assert.equal(await s.start('off'),false);assert.equal(contexts.length,n);assert.equal(focusGain(-1),0);assert.equal(focusGain(200),.12);assert.equal(focusGain(25),.03)})
test('focus audio starts locally, switches and stops without retaining contexts',async()=>{const s=createFocusSound({AudioContextClass:FakeContext});assert.equal(await s.start('rain'),true);const a=contexts.at(-1);assert.equal(a.source.started,true);assert.equal(a.source.loop,true);s.setVolume(50);assert.equal(await s.start('deep'),true);assert.equal(a.state,'closed');assert.equal(a.source.stopped,true);const b=contexts.at(-1);s.stop();assert.equal(b.state,'closed');assert.equal(b.source.stopped,true)})
test('cancel during audio startup does not revive a stopped sound',async()=>{let resolve;class Slow extends FakeContext{resume(){return new Promise(r=>{resolve=r})}}const s=createFocusSound({AudioContextClass:Slow});const p=s.start('white');const c=contexts.at(-1);s.stop();resolve();assert.equal(await p,false);assert.equal(c.state,'closed')})
