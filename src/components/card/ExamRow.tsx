import {shortTitle} from '../../utils/actionLabel.ts'
import {countWord , formatLength , glue} from '../../utils/format.ts'
import {changeStatus} from '../../utils/revisionItems.ts'
import {Button} from '../common/Button.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {ContentRow} from './ContentRow.tsx'
import type {ExamRowProps , MenuAction} from '../../interfaces/types.ts'

export function ExamRow({exam , changes , onAsk} : ExamRowProps){
    const isNew = Boolean(changes?.find((item)=>item.id===exam.id)?.isNew);
    const change = isNew ? 'new_waiting' : changeStatus(changes , exam.id);
    const path = `/exams/${exam.id}/manage?courseId=${exam.courseId}`;
    const name = shortTitle(exam.title);
    const facts = [
        {icon:'fa-solid fa-door-open' , text:exam.mode==='batch' ? 'Opens at a time you set per batch' : `Opens when a student finishes the course, for ${countWord(exam.windowDays ?? 0 , 'day')}`},
        {icon:'fa-solid fa-list-ol' , text:countWord(exam.questionCount , 'question')},
        {icon:'fa-solid fa-clock' , text:formatLength(exam.timeLimitSeconds)},
        {icon:'fa-solid fa-percent' , text:glue(`Pass at ${exam.passPercent}%`)}
    ];
    const edit: MenuAction = {label:'Edit exam' , icon:'fa-solid fa-pen' , onPick:()=>onAsk('edit-exam' , exam.id)};
    const remove: MenuAction = {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>onAsk('delete-exam' , exam.id)};

    return(
        <ContentRow icon="fa-solid fa-graduation-cap" title={exam.title} to={isNew ? undefined : path} facts={facts} statuses={[exam.isPublished ? '' : 'hidden' , change].filter((status)=>status!=='')} actions={change==='will_delete' ? [] : isNew ? [remove] : [edit , remove]}
            action={isNew ? <Button label={`Edit ${name}`} variant="btn-line" onClick={()=>onAsk('edit-exam' , exam.id)}></Button> : <LinkButton to={path} label={`Manage ${name}`} variant="btn-line"></LinkButton>}></ContentRow>
    )
}
