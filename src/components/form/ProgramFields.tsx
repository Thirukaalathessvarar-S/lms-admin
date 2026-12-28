import {useState} from 'react'
import {CheckOption} from '../button/CheckOption.tsx'
import {Button} from '../common/Button.tsx'
import {CodeEditor} from '../common/CodeEditor.tsx'
import {Input} from '../common/Input.tsx'
import type {SettingsFieldsProps , TestRow} from '../../interfaces/types.ts'

// python and javascript : the teacher's solution and the tests every answer has to pass
export function ProgramFields({settings , onChange} : SettingsFieldsProps){
    const [rows , setRows] = useState<TestRow[]>((settings.testCases ?? []).map((test , index)=>({...test , rowId:index})));
    const nextId = Math.max(0 , ...rows.map((row)=>row.rowId)) + 1;

    function saveRows(changed:TestRow[]){
        setRows(changed);
        onChange({testCases:changed.map((row)=>({input:row.input , expectedOutput:row.expectedOutput , isHidden:row.isHidden}))});
    }

    return(
        <div className="flex flex-col gap-[16px]">
            <CodeEditor label="Your solution *" name="referenceSolution" value={settings.referenceSolution ?? ''} onChange={(value)=>onChange({referenceSolution:value})}></CodeEditor>
            <div><span className="label">Tests *</span><p className="small-text">{settings.language==='javascript' ? 'The input is in the variable input.' : 'The input arrives with input().'} The printed text has to match.</p></div>
            {rows.map((row , index)=>(
                <div key={row.rowId} className="flex flex-col gap-[10px]">
                    <div className="flex max-sm:flex-col justify-between gap-y-[10px]">
                        <div className="w-[48%] max-sm:w-[100%]"><Input label={`Test ${index + 1}: input`} name={`testInput-${row.rowId}`} defaultValue={row.input} isTextarea={true} onChange={(input)=>saveRows(rows.map((item)=>item.rowId===row.rowId ? {...item , input} : item))}></Input></div>
                        <div className="w-[48%] max-sm:w-[100%]"><Input label="Printed text" name={`testOutput-${row.rowId}`} defaultValue={row.expectedOutput} isTextarea={true} onChange={(expectedOutput)=>saveRows(rows.map((item)=>item.rowId===row.rowId ? {...item , expectedOutput} : item))}></Input></div>
                    </div>
                    <div className="flex justify-between items-center gap-[12px]">
                        <CheckOption label="Hidden from students" isChecked={row.isHidden} onChange={(isHidden)=>saveRows(rows.map((item)=>item.rowId===row.rowId ? {...item , isHidden} : item))}></CheckOption>
                        {rows.length > 1 && <Button label="Remove test" variant="btn-text" onClick={()=>saveRows(rows.filter((item)=>item.rowId!==row.rowId))}></Button>}
                    </div>
                </div>
            ))}
            <div><Button label="Add test" icon="fa-solid fa-plus" variant="btn-text" onClick={()=>saveRows([...rows , {rowId:nextId , input:'' , expectedOutput:'' , isHidden:false}])}></Button></div>
        </div>
    )
}
