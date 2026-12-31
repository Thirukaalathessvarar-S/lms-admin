import {shortTitle} from '../../utils/actionLabel.ts'
import {formatLength , glue} from '../../utils/format.ts'
import {changeStatus} from '../../utils/revisionItems.ts'
import {Button} from '../common/Button.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {ContentRow} from './ContentRow.tsx'
import type {MenuAction , QuizRowProps} from '../../interfaces/types.ts'

export function QuizRow({quiz , changes , onAsk} : QuizRowProps){
    const isNew = Boolean(changes?.find((item)=>item.id===quiz.id)?.isNew);
    const change = isNew ? 'new_waiting' : changeStatus(changes , quiz.id);
    const path = `/quizzes/${quiz.id}/review`;
    const facts = [
        quiz.type==='practice' ? {icon:'fa-solid fa-stopwatch' , text:`Practice, ${formatLength(quiz.timeLimitSeconds)}`} : {icon:'fa-solid fa-circle-play' , text:quiz.isRequired ? 'Must be passed to go on' : 'Not required'},
        {icon:'fa-solid fa-percent' , text:glue(`Pass at ${quiz.passPercent}%`)}
    ];
    const edit: MenuAction = {label:'Edit quiz' , icon:'fa-solid fa-pen' , onPick:()=>onAsk('edit-quiz' , quiz.id)};
    const remove: MenuAction = {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>onAsk('delete-quiz' , quiz.id)};

    return(
        <ContentRow icon="fa-solid fa-circle-question" title={quiz.title} to={isNew ? undefined : path} facts={facts} statuses={change==='' ? [] : [change]} actions={change==='will_delete' ? [] : isNew ? [remove] : [edit , remove]}
            action={isNew ? <Button label={`Edit ${shortTitle(quiz.title)}`} variant="btn-line" onClick={()=>onAsk('edit-quiz' , quiz.id)}></Button> : <LinkButton to={path} label={`See attempts: ${shortTitle(quiz.title)}`} variant="btn-line"></LinkButton>}></ContentRow>
    )
}
