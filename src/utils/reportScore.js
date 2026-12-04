// MCQs are scored against the whole active set; an unattempted section is excluded.
export function calculateReportScore(mcqAnswered, mcqPct, shortAverage){
 if(!mcqAnswered)return shortAverage===null?0:Math.round(shortAverage)
 return Math.round(shortAverage===null?mcqPct:(mcqPct+shortAverage)/2)
}
