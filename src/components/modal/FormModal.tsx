import {useEffect} from 'react'
import {createPortal} from 'react-dom'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import useFormSave from '../../hooks/UseFormSave.ts'
import {FailNote} from '../common/FailNote.tsx'
import {Button} from '../common/Button.tsx'
import {ConfirmModal} from './ConfirmModal.tsx'
import type {FormModalProps} from '../../interfaces/types.ts'

// a dialog around a form : one save at a time , and no edit is dropped without a question
export function FormModal({title , saveLabel , saveIcon , saveVariant = 'btn' , isWide , isChanged , problems = [] , onSubmit , onClose , children} : FormModalProps){
    useScrollLock();
    const {formRef , isBusy , isAsking , failText , setAsking , handleTouch , handleClose , handleSubmit , leave} = useFormSave({isChanged , onSubmit , onClose});
    const shown = problems.filter((problem)=>problem!=='');

    useEffect(()=>{
        function handleKey(event:KeyboardEvent){
            if(event.key==='Escape' && !isAsking){
                handleClose();
            }
        }
        window.addEventListener('keydown' , handleKey);
        return ()=>{
            window.removeEventListener('keydown' , handleKey);
        };
    })

    return(
        <>
            {createPortal(
                <div className="form-overlay">
                    <div className={isWide ? 'form-card form-card-wide' : 'form-card'}>
                        <div className="form-head"><h3>{title}</h3><Button label="" icon="fa-solid fa-xmark" title="Close" variant="btn-icon" onClick={handleClose}></Button></div>
                        <form ref={formRef} noValidate onFocusCapture={handleTouch} onPointerDownCapture={handleTouch} onSubmit={(event)=>{event.preventDefault();event.stopPropagation();handleSubmit()}} className="form-frame">
                            <div className="form-body">{children}</div>
                            <div className="form-foot">
                                {shown.length > 0 && <FailNote message={shown.length===1 ? shown[0] : `${shown.length} things need fixing. First: ${shown[0]}`}></FailNote>}
                                <FailNote message={failText}></FailNote>
                                <div className="flex flex-wrap justify-end gap-[12px]">
                                    <Button label="Cancel" variant="btn-line" onClick={handleClose}></Button>
                                    <Button label={saveLabel} icon={saveIcon} type="submit" variant={saveVariant} isLoading={isBusy}></Button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            , document.body)}
            {isAsking && <ConfirmModal icon="fa-pen" title="Discard Changes?" text="What you changed here is not saved." label="Discard" actionIcon="fa-solid fa-trash" variant="btn btn-error" action={leave} onClose={()=>setAsking(false)}></ConfirmModal>}
        </>
    )
}
