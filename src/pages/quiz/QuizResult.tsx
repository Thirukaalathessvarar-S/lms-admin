import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {roundPercent} from '../../utils/workState.ts'
import {StudentResultCard} from '../../components/card/StudentResultCard.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {StatTile} from '../../components/common/StatTile.tsx'
import {QuizTries} from './QuizTries.tsx'
import type {AnswerResult , AttemptResultProps} from '../../interfaces/types.ts'

export function QuizResult({exitTo , exitLabel , onClose , onOpen} : AttemptResultProps){
    const attempt = useSelector((state:RootState)=>state.studentQuiz.attempt);

    if(!attempt){
        return null;
    }
    const results = attempt.results ?? [];

    function pointsOf(result:AnswerResult){
        return result.points ?? 0;
    }

    function isRight(result:AnswerResult){
        return result.maxMarks ? pointsOf(result) >= result.maxMarks : pointsOf(result) > 0;
    }

    const rightCount = results.filter(isRight).length;
    const partCount = results.filter((result)=>!isRight(result) && pointsOf(result) > 0).length;
    const maxPoints = results.reduce((sum , result)=>sum + (result.maxMarks ?? 1) , 0);
    const gotPoints = Math.round(results.reduce((sum , result)=>sum + pointsOf(result) , 0) * 10) / 10;
    const tiles = [
        {icon:'fa-solid fa-bullseye' , value:`${roundPercent(attempt.scorePercent)}%` , label:`Score, ${attempt.passPercent}% to pass`},
        {icon:'fa-solid fa-check' , value:rightCount , label:'Correct'},
        ...(partCount > 0 ? [{icon:'fa-solid fa-circle-half-stroke' , value:partCount , label:'Partly right'}] : []),
        {icon:'fa-solid fa-xmark' , value:results.length - rightCount - partCount , label:'Incorrect'}
    ];

    return(
        <div className="student-page">
            <div className="flex flex-col items-start gap-[20px]">
                <div>
                    <h1>{attempt.isPassed ? 'You Passed' : 'Not Passed This Time'}</h1>
                    <p className="mt-[6px]">{attempt.isPassed ? 'Well done. Go on with the next lesson.' : 'Look at the answers marked Incorrect below, then try again.'}{results.length > 0 && ` You got ${gotPoints}\u00a0of\u00a0${maxPoints}\u00a0points.`}</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-[20px] gap-y-[8px]">
                    {attempt.isPassed ? <LinkButton to={exitTo} label={exitLabel} icon="fa-solid fa-arrow-left" variant="btn btn-main"></LinkButton> : <Button label="Try again" icon="fa-solid fa-rotate-right" variant="btn btn-main" onClick={onClose}></Button>}
                    {!attempt.isPassed && <LinkButton to={exitTo} label={exitLabel} variant="tap-link"></LinkButton>}
                </div>
                <div className="tile-row w-[100%]">{tiles.map((tile)=><div key={tile.label} className={tiles.length===3 ? 'w-[32%] max-lg:w-[48%] flex' : 'w-[23.5%] max-lg:w-[48%] flex'}><StatTile icon={tile.icon} value={tile.value} label={tile.label}></StatTile></div>)}</div>
            </div>
            {results.length > 0 &&
                <section id="quiz-answers" className="flex flex-col gap-[14px]">
                    <ListHead title="Your Answers" count={`${results.length}\u00a0questions`} text="Correct ones are closed, tap one to open it."></ListHead>
                    {results.map((result , index)=><StudentResultCard key={result.answerId} result={result} number={index + 1}></StudentResultCard>)}
                </section>
            }
            <QuizTries shownId={attempt.id} onOpen={onOpen}></QuizTries>
        </div>
    )
}
