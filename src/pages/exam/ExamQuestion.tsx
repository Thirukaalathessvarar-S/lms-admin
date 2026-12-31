import {AnswerField} from '../../components/form/AnswerField.tsx'
import {Button} from '../../components/common/Button.tsx'
import {StepMoves} from '../../components/common/StepMoves.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import type {ExamQuestionProps} from '../../interfaces/types.ts'

export function ExamQuestion({title , question , number , total , answer , saveState , failText , onAnswer , onFiles , onRetry , onMove , onCheck} : ExamQuestionProps){
    const isLast = number===total;

    return(
        <div id="exam-question" className="flex flex-col gap-[16px]">
            <div className="flex flex-wrap justify-between items-center gap-[8px]">
                <p className="hidden max-md:block w-[100%] eyebrow wrap-anywhere">{title}</p>
                <p className="meter-number">Question {number} of {total}</p>
                {saveState==='saving' && <p className="small-text"><i className="fa-solid fa-spinner fa-spin"></i> {question.type==='file_upload' ? 'Uploading your file' : 'Saving'}</p>}
                {saveState==='saved' && <p className="label"><i className="fa-solid fa-check"></i> Saved</p>}
            </div>
            <h1 className="side-title whitespace-pre-line">{question.body}</h1>
            <div className="exam-choices"><AnswerField key={question.id} question={question} answer={answer} hasLetters={true} onAnswer={onAnswer} onFiles={onFiles}></AnswerField></div>
            <FailNote message={failText} onRetry={onRetry}></FailNote>
            <StepMoves onPrevious={number > 1 ? ()=>onMove(number - 2) : undefined}>
                {isLast ? <Button label="Check answers" icon="fa-solid fa-list-check" variant="btn btn-main" onClick={onCheck}></Button> : <Button label="Next" variant="btn btn-main" onClick={()=>onMove(number)}><i className="fa-solid fa-arrow-right"></i></Button>}
            </StepMoves>
            {!isLast && <div><Button label="Check answers" icon="fa-solid fa-list-check" variant="tap-link" onClick={onCheck}></Button></div>}
        </div>
    )
}
