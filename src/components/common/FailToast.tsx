import {Button} from './Button.tsx'
import type {FailToastProps} from '../../interfaces/types.ts'

export function FailToast({message , onRetry , onClose} : FailToastProps){
    return(
        <div className="flex flex-col items-start gap-[4px]">
            <p className="wrap-anywhere">{message}</p>
            <div className="flex flex-wrap gap-x-[18px]">
                <Button label="Try again" icon="fa-solid fa-rotate-right" variant="tap-link" onClick={()=>{onClose();onRetry()}}></Button>
                <Button label="Close" icon="fa-solid fa-xmark" variant="tap-link" onClick={onClose}></Button>
            </div>
        </div>
    )
}
