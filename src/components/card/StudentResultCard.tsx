import {Badge} from '../common/Badge.tsx'
import {FailNote} from '../common/FailNote.tsx'
import {Accordion} from '../common/Accordion.tsx'
import {AnswerView} from '../form/AnswerView.tsx'
import type {ResultCardProps} from '../../interfaces/types.ts'

// one marked answer : what was given , what was right and why
export function StudentResultCard({result , number , fileError , onFile} : ResultCardProps){
    const {question , correctSettings} = result;
    const points = result.points ?? 0;
    const isRight = result.maxMarks ? points >= result.maxMarks : points > 0;
    const isPart = points > 0 && !isRight;
    const isWrong = result.points!==null && points===0;
    const mark = result.points===null ? {label:'Not marked yet' , icon:'fa-solid fa-hourglass-half' , variant:'badge-mustard'} : isRight ? {label:'Correct' , icon:'fa-solid fa-check' , variant:'badge-good'} : isPart ? {label:'Partly right' , icon:'fa-solid fa-circle-half-stroke' , variant:'badge-slate'} : {label:'Incorrect' , icon:'fa-solid fa-xmark' , variant:'badge-error'};
    const pointsText = result.points===null ? '' : result.maxMarks ? `${points}/${result.maxMarks}\u00a0points` : `${points}\u00a0${points===1 ? 'point' : 'points'}`;

    function rightAnswer(){
        if(result.correctOptionIds.length > 0){
            return question.options.filter((option)=>result.correctOptionIds.includes(option.id)).map((option)=>option.body).join(', ');
        }
        if(correctSettings.blanks){
            return correctSettings.blanks.map((answers)=>answers.join(' or ')).join(' | ');
        }
        if(correctSettings.pairs){
            return correctSettings.pairs.map((pair)=>`${pair.left} = ${pair.right}`).join(', ');
        }
        if(question.type==='ordering' && correctSettings.items){
            return correctSettings.items.join(' → ');
        }
        if(correctSettings.area){
            const {leftPercent , topPercent , widthPercent , heightPercent} = correctSettings.area;
            return `Between ${leftPercent}% and ${leftPercent + widthPercent}% from the left, ${topPercent}% and ${topPercent + heightPercent}% from the top`;
        }
        return '';
    }

    return(
        <Accordion head={<>
                <p className="label">Question {number}</p>
                <span className="flex flex-wrap items-center gap-[10px]">{pointsText!=='' && <span className="label">{pointsText}</span>}<Badge label={mark.label} icon={mark.icon} variant={mark.variant}></Badge></span>
            </>} isOpenAtStart={!isRight}>
                <p className="card-title whitespace-pre-line wrap-anywhere">{question.body}</p>
                <div className={isWrong ? 'answer-wrong' : ''}><p className="label mb-[4px]">{isWrong && <i className="fa-solid fa-xmark"></i>} Your answer</p><AnswerView type={question.type} answer={result.answer} options={question.options} onFile={onFile ? (file)=>onFile(result.answerId , file) : undefined}></AnswerView><FailNote message={fileError ?? ''}></FailNote></div>
                {rightAnswer()!=='' && <div className="answer-right"><p className="label mb-[4px]"><i className="fa-solid fa-check"></i> Right answer</p><p className="wrap-anywhere">{rightAnswer()}</p></div>}
                {result.explanation && <div><p className="label mb-[4px]">Why</p><p className="whitespace-pre-line wrap-anywhere">{result.explanation}</p></div>}
                {result.feedback && <div><p className="label mb-[4px]">From your teacher</p><p className="whitespace-pre-line wrap-anywhere">{result.feedback}</p></div>}
                {result.penaltyPoints!==null && <p className="error-text"><i className="fa-solid fa-triangle-exclamation"></i> {result.penaltyPoints} points taken off: {result.penaltyReason}</p>}
        </Accordion>
    )
}
