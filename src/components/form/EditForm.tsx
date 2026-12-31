import useFormSave from '../../hooks/UseFormSave.ts'
import {Button} from '../common/Button.tsx'
import {FailNote} from '../common/FailNote.tsx'
import {ConfirmModal} from '../modal/ConfirmModal.tsx'
import type {EditFormProps} from '../../interfaces/types.ts'

// a form that fills the page : its buttons stay in view , and every way out asks before edits are lost
export function EditForm({title , text , badges , saveLabel , isChanged , isPage , problems = [] , beside , onSubmit , onClose , children} : EditFormProps){
    const {formRef , isBusy , isAsking , failText , setAsking , handleTouch , handleClose , handleSubmit , leave} = useFormSave({isChanged , hasLinks:true , isPage , onSubmit , onClose});
    const shown = problems.filter((problem)=>problem!=='');

    return(
        <div id="edit-form" className={isBusy ? 'edit-form form-busy' : 'edit-form'}>
            {title &&
                <div className="flex flex-col items-start gap-[8px]">
                    <h1>{title}</h1>
                    {badges}
                    {text && <p className="wrap-anywhere">{text}</p>}
                </div>
            }
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[36px]">
                <form ref={formRef} noValidate onFocusCapture={handleTouch} onPointerDownCapture={handleTouch} onSubmit={(event)=>{event.preventDefault();handleSubmit()}} className={beside ? 'w-[40%] max-lg:w-[100%] flex flex-col gap-[20px]' : 'w-[100%] flex flex-col gap-[20px]'}>{children}</form>
                {beside && <div className="w-[55%] max-lg:w-[100%]">{beside}</div>}
            </div>
            <div className="save-bar">
                <div className="flex flex-col gap-[6px]">
                    {shown.length > 0 && <FailNote message={shown.length===1 ? shown[0] : `${shown.length} things need fixing. First: ${shown[0]}`}></FailNote>}
                    <FailNote message={failText}></FailNote>
                    {isBusy && <p className="label">Saving. This page stays open until it is done.</p>}
                </div>
                <div className="btn-group">
                    <Button label="Cancel" variant="btn-line" onClick={handleClose}></Button>
                    <Button label={saveLabel} isLoading={isBusy} onClick={handleSubmit}></Button>
                </div>
            </div>
            {isAsking && <ConfirmModal icon="fa-pen" title="Discard Changes?" text="What you changed here is not saved." label="Discard" actionIcon="fa-solid fa-trash" variant="btn btn-error" action={leave} onClose={()=>setAsking(false)}></ConfirmModal>}
        </div>
    )
}
