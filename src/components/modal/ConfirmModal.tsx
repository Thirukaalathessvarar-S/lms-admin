import {useState} from 'react'
import {Modal} from './Modal.tsx'
import {Button} from '../common/Button.tsx'
import {FailNote} from '../common/FailNote.tsx'
import type {ConfirmModalProps} from '../../interfaces/types.ts'

// the submit stays in here , a page form around the modal would ask again
// with run the question stays open until the save ends , and shows what went wrong
export function ConfirmModal({icon , title , text , label , variant = 'btn' , actionIcon , action , run , onClose} : ConfirmModalProps){
    const [isBusy , setBusy] = useState<boolean>(false);
    const [failText , setFailText] = useState<string>('');

    async function handleConfirm(){
        if(!run){
            action?.();
            onClose();
            return;
        }
        if(isBusy){
            return;
        }
        setBusy(true);
        setFailText('');
        const message = await run();
        setBusy(false);
        setFailText(message);
    }

    return(
        <Modal title={title} isBusy={isBusy} onClose={onClose}>
            <form onSubmit={(event)=>{event.preventDefault();event.stopPropagation();handleConfirm()}} className="flex flex-col gap-[24px]">
                <div className="flex items-start gap-[16px]">
                    <span className="icon-box"><i className={`fa-solid ${icon}`}></i></span>
                    <p>{text}</p>
                </div>
                <FailNote message={failText}></FailNote>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant={variant.includes('btn-main') ? 'btn-line btn-line-main' : 'btn-quiet'} onClick={()=>{if(!isBusy){onClose()}}}></Button>
                    <Button label={label} icon={actionIcon} type="submit" variant={variant} isLoading={isBusy}></Button>
                </div>
            </form>
        </Modal>
    )
}
