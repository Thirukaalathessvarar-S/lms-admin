import {shortTitle} from '../../utils/actionLabel.ts'
import {formatDateTime , glue , isPast , timeLeft} from '../../utils/format.ts'
import {Button} from '../common/Button.tsx'
import {LinkButton} from '../common/LinkButton.tsx'
import {ContentRow} from './ContentRow.tsx'
import type {LiveClassRowProps , MenuAction} from '../../interfaces/types.ts'

export function LiveClassRow({lesson , view , onAsk} : LiveClassRowProps){
    const name = shortTitle(lesson.title);
    const isOn = view==='' && isPast(lesson.startsAt);
    const needsRecording = view==='past' && !lesson.recordingUrl;
    const facts = [{icon:'fa-solid fa-calendar' , text:formatDateTime(lesson.startsAt)} , {icon:'fa-solid fa-clock' , text:glue(`${lesson.durationMinutes} min`)}];
    const actions: MenuAction[] = [{label:'Edit class' , icon:'fa-solid fa-pen' , onPick:()=>onAsk('edit-class' , lesson.id)}];
    if(view===''){
        actions.push({label:'Cancel class' , icon:'fa-solid fa-ban' , onPick:()=>onAsk('cancel-class' , lesson.id)});
    }
    actions.push({label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>onAsk('delete-class' , lesson.id)});
    if(view==='' && !isOn){
        facts.push({icon:'fa-solid fa-hourglass-half' , text:`Starts in ${timeLeft(lesson.startsAt).replace('left' , '').trim()}`});
    }

    return(
        <ContentRow icon="fa-solid fa-video" title={lesson.title} facts={facts} statuses={[isOn ? 'on_now' : '' , view==='past' ? (needsRecording ? 'no_recording' : 'has_recording') : '' , view==='cancelled' ? 'cancelled' : ''].filter((status)=>status!=='')} actions={actions}
            action={view==='' && lesson.meetingUrl ? <LinkButton to={lesson.meetingUrl} label={`Start ${name}`} icon="fa-solid fa-video" variant="btn-line" isOutside={true}></LinkButton> : needsRecording ? <Button label={`Add recording: ${name}`} icon="fa-solid fa-link" variant="btn-line" onClick={()=>onAsk('edit-class' , lesson.id)}></Button> : undefined}></ContentRow>
    )
}
