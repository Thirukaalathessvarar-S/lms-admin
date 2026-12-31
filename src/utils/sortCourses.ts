import type {Course} from '../interfaces/types.ts'

export function sortCourses(courses:Course[] , sort:string){
    if(sort==='title'){
        return [...courses].sort((first , second)=>first.title.localeCompare(second.title));
    }
    if(sort==='rating'){
        return [...courses].sort((first , second)=>second.ratingAverage - first.ratingAverage);
    }
    return [...courses].sort((first , second)=>second.createdAt.localeCompare(first.createdAt));
}
