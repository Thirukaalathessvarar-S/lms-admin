import {AnswerField} from '../../components/form/AnswerField.tsx'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import type {ExamQuestionProps} from '../../interfaces/types.ts'

export function ExamQuestion({question , number , total , answer , saveState , failText , onAnswer , onFiles , onRetry , onMove , onCheck} : ExamQuestionProps){
    const isLast = number===total;

    return(
        <div id="exam-question" className="flex flex-col gap-[16px]">
            <div className="flex flex-wrap justify-between items-center gap-[8px]">
                <p className="meter-number">Question {number} of {total}</p>
                {saveState==='saving' && <p className="small-text"><i className="fa-solid fa-spinner fa-spin"></i> Saving</p>}
                {saveState==='saved' && <p className="label"><i className="fa-solid fa-check"></i> Saved</p>}
            </div>
            <h1 className="side-title whitespace-pre-line">{question.body}</h1>
            <div className="exam-choices"><AnswerField key={question.id} question={question} answer={answer} hasLetters={true} onAnswer={onAnswer} onFiles={onFiles}></AnswerField></div>
            <FailNote message={failText} onRetry={onRetry}></FailNote>
            <div className="exam-moves">
                {number > 1 ? <Button label="Previous" icon="fa-solid fa-arrow-left" variant="btn-line" onClick={()=>onMove(number - 2)}></Button> : <span></span>}
                {isLast ? <Button label="Check your answers" icon="fa-solid fa-list-check" variant="btn btn-main" onClick={onCheck}></Button> : <Button label="Next" variant="btn btn-main" onClick={()=>onMove(number)}><i className="fa-solid fa-arrow-right"></i></Button>}
            </div>
            {!isLast && <div><Button label="Check your answers" icon="fa-solid fa-list-check" variant="tap-link" onClick={onCheck}></Button></div>}
        </div>
    )
}
