import {countWord , glue} from '../../utils/format.ts'
import {Badge} from '../common/Badge.tsx'
import {Accordion} from '../common/Accordion.tsx'
import {AnswerView} from '../form/AnswerView.tsx'
import type {ResultCardProps} from '../../interfaces/types.ts'

// one marked answer : what was given , what was right and why
export function ResultCard({result , number , onFile} : ResultCardProps){
    const {question , correctSettings} = result;
    const points = result.points ?? 0;
    const isRight = result.maxMarks ? points >= result.maxMarks : points > 0;
    const isPart = points > 0 && !isRight;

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
                <Badge label={result.points===null ? 'Not marked yet' : result.maxMarks ? glue(`${points} of ${result.maxMarks}`) : countWord(points , 'point')} icon={result.points===null ? 'fa-solid fa-hourglass-half' : isRight ? 'fa-solid fa-circle-check' : isPart ? 'fa-solid fa-circle-half-stroke' : 'fa-solid fa-circle-xmark'} variant={result.points===null ? 'badge-mustard' : isRight ? 'badge-green' : isPart ? 'badge-slate' : 'badge-dark badge-bad'}></Badge>
            </>} isOpenAtStart={!isRight}>
                <p className="card-title whitespace-pre-line wrap-anywhere">{question.body}</p>
                <div><p className="label mb-[4px]">Student's answer</p><AnswerView type={question.type} answer={result.answer} options={question.options} onFile={onFile ? (file)=>onFile(result.answerId , file) : undefined}></AnswerView></div>
                {rightAnswer()!=='' && <div><p className="label mb-[4px]">Right answer</p><p className="wrap-anywhere">{rightAnswer()}</p></div>}
                {result.explanation && <div><p className="label mb-[4px]">Why</p><p className="whitespace-pre-line wrap-anywhere">{result.explanation}</p></div>}
                {result.feedback && <div><p className="label mb-[4px]">Feedback</p><p className="whitespace-pre-line wrap-anywhere">{result.feedback}</p></div>}
                {result.penaltyPoints!==null && <p className="error-text"><i className="fa-solid fa-triangle-exclamation"></i> {countWord(result.penaltyPoints , 'point')} taken off: {result.penaltyReason}</p>}
        </Accordion>
    )
}
