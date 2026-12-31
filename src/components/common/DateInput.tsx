import {useState} from 'react'
import DatePicker from 'react-datepicker'
import {BAD_DATE , dateText , readDate} from '../../utils/readDate.ts'
import {ErrorText} from './ErrorText.tsx'
import type {DateInputProps} from '../../interfaces/types.ts'

// isTyped : a typed date is read when the user leaves the field , and stays there when it is no date
export function DateInput({label , value , hasTime = false , isRequired , isTyped , error , onChange} : DateInputProps){
    const [typed , setTyped] = useState<string | null>(null);
    const [isOpen , setOpen] = useState<boolean>(false);
    const isBad = value===BAD_DATE;
    const message = error || (isBad ? `Use a date like ${hasTime ? '15 Jan 2027, 5:30 pm' : '15 Jan 2027'}` : '');

    function handleRead(){
        if(typed===null){
            return;
        }
        const read = readDate(typed , hasTime);
        onChange(read);
        if(read!==BAD_DATE){
            setTyped(null);
        }
    }

    function handleType(text:unknown){
        if(typeof text!=='string'){
            return;
        }
        setTyped(text);
        if(isBad){
            onChange('');
        }
    }

    function handlePick(date:Date | null){
        setTyped(null);
        onChange(date ? date.toISOString() : '');
    }

    if(!isTyped){
        return(
            <div>
                <span className="block label mb-[6px]">{label}{isRequired && ' *'}</span>
                <DatePicker selected={value ? new Date(value) : null} onChange={(date:Date | null)=>onChange(date ? date.toISOString() : '')} showTimeSelect={hasTime} timeIntervals={15} timeCaption="Time" dateFormat={hasTime ? 'd MMM yyyy, h:mm aa' : 'd MMM yyyy'} placeholderText={hasTime ? 'Pick a date and time' : 'Pick a date'} autoComplete="off" className={`input ${error ? 'input-error' : ''}`}></DatePicker>
                <ErrorText message={error}></ErrorText>
            </div>
        )
    }
    return(
        <div onBlur={handleRead} onKeyDownCapture={(event)=>{if(event.key==='Enter' && typed!==null){event.preventDefault();event.stopPropagation();handleRead()}}} onKeyDown={(event)=>{if(event.key==='Escape' && isOpen){event.stopPropagation()}}}>
            <span className="block label mb-[6px]">{label}{isRequired && ' *'}</span>
            <DatePicker selected={value && !isBad ? new Date(value) : null} value={typed ?? dateText(value , hasTime)} onChange={handlePick} onChangeRaw={(event)=>{if(event){event.preventDefault();handleType((event.target as HTMLInputElement).value)}}} onCalendarOpen={()=>setOpen(true)} onCalendarClose={()=>setOpen(false)} timeFormat="h:mm aaa" showTimeSelect={hasTime} timeIntervals={15} timeCaption="Time" dateFormat={hasTime ? 'd MMM yyyy, h:mm aaa' : 'd MMM yyyy'} placeholderText={hasTime ? 'Date and time' : 'Pick a date'} popperProps={{strategy:'fixed'}} autoComplete="off" className={`input ${message ? 'input-error' : ''}`}></DatePicker>
            <ErrorText message={message}></ErrorText>
        </div>
    )
}
