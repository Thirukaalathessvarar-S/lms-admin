import {AnswerField} from '../../components/form/AnswerField.tsx'
import {Button} from '../../components/common/Button.tsx'
import {isAnswered} from '../../utils/isAnswered.ts'
import type {QuizQuestionProps} from '../../interfaces/types.ts'

// one question , its letters and the one way on
export function QuizQuestion({question , number , total , answer , isSubmitting , onAnswer , onMove , onHandIn} : QuizQuestionProps){
    const isLast = number===total;

    return(
        <div id="quiz-question" className="flex flex-col gap-[16px]">
            <div className="flex flex-wrap justify-between items-center gap-[8px]">
                <p className="meter-number">Question {number} of {total}</p>
                {isAnswered(answer) && <p className="label"><i className="fa-solid fa-check"></i> Saved on this device until you hand in</p>}
            </div>
            <h1 className="side-title whitespace-pre-line wrap-anywhere">{question.body}</h1>
            <div className="exam-choices"><AnswerField key={question.id} question={question} answer={answer} hasLetters={true} onAnswer={onAnswer}></AnswerField></div>
            <div className="exam-moves">
                {number > 1 ? <Button label="Previous" icon="fa-solid fa-arrow-left" variant="btn-line" onClick={()=>onMove(number - 2)}></Button> : <span></span>}
                {isLast ? <Button label="Hand in" icon="fa-solid fa-paper-plane" variant="btn btn-main" isLoading={isSubmitting} onClick={onHandIn}></Button> : <Button label="Next" variant="btn btn-main" onClick={()=>onMove(number)}><i className="fa-solid fa-arrow-right"></i></Button>}
            </div>
        </div>
    )
}
