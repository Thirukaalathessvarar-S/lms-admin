import {Button} from './Button.tsx'
import type {FailNoteProps} from '../../interfaces/types.ts'

// says what failed , right beside it , with the way to try again
export function FailNote({message , onRetry} : FailNoteProps){
    if(message===''){
        return null;
    }
    return(
        <div className="fail-note">
            <p className="fail-text"><i className="fa-solid fa-xmark mt-[4px]"></i>{message}</p>
            {onRetry && <Button label="Try again" icon="fa-solid fa-rotate-right" variant="tap-link" onClick={onRetry}></Button>}
        </div>
    )
}
