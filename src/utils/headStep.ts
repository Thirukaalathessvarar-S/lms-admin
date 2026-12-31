import type {Course , HeadStep , RevisionDetail} from '../interfaces/types.ts'

const openStatuses = ['draft' , 'rejected' , 'changes_requested'];

// the one next step of a course , null when it is somebody else's turn or all is done
export function headStep(course:Course , revision:RevisionDetail | null , isAdmin:boolean): HeadStep | null{
    if(openStatuses.includes(course.status)){
        return {ask:'send-course' , label:'Send for approval' , icon:'fa-solid fa-paper-plane'};
    }
    if(course.status==='pending' && isAdmin){
        return {ask:'approve-course' , label:'Approve course' , icon:'fa-solid fa-check'};
    }
    if(course.status==='unpublished'){
        return {ask:'publish-course' , label:'Publish again' , icon:'fa-solid fa-eye'};
    }
    if(revision && openStatuses.includes(revision.status)){
        return {ask:'send-changes' , label:'Send changes' , icon:'fa-solid fa-paper-plane'};
    }
    return null;
}
