import type {StudentEnrollment} from '../interfaces/types.ts'

const SHOWN = 4;

// the active enrollments , the one opened last comes first
export function activeEnrollments(items:StudentEnrollment[]){
    const lastTime = (item:StudentEnrollment)=>new Date(item.lastAccessedAt ?? item.enrolledAt).getTime();

    return items.filter((item)=>item.status==='active').sort((first , second)=>lastTime(second) - lastTime(first)).slice(0 , SHOWN);
}

export function activeCourseIds(items:StudentEnrollment[]){
    return activeEnrollments(items).map((item)=>item.courseId);
}
