import {useState} from 'react'
import {examTypeOptions} from '../../constants/menuProps.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {countWord} from '../../utils/format.ts'
import {Button} from '../common/Button.tsx'
import {ListHead} from '../common/ListHead.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {ConfirmModal} from '../modal/ConfirmModal.tsx'
import {QuestionEditor} from './QuestionEditor.tsx'
import type {QuestionContent , QuestionPoolProps} from '../../interfaces/types.ts'

// the questions of a quiz or an exam before it is saved , one at a time opens in the editor
export function QuestionPool({kind , courseId , questions , onChange , onWriting} : QuestionPoolProps){
    const [openIndex , setOpenIndex] = useState<number>(-1);        // -1 = closed , the list length = a new one
    const [removeIndex , setRemoveIndex] = useState<number>(-1);
    const listClass = useStillList(questions.length , questions.map((question)=>question.id ?? question.body).join());

    function handleOpen(index:number){
        setOpenIndex(index);
        onWriting(index!==-1);
    }

    function handleSave(question:QuestionContent){
        onChange(openIndex===questions.length ? [...questions , question] : questions.map((item , index)=>index===openIndex ? question : item));
        handleOpen(-1);
    }

    function handleMove(index:number , step:number){
        const moved = [...questions];
        [moved[index] , moved[index + step]] = [moved[index + step] , moved[index]];
        onChange(moved);
    }

    function rowActions(index:number){
        return [
            ...(index > 0 ? [{label:'Move up' , icon:'fa-solid fa-arrow-up' , onPick:()=>handleMove(index , -1)}] : []),
            ...(index < questions.length - 1 ? [{label:'Move down' , icon:'fa-solid fa-arrow-down' , onPick:()=>handleMove(index , 1)}] : []),
            {label:'Remove' , icon:'fa-solid fa-trash' , onPick:()=>setRemoveIndex(index)}
        ];
    }

    return(
        <div className="flex flex-col gap-[20px]">
            <ListHead title="Questions" count={questions.length > 0 ? countWord(questions.length , 'question') : undefined} text={questions.length===0 && openIndex===-1 ? 'No question yet. Add the first one.' : undefined}>
                {openIndex===-1 && <Button label="Add question" icon="fa-solid fa-plus" variant="btn-line" onClick={()=>handleOpen(questions.length)}></Button>}
            </ListHead>
            <div className={listClass}>
                {questions.map((question , index)=>(
                    openIndex===index ? <QuestionEditor key={`edit-${index}`} kind={kind} courseId={courseId} question={question} onSave={handleSave} onCancel={()=>handleOpen(-1)}></QuestionEditor>
                        : <div key={`${question.id ?? 'new'}-${index}`} className="list-row">
                            <span className="icon-box font-bold">{index + 1}</span>
                            <div className="flex-1 flex flex-col items-start gap-[2px]">
                                <p title={question.body} className="card-title line-clamp-2 wrap-anywhere">{question.body}</p>
                                <p className="small-text">{examTypeOptions.find((option)=>option.value===question.type)?.label}{kind==='exam' && `, ${countWord(question.marks ?? 1 , 'mark')}`}</p>
                                {openIndex===-1 && <div className="flex flex-wrap gap-x-[20px]"><Button label={`Edit question ${index + 1}`} icon="fa-solid fa-pen" variant="tap-link" onClick={()=>handleOpen(index)}></Button><RowMenu title={`More for question ${index + 1}`} label="More" actions={rowActions(index)}></RowMenu></div>}
                            </div>
                        </div>
                ))}
                {openIndex===questions.length && <QuestionEditor key="new" kind={kind} courseId={courseId} question={null} onSave={handleSave} onCancel={()=>handleOpen(-1)}></QuestionEditor>}
            </div>
            {removeIndex!==-1 && <ConfirmModal icon="fa-trash" title={`Remove Question ${removeIndex + 1}?`} text={`"${questions[removeIndex]?.body}" leaves the list. It is gone once you save.`} label="Remove question" actionIcon="fa-solid fa-trash" variant="btn btn-error" action={()=>onChange(questions.filter((_ , place)=>place!==removeIndex))} onClose={()=>setRemoveIndex(-1)}></ConfirmModal>}
        </div>
    )
}
