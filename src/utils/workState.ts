import {examStep , retryTime} from './examState.ts'
import {formatDay , isPast} from './format.ts'
import type {ExamAttempt , LessonQuiz , QuizAttempt , StudentAssignment , StudentExam , StudentQuiz , Submission , WorkState} from '../interfaces/types.ts'

export function roundPercent(percent:number | null){
    return Math.round((percent ?? 0) * 10) / 10;
}

export function assignmentWork(assignment:StudentAssignment , submission:Submission | null): WorkState{
    const work = {id:assignment.id , step:'open' , text:'' , deadlineAt:'' , attemptId:''};
    if(submission?.status==='returned'){
        const isPassed = (submission.marks ?? 0) >= assignment.passMarks;
        return {...work , step:isPassed ? 'passed' : 'failed' , text:`${submission.marks ?? 0} of ${assignment.maxMarks} marks`};
    }
    if(submission && submission.status!=='draft'){
        return {...work , step:'submitted'};
    }
    if(isPast(assignment.cutOffAt)){
        return {...work , step:'closed'};
    }
    const text = submission ? 'Your draft is saved, not handed in yet' : '';
    return {...work , text , step:isPast(assignment.dueAt) ? 'overdue' : 'open'};
}

// the last try comes first in the list
export function examWork(exam:StudentExam , tries:ExamAttempt[]): WorkState{
    const step = examStep(exam , tries);
    const shown = tries.find((attempt)=>attempt.isPassed) ?? tries[0];
    return {id:exam.id , step , text:step==='waiting' ? `Next try opens on ${formatDay(retryTime(exam , tries[0]) , true)}` : shown?.scorePercent!=null ? `${roundPercent(shown.scorePercent)}%` : '' , deadlineAt:step==='running' ? tries[0].deadlineAt : '' , attemptId:tries[0]?.id ?? ''};
}

export function lessonQuiz(quiz:StudentQuiz , tries:QuizAttempt[]): LessonQuiz{
    const best = tries.reduce((top , attempt)=>Math.max(top , attempt.scorePercent ?? -1) , -1);
    const step = tries.some((attempt)=>attempt.isPassed) ? 'passed' : tries.some((attempt)=>attempt.status==='in_progress') ? 'in_progress' : best >= 0 ? 'failed' : 'open';
    return {id:quiz.id , lessonId:quiz.lessonId , title:quiz.title , step , text:best >= 0 ? `${roundPercent(best)}%` : ''};
}
