import type {StudentEnrollment} from '../interfaces/types.ts'

// the courses the student is taking now
export function activeCourseIds(items:StudentEnrollment[]){
    return items.filter((item)=>item.status==='active').map((item)=>item.courseId);
}
