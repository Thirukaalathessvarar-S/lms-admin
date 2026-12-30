import {useState} from 'react'
import {countWord} from '../../utils/format.ts'
import {isAnswered} from '../../utils/isAnswered.ts'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {ExamSummaryProps} from '../../interfaces/types.ts'

// every question with its state , before anything is handed in
export function ExamSummary({questions , answers , failedIds , isSending , sendError , onPick , onSubmit} : ExamSummaryProps){
    const [isAsking , setAsking] = useState<boolean>(false);
    const openCount = questions.filter((question)=>!isAnswered(answers[question.id])).length;
    const openText = openCount===0 ? 'Every question has an answer.' : `${countWord(openCount , 'question')} ${openCount===1 ? 'has' : 'have'} no answer yet.`;

    function stateLine(questionId:string){
        if(failedIds.includes(questionId)){
            return <span className="fail-text"><i className="fa-solid fa-xmark mt-[4px]"></i>Not saved</span>
        }
        return <span className="label">{isAnswered(answers[questionId]) ? 'Answered' : 'No answer yet'}</span>
    }

    return(
        <div className="flex flex-col gap-[24px]">
            <div><h1>Check Your Answers</h1><p className="mt-[6px]">{openText} Pick a question to go back to it.</p></div>
            <div className="flex flex-col items-start gap-[10px]">
                <Button label="Hand in the exam" icon="fa-solid fa-paper-plane" variant="btn btn-main" isLoading={isSending} onClick={()=>setAsking(true)}></Button>
                <FailNote message={sendError} onRetry={onSubmit}></FailNote>
            </div>
            <div className="flex flex-wrap justify-between gap-y-[6px]">
                {questions.map((question , index)=>(
                    <div key={question.id} className="w-[48%] max-lg:w-[100%] flex">
                        <Button label="" variant="summary-row" onClick={()=>onPick(index)}>
                            <span className={isAnswered(answers[question.id]) ? 'step-chip step-chip-done' : 'step-chip'}>{index + 1}{isAnswered(answers[question.id]) && <i className="fa-solid fa-check"></i>}</span>
                            <span className="flex-1 flex flex-col gap-[2px] overflow-hidden"><span className="line-clamp-2 text-[color:var(--headline)]">{question.body}</span>{stateLine(question.id)}</span>
                        </Button>
                    </div>
                ))}
            </div>
            {isAsking && <ConfirmModal icon="fa-paper-plane" title="Hand In Now?" text={`${openText} You can not change anything after this.`} label="Hand in" variant="btn btn-main" action={onSubmit} onClose={()=>setAsking(false)}></ConfirmModal>}
        </div>
    )
}
