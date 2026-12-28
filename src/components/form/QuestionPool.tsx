import {useState} from 'react'
import {examTypeOptions} from '../../constants/menuProps.ts'
import {countWord} from '../../utils/format.ts'
import {Button} from '../common/Button.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {QuestionEditor} from './QuestionEditor.tsx'
import type {QuestionContent , QuestionPoolProps} from '../../interfaces/types.ts'

// the questions of a quiz or an exam before it is saved , one at a time opens in the editor
export function QuestionPool({kind , courseId , questions , onChange} : QuestionPoolProps){
    const [openIndex , setOpenIndex] = useState<number>(-1);        // -1 = closed , the list length = a new one

    function handleSave(question:QuestionContent){
        onChange(openIndex===questions.length ? [...questions , question] : questions.map((item , index)=>index===openIndex ? question : item));
        setOpenIndex(-1);
    }

    function handleMove(index:number , step:number){
        const moved = [...questions];
        [moved[index] , moved[index + step]] = [moved[index + step] , moved[index]];
        onChange(moved);
    }

    function rowActions(index:number){
        return [
            {label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>setOpenIndex(index)},
            ...(index > 0 ? [{label:'Move up' , icon:'fa-solid fa-arrow-up' , onPick:()=>handleMove(index , -1)}] : []),
            ...(index < questions.length - 1 ? [{label:'Move down' , icon:'fa-solid fa-arrow-down' , onPick:()=>handleMove(index , 1)}] : []),
            {label:'Remove' , icon:'fa-solid fa-trash' , onPick:()=>onChange(questions.filter((_ , place)=>place!==index))}
        ];
    }

    return(
        <div className="flex flex-col gap-[12px]">
            <div className="flex flex-wrap justify-between items-center gap-[12px]">
                <h3>{questions.length===0 ? 'Questions' : countWord(questions.length , 'question')}</h3>
                {openIndex===-1 && <Button label="Add question" icon="fa-solid fa-plus" variant="btn-secondary btn-small" onClick={()=>setOpenIndex(questions.length)}></Button>}
            </div>
            {questions.length===0 && openIndex===-1 && <p>No question yet. Add the first one.</p>}
            {questions.map((question , index)=>(
                openIndex===index ? <QuestionEditor key={`edit-${index}`} kind={kind} courseId={courseId} question={question} onSave={handleSave} onCancel={()=>setOpenIndex(-1)}></QuestionEditor>
                    : <div key={`${question.id ?? 'new'}-${index}`} className="row-card row-card-nowrap">
                        <div className="w-[84%] flex flex-col gap-[4px]"><p className="card-title line-clamp-2 wrap-anywhere">{index + 1}. {question.body}</p><p className="small-text">{examTypeOptions.find((option)=>option.value===question.type)?.label}{kind==='exam' && ` · ${countWord(question.marks ?? 1 , 'mark')}`}</p></div>
                        {openIndex===-1 && <RowMenu title={`Actions for question ${index + 1}`} actions={rowActions(index)}></RowMenu>}
                    </div>
            ))}
            {openIndex===questions.length && <QuestionEditor key="new" kind={kind} courseId={courseId} question={null} onSave={handleSave} onCancel={()=>setOpenIndex(-1)}></QuestionEditor>}
        </div>
    )
}
