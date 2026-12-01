import test from 'node:test'
import assert from 'node:assert/strict'
import { validExam, validGrade } from '../src/utils/aiValidation.js'

function exam() {
  return {topic:'Java',summary:'Basics',quiz:Array.from({length:20},(_,i)=>({id:'q'+i,question:'Question?',options:['A','B','C','D'],answer:'A',explanation:'Reason',difficulty:i<6?'easy':i<14?'medium':'hard',subtopic:'Basics'})),shortAnswer:Array.from({length:7},(_,i)=>({id:'sa'+i,question:'Explain',modelAnswer:'Explanation',keyPoints:['Point'],difficulty:'medium',subtopic:'Basics'})),flashcards:Array.from({length:20},(_,i)=>({id:'fc'+i,front:'Term',back:'Definition',subtopic:'Basics'}))}
}
test('valid exam is accepted',()=>assert.equal(validExam(exam()),true))
test('invalid option answer rejected',()=>{const v=exam();v.quiz[0].answer='E';assert.equal(validExam(v),false)})
test('duplicate IDs rejected',()=>{const v=exam();v.flashcards[0].id=v.quiz[0].id;assert.equal(validExam(v),false)})
test('empty short answers rejected',()=>{const v=exam();v.shortAnswer=[];assert.equal(validExam(v),false)})
test('invalid array shape rejected',()=>{const v=exam();v.quiz={length:5};assert.equal(validExam(v),false)})
test('grade score and feedback validated',()=>{const v={score:75,feedback:'Good',missedPoints:[]};assert.equal(validGrade(v),true);for(const score of [-1,101,'75',NaN]) assert.equal(validGrade({...v,score}),false)})

test('incomplete exam rejected',()=>{const v=exam();v.quiz.pop();assert.equal(validExam(v),false)})
test('incorrect difficulty distribution rejected',()=>{const v=exam();v.quiz[0].difficulty='hard';assert.equal(validExam(v),false)})
