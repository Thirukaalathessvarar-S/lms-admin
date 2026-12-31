import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {countWord} from '../../utils/format.ts'
import {ReviewAnswerCard} from '../../components/card/ReviewAnswerCard.tsx'
import {Button} from '../../components/common/Button.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import type {AttemptPanelProps , ReviewAnswer} from '../../interfaces/types.ts'

export function AttemptPanel({attempt , name , onAsk} : AttemptPanelProps){
    const pool = useSelector((state:RootState)=>state.exam.detail?.questions);
    const answers = attempt.answers ?? [];
    const isOut = attempt.status==='published';
    const isWriting = attempt.status==='in_progress';
    const count = {
        unmarked:answers.filter((answer)=>answer.points===null).length,
        unchecked:answers.filter((answer)=>answer.questionType==='code' && !answer.rerunAt && answer.answer?.passedTests?.some(Boolean)).length,
        flagged:answers.filter((answer)=>answer.isFlagged && !answer.reviewedAt).length,
        suggested:answers.filter((answer)=>answer.suggestedById!==null).length
    };
    const openWork = [
        count.unmarked > 0 ? `${countWord(count.unmarked , 'answer')} to mark` : '',
        count.unchecked > 0 ? `${countWord(count.unchecked , 'code answer')} to run again, under Code answers` : '',
        count.flagged > 0 ? `${countWord(count.flagged , 'flagged answer')} for an admin to look at` : '',
        count.suggested > 0 ? `${countWord(count.suggested , 'penalty suggestion')} for an admin to decide` : ''
    ].filter((line)=>line!=='');

    // full marks mean that exactly the right options were picked
    function pickText(answer:ReviewAnswer){
        const right = (pool?.find((question)=>question.id===answer.questionId)?.options ?? []).filter((option)=>option.isCorrect).map((option)=>option.body).join(', ');
        if(right===''){
            return undefined;
        }
        return answer.points===answer.maxMarks ? right : `Not the right answer. Right is: ${right}`;
    }

    return(
        <>
            <div className="fact-panel">
                <div className="flex flex-wrap justify-between items-center gap-[12px]"><h3 className="wrap-anywhere">{name}{attempt.scorePercent===null ? '' : `: ${attempt.scorePercent}%`}</h3><StatusBadge status={attempt.status}></StatusBadge></div>
                {isWriting && <p>This student is still writing. The answers can be marked once they are handed in.</p>}
                {!isWriting && !isOut && openWork.length > 0 && <div className="flex flex-col gap-[4px]"><p className="label">Before the result can go out</p>{openWork.map((line)=><p key={line}><i className="fa-regular fa-circle"></i> {line}</p>)}</div>}
                {!isWriting && !isOut && openWork.length===0 && <div className="flex flex-wrap justify-between items-center gap-[12px]"><p><i className="fa-solid fa-circle-check"></i> Everything is marked.</p><Button label="Send result" icon="fa-solid fa-paper-plane" onClick={()=>onAsk('send-result' , attempt.id)}></Button></div>}
                {isOut && <p>The student has this result. The marks can no longer be changed.</p>}
            </div>
            {answers.map((answer , index)=><ReviewAnswerCard key={answer.id} kind="exam" answer={answer} number={index + 1} pickText={pickText(answer)} isClosed={isOut || isWriting} onAsk={onAsk}></ReviewAnswerCard>)}
        </>
    )
}
