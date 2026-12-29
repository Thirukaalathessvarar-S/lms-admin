import type {StudentExam} from '../interfaces/types.ts'

// can the student start this exam now , as a status word of statusProps
export function examState(exam:StudentExam){
    const now = Date.now();
    if(exam.closesAt && new Date(exam.closesAt).getTime() <= now){
        return 'closed';
    }
    if(exam.opensAt && new Date(exam.opensAt).getTime() > now){
        return 'scheduled';
    }
    return exam.isUnlocked ? 'open' : 'not_open';
}
