import type {Course} from '../interfaces/types.ts'

// the courses that wait for the teacher , what an admin sent back comes first
export function openCourses(courses:Course[]){
    return [...courses.filter((course)=>course.status==='changes_requested' || course.status==='rejected') , ...courses.filter((course)=>course.status==='draft')];
}
