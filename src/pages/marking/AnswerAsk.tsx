import {MarkModal} from '../../components/modal/MarkModal.tsx'
import {PenaltyModal} from '../../components/modal/PenaltyModal.tsx'
import type {AnswerAskProps} from '../../interfaces/types.ts'

// the open dialog of one answer
export function AnswerAsk({kind , ask , answer , onClose} : AnswerAskProps){
    if(!answer){
        return null;
    }
    if(ask==='mark'){
        return <MarkModal answer={answer} onClose={onClose}></MarkModal>
    }
    if(ask==='suggest' || ask==='apply'){
        return <PenaltyModal kind={kind} answer={answer} isSuggestion={ask==='suggest'} onClose={onClose}></PenaltyModal>
    }
    return null;
}
