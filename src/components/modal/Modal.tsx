import {useEffect} from 'react'
import {createPortal} from 'react-dom'
import useScrollLock from '../../hooks/UseScrollLock.ts'
import useLeaveGuard from '../../hooks/UseLeaveGuard.ts'
import {Button} from '../common/Button.tsx'
import type {ModalProps} from '../../interfaces/types.ts'

// body is the parent , so an aos transform on the caller can not trap the fixed overlay
// isBusy = a save runs , no way out closes the dialog until it ends
export function Modal({title , isWide , isBusy , onClose , children} : ModalProps){
    useScrollLock();
    useLeaveGuard({isDialog:true , mustHold:()=>Boolean(isBusy) , onHeld:()=>undefined});

    useEffect(()=>{
        function handleKey(event:KeyboardEvent){
            if(event.key==='Escape' && !isBusy){
                onClose();
            }
        }
        window.addEventListener('keydown' , handleKey);
        return ()=>{
            window.removeEventListener('keydown' , handleKey);
        };
    },[onClose , isBusy])

    return(
        <>
            {createPortal(
                <div className="modal-overlay">
                    <div className={`modal-card ${isWide ? 'modal-wide' : ''}`}>
                        <div className="flex justify-between items-start gap-[12px]">
                            <h3>{title}</h3>
                            <Button label="" icon="fa-solid fa-xmark" title="Close" variant="btn-icon" onClick={()=>{if(!isBusy){onClose()}}}></Button>
                        </div>
                        {children}
                    </div>
                </div>
            , document.body)}
        </>
    )
}
