import DatePicker from 'react-datepicker'
import {ErrorText} from './ErrorText.tsx'
import type {DateInputProps} from '../../interfaces/types.ts'

export function DateInput({label , value , hasTime , isRequired , error , onChange} : DateInputProps){
    return(
        <div>
            <span className="block label mb-[6px]">{label}{isRequired && ' *'}</span>
            <DatePicker selected={value ? new Date(value) : null} onChange={(date:Date | null)=>onChange(date ? date.toISOString() : '')} showTimeSelect={hasTime} timeIntervals={15} timeCaption="Time" dateFormat={hasTime ? 'd MMM yyyy, h:mm aa' : 'd MMM yyyy'} placeholderText={hasTime ? 'Pick a date and time' : 'Pick a date'} autoComplete="off" className={`input ${error ? 'input-error' : ''}`}></DatePicker>
            <ErrorText message={error}></ErrorText>
        </div>
    )
}
