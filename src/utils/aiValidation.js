const str = v => typeof v === 'string' && v.trim().length > 0
const strings = v => Array.isArray(v) && v.length > 0 && v.every(str)
const difficulty = v => ['easy','medium','hard'].includes(v)
export function validExam(v) {
  if (!v || !str(v.topic) || !str(v.summary)) return false
  if (!Array.isArray(v.quiz) || v.quiz.length !== 20 ||
      !Array.isArray(v.shortAnswer) || v.shortAnswer.length !== 7 ||
      !Array.isArray(v.flashcards) || v.flashcards.length !== 20) return false
  const expected = {easy:6, medium:8, hard:6}
  if (!Object.entries(expected).every(([level,count]) => v.quiz.filter(q => q?.difficulty === level).length === count)) return false
  const ids = new Set()
  const base = x => {
    if (!x || !str(x.id) || ids.has(x.id) || !str(x.subtopic)) return false
    ids.add(x.id)
    return true
  }
  return v.quiz.every(x => base(x) && str(x.question) && strings(x.options) &&
    x.options.length === 4 && new Set(x.options).size === 4 && x.options.includes(x.answer) &&
    str(x.explanation) && difficulty(x.difficulty)) &&
    v.shortAnswer.every(x => base(x) && str(x.question) && str(x.modelAnswer) &&
      strings(x.keyPoints) && difficulty(x.difficulty)) &&
    v.flashcards.every(x => base(x) && str(x.front) && str(x.back))
}
export function validGrade(v) {
  return !!v && Number.isFinite(v.score) && v.score >= 0 && v.score <= 100 &&
    str(v.feedback) && Array.isArray(v.missedPoints) && v.missedPoints.every(str)
}
