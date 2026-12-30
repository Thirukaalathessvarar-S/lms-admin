import type {CheckOptionProps} from '../../interfaces/types.ts'

export function CheckOption({label , letter , name , type = 'checkbox' , variant = '' , isChecked , defaultChecked , isDisabled , onChange} : CheckOptionProps){
    const look = `check-box ${type==='radio' ? 'radio-box' : ''}`;

    return(
        <label className={`check-option ${variant}`}>
            {onChange ?
                <input type={type} name={name} checked={isChecked ?? false} disabled={isDisabled} onChange={(event)=>onChange(event.target.checked)} className={look}></input>
                : <input type={type} name={name} value="true" defaultChecked={defaultChecked} disabled={isDisabled} className={look}></input>
            }
            {letter && <span className="letter-box">{letter}</span>}
            <span className="flex-1 whitespace-pre-line">{label}</span>
        </label>
    )
}
