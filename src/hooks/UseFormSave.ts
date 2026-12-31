import {useRef , useState} from 'react'
import useLeaveGuard from './UseLeaveGuard.ts'
import {formText} from '../utils/formText.ts'
import type {FormSaveProps} from '../interfaces/types.ts'

// one save at a time , and no edit of a form is dropped without a question
export default function useFormSave({isChanged , hasLinks , isPage , onSubmit , onClose} : FormSaveProps){
    const formRef = useRef<HTMLFormElement | null>(null);
    const startRef = useRef<string | null>(null);
    const leaveRef = useRef<()=>void>(onClose);
    const [isBusy , setBusy] = useState<boolean>(false);
    const [isAsking , setAsking] = useState<boolean>(false);
    const [failText , setFailText] = useState<string>('');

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

    useLeaveGuard({isDialog:true , hasLinks , isPage , mustHold:()=>isBusy || hasChanges() , onHeld:(leave)=>{
        if(!isBusy){
            leaveRef.current = leave;
            setAsking(true);
        }
    }});

    return {formRef , isBusy , isAsking , failText , setAsking , handleTouch , handleClose , handleSubmit , leave:()=>leaveRef.current()};
}
