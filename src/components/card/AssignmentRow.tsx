import {shortTitle} from '../../utils/actionLabel.ts'
import {assignmentDates , assignmentState} from '../../utils/assignmentTime.ts'
import {glue} from '../../utils/format.ts'
import {changeStatus} from '../../utils/revisionItems.ts'
import {Button} from '../common/Button.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {ContentRow} from './ContentRow.tsx'
import type {AssignmentRowProps , MenuAction} from '../../interfaces/types.ts'

export function AssignmentRow({assignment , changes , onAsk} : AssignmentRowProps){
    const isNew = Boolean(changes?.find((item)=>item.id===assignment.id)?.isNew);
    const change = isNew ? 'new_waiting' : changeStatus(changes , assignment.id);
    const path = `/assignments/${assignment.id}/submissions`;
    const name = shortTitle(assignment.title);
    const [due , ...late] = assignmentDates(assignment);
    const moreFacts = [...late , {icon:'fa-solid fa-star-half-stroke' , text:`${glue(`${assignment.maxMarks} marks`)}, ${glue(`${assignment.passMarks} to pass`)}`}];
    if(assignment.isRequired){
        moreFacts.push({icon:'fa-solid fa-flag-checkered' , text:'Needed to complete the course'});
    }
    const edit: MenuAction = {label:'Edit assignment' , icon:'fa-solid fa-pen' , onPick:()=>onAsk('edit-assignment' , assignment.id)};
    const remove: MenuAction = {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>onAsk('delete-assignment' , assignment.id)};

    return(
        <ContentRow icon="fa-solid fa-file-pen" title={assignment.title} to={isNew ? undefined : path} facts={[due]} moreFacts={moreFacts} statuses={[assignment.isPublished ? assignmentState(assignment) : 'hidden' , change].filter((status)=>status!=='')} actions={change==='will_delete' ? [] : isNew ? [remove] : [edit , remove]}
            action={isNew ? <Button label={`Edit ${name}`} variant="btn-line" onClick={()=>onAsk('edit-assignment' , assignment.id)}></Button> : <LinkButton to={path} label={`See work: ${name}`} variant="btn-line"></LinkButton>}></ContentRow>
    )
}
