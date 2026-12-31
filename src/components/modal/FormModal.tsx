import {useEffect , useRef , useState} from 'react'
import {createPortal} from 'react-dom'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import useLeaveGuard from '../../hooks/UseLeaveGuard.ts'
import {formText} from '../../utils/formText.ts'
import {FailNote} from '../common/FailNote.tsx'
import {Button} from '../common/Button.tsx'
import {ConfirmModal} from './ConfirmModal.tsx'
import type {FormModalProps} from '../../interfaces/types.ts'

// a dialog around a form : one save at a time , and no edit is dropped without a question
export function FormModal({title , saveLabel , saveVariant = 'btn' , isWide , isChanged , problems = [] , onSubmit , onClose , children} : FormModalProps){
    useScrollLock();
    const formRef = useRef<HTMLFormElement | null>(null);
    const startRef = useRef<string | null>(null);
    const leaveRef = useRef<()=>void>(onClose);
    const [isBusy , setBusy] = useState<boolean>(false);
    const [isAsking , setAsking] = useState<boolean>(false);
    const [failText , setFailText] = useState<string>('');
    const shown = problems.filter((problem)=>problem!=='');

    function hasChanges(){
        return Boolean(isChanged) || (startRef.current!==null && formText(formRef.current)!==startRef.current);
    }

    // the values before the first touch , lists that load late are in by then
    function handleTouch(){
        if(startRef.current===null){
            startRef.current = formText(formRef.current);
        }
    }

    function handleClose(){
        if(isBusy){
            return;
        }
        if(hasChanges()){
            leaveRef.current = onClose;
            setAsking(true);
            return;
        }
        onClose();
    }

    async function handleSubmit(){
        if(isBusy || !formRef.current){
            return;
        }
        setBusy(true);
        setFailText('');
        const message = await onSubmit(formRef.current);
        setBusy(false);
        setFailText(message);
        requestAnimationFrame(()=>formRef.current?.querySelector('.error-text')?.scrollIntoView({block:'center'}));
    }

    useLeaveGuard({isDialog:true , mustHold:()=>isBusy || hasChanges() , onHeld:(leave)=>{
        if(!isBusy){
            leaveRef.current = leave;
            setAsking(true);
        }
    }});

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
                                    <Button label={saveLabel} type="submit" variant={saveVariant} isLoading={isBusy}></Button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            , document.body)}
            {isAsking && <ConfirmModal icon="fa-pen" title="Discard Changes?" text="What you changed here is not saved." label="Discard" actionIcon="fa-solid fa-trash" variant="btn btn-error" action={()=>leaveRef.current()} onClose={()=>setAsking(false)}></ConfirmModal>}
        </>
    )
}
