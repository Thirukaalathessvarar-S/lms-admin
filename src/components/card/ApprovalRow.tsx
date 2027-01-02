import {useState} from 'react'
import {Avatar} from '../common/Avatar.tsx'
import {Button} from '../common/Button.tsx'
import {Rating} from '../common/Rating.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {ConfirmModal} from '../modal/ConfirmModal.tsx'
import {NoteModal} from '../modal/NoteModal.tsx'
import type {ApprovalRowProps , MenuAction} from '../../interfaces/types.ts'

export function ApprovalRow({title , text , note , isBusy , canAskChanges , person , rating , rejectTitle , rejectText , onApprove , onDecide , onRefresh , children} : ApprovalRowProps){
    const [decision , setDecision] = useState<'reject' | 'request-changes' | ''>('');
    const actions: MenuAction[] = [{label:'Reject' , icon:'fa-solid fa-circle-xmark' , onPick:()=>setDecision('reject')}];
    if(canAskChanges){
        actions.unshift({label:'Ask for changes' , icon:'fa-solid fa-comment-dots' , onPick:()=>setDecision('request-changes')});
    }

    // the dialog stays open and tells what went wrong
    async function handleDecide(note:string){
        if(decision===''){
            return '';
        }
        const message = await onDecide(decision , note);
        if(message===''){
            setDecision('');
        }
        return message;
    }

    function handleClose(){
        setDecision('');
        onRefresh();
    }

    return(
        <div className="row-card">
            <div className="w-[58%] max-lg:w-[100%] flex flex-col gap-[4px]">
                <p className="card-title flex items-center gap-[10px]">{person && <Avatar name={person} isSmall></Avatar>}{title}</p>
                {rating!==undefined && <div><Rating average={rating}></Rating></div>}
                <p className="small-text wrap-anywhere">{text}</p>
                {note && <p className="line-clamp-4 wrap-anywhere">{note}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-[8px]">
                {children}
                <Button label="Approve" icon="fa-solid fa-check" variant="btn btn-small" isLoading={isBusy} onClick={onApprove}></Button>
                <RowMenu title={`More for ${title}`} actions={actions}></RowMenu>
            </div>
            {decision!=='' && canAskChanges && <NoteModal title={decision==='reject' ? rejectTitle : 'Ask for Changes'} about={title} text={decision==='reject' ? 'The teacher reads this note, so say why.' : 'The teacher reads this note, so say what has to change.'} label={decision==='reject' ? 'Reject' : 'Send note'} isHard={decision==='reject'} run={handleDecide} onClose={handleClose}></NoteModal>}
            {decision==='reject' && !canAskChanges && <ConfirmModal icon="fa-circle-xmark" title={rejectTitle} text={rejectText ?? ''} label="Reject" actionIcon="fa-solid fa-xmark" variant="btn btn-error" run={()=>handleDecide('')} onClose={handleClose}></ConfirmModal>}
        </div>
    )
}
