import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {countWord , formatDateTime} from '../../utils/format.ts'
import type {AnswerNotesProps} from '../../interfaces/types.ts'

// what the staff said and did about one answer
export function AnswerNotes({answer} : AnswerNotesProps){
    const {logs , logsId} = useSelector((state:RootState)=>state.marking);
    const isHistoryOpen = logsId===answer.id;

    return(
        <>
            {answer.feedback && <div><p className="label">Feedback</p><p className="whitespace-pre-line wrap-anywhere">{answer.feedback}</p></div>}
            {answer.rerunAt && <p className="small-text"><i className={answer.rerunPassed ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation'}></i> Run again {formatDateTime(answer.rerunAt)}: {answer.rerunPassed ? 'same result' : 'a different result, so it is flagged'}</p>}
            {answer.isFlagged && <p className="small-text"><i className="fa-solid fa-flag"></i> Flagged for a closer look</p>}
            {answer.suggestedPenaltyPoints!==null && <p className="error-text"><i className="fa-solid fa-scale-balanced"></i> Teacher suggests {countWord(answer.suggestedPenaltyPoints , 'point')} off: {answer.suggestedReason}</p>}
            {answer.penaltyPoints!==null && <p className="error-text"><i className="fa-solid fa-triangle-exclamation"></i> {countWord(answer.penaltyPoints , 'point')} taken off: {answer.penaltyReason}</p>}
            {isHistoryOpen && <div className="flex flex-col gap-[4px]"><p className="label">Penalty history</p>{logs.length===0 && <p className="small-text">Nothing happened yet.</p>}{logs.map((log)=><p key={log.id} className="small-text wrap-anywhere">{formatDateTime(log.createdAt)}: {log.changedByName}, {log.action.replaceAll('_' , ' ')}{log.penaltyPoints===null ? '' : `, ${countWord(log.penaltyPoints , 'point')}`}{log.reason ? `, ${log.reason}` : ''}</p>)}</div>}
        </>
    )
}
