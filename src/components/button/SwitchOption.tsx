import {CheckOption} from './CheckOption.tsx'
import type {SwitchOptionProps} from '../../interfaces/types.ts'

// a yes or no setting : its name , what it does and a switch
export function SwitchOption({label , help , name , defaultChecked} : SwitchOptionProps){
    return(
        <div className="switch-row">
            <CheckOption label={label} name={name} defaultChecked={defaultChecked} variant="switch-option"></CheckOption>
            <p className="caption">{help}</p>
        </div>
    )
}
