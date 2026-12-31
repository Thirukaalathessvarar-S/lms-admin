import {Button} from './Button.tsx'
import type {StepMovesProps} from '../../interfaces/types.ts'

// previous on the left edge , the way on always on the right edge , one row at every width
export function StepMoves({onPrevious , children} : StepMovesProps){
    return(
        <div className="step-moves">
            {onPrevious && <Button label="Previous" icon="fa-solid fa-arrow-left" variant="btn-line btn-line-main" onClick={onPrevious}></Button>}
            <div className="ml-auto">{children}</div>
        </div>
    )
}
