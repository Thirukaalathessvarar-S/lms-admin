import {useEffect} from 'react'
import {isAnswered} from '../../utils/isAnswered.ts'
import {Button} from '../../components/common/Button.tsx'
import type {ExamStepsProps} from '../../interfaces/types.ts'

// current : a thick border , answered : a tick , open : empty
export function ExamSteps({questions , answers , current , onPick} : ExamStepsProps){

    // the strip of a small screen follows the open question
    useEffect(()=>{
        const list = document.getElementById('exam-steps');
        const chip = list?.children[current];
        if(list && chip instanceof HTMLElement){
            list.scrollLeft = chip.offsetLeft - list.offsetLeft - 52;
        }
    },[current])

    function look(index:number , isDone:boolean){
        return `step-chip ${isDone ? 'step-chip-done' : ''} ${index===current ? 'step-chip-current' : ''}`;
    }

    return(
        <div id="exam-steps" className="step-list">
            {questions.map((question , index)=>{
                const isDone = isAnswered(answers[question.id]);
                return <Button key={question.id} label={String(index + 1)} title={`Question ${index + 1}, ${isDone ? 'answered' : 'not answered'}`} variant={look(index , isDone)} onClick={()=>onPick(index)}>{isDone && <i className="fa-solid fa-check"></i>}</Button>
            })}
        </div>
    )
}
