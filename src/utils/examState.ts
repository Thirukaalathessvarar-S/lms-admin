import type {ExamAttempt , StudentExam} from '../interfaces/types.ts'

const HOUR = 60 * 60 * 1000;
const EARLY = 3000;     // the page hands in a moment before the server closes the try

// can the student start this exam now , as a status word of statusProps
export function examState(exam:StudentExam){
    const now = Date.now();
    // a batch exam without a time is not open , even when the lessons are done
    if(exam.mode==='batch' && !exam.opensAt){
        return 'not_open';
    }
    if(exam.closesAt && new Date(exam.closesAt).getTime() <= now){
        return 'closed';
    }
    if(exam.opensAt && new Date(exam.opensAt).getTime() > now){
        return 'scheduled';
    }
    return exam.isUnlocked ? 'open' : 'not_open';
}

// when the page hands in by itself
export function handInTime(attempt:ExamAttempt){
    return new Date(new Date(attempt.deadlineAt).getTime() - EARLY).toISOString();
}

// from when a new try may start after a result
export function retryTime(exam:StudentExam , attempt:ExamAttempt | undefined){
    return new Date(new Date(attempt?.publishedAt ?? 0).getTime() + exam.retryWaitHours * HOUR).toISOString();
}

// where the student stands with this exam , the last try comes first in the list
export function examStep(exam:StudentExam , attempts:ExamAttempt[]){
    const last = attempts[0];
    if(attempts.some((attempt)=>attempt.isPassed)){
        return 'passed';
    }
    if(last?.status==='in_progress' && new Date(last.deadlineAt).getTime() > Date.now()){
        return 'running';
    }
    if(last && !last.publishedAt){
        return 'checking';
    }
    if(attempts.length >= exam.maxAttempts){
        return 'used_up';
    }
    const state = examState(exam);
    if(state==='open' && last && new Date(retryTime(exam , last)).getTime() > Date.now()){
        return 'waiting';
    }
    return state;
}

// where the student goes after the exam
export function examExit(courseId:string){
    return courseId ? {to:`/learn/${courseId}?panel=work` , label:'Back to Course Work'} : {to:'/my-courses' , label:'Back to My Courses'};
}
