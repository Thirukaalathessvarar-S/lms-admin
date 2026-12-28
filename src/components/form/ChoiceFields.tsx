import {useState} from 'react'
import {CheckOption} from '../button/CheckOption.tsx'
import {Button} from '../common/Button.tsx'
import {Input} from '../common/Input.tsx'
import type {ChoiceFieldsProps , OptionRow} from '../../interfaces/types.ts'

export function ChoiceFields({isSingle , options , onChange} : ChoiceFieldsProps){
    // each row keeps its own id , so a removed row takes its text with it
    const [rows , setRows] = useState<OptionRow[]>(options.map((option , index)=>({...option , rowId:index})));
    const nextId = Math.max(0 , ...rows.map((row)=>row.rowId)) + 1;

    function saveRows(changed:OptionRow[]){
        setRows(changed);
        onChange(changed.map((row)=>({body:row.body , isCorrect:row.isCorrect})));
    }

    // a single choice has one right option , picking one clears the others
    function handleRight(rowId:number , isCorrect:boolean){
        saveRows(rows.map((row)=>row.rowId===rowId ? {...row , isCorrect} : isSingle ? {...row , isCorrect:false} : row));
    }

    return(
        <div className="flex flex-col gap-[12px]">
            <span className="label">Options *</span>
            <p className="small-text">Tick the right {isSingle ? 'one' : 'ones'}.</p>
            {rows.map((row , index)=>(
                <div key={row.rowId} className="flex items-end gap-[12px]">
                    <div className="w-[76%] max-sm:w-[64%]"><Input label={`Option ${index + 1}`} name={`option-${row.rowId}`} defaultValue={row.body} onChange={(body)=>saveRows(rows.map((item)=>item.rowId===row.rowId ? {...item , body} : item))}></Input></div>
                    <div className="pb-[12px]"><CheckOption label="Right" type={isSingle ? 'radio' : 'checkbox'} name="rightOption" isChecked={row.isCorrect} onChange={(isChecked)=>handleRight(row.rowId , isChecked)}></CheckOption></div>
                    {rows.length > 2 && <Button label="" icon="fa-solid fa-xmark" title={`Remove option ${index + 1}`} variant="btn-icon" onClick={()=>saveRows(rows.filter((item)=>item.rowId!==row.rowId))}></Button>}
                </div>
            ))}
            <div><Button label="Add option" icon="fa-solid fa-plus" variant="btn-text" onClick={()=>saveRows([...rows , {rowId:nextId , body:'' , isCorrect:false}])}></Button></div>
        </div>
    )
}
