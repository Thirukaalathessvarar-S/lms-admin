import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveOverride} from '../../store/asyncThunk/examAccessThunk.ts'
import {overrideSchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {studentName} from '../../utils/format.ts'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {DateInput} from '../common/DateInput.tsx'
import {SearchSelect} from '../common/SearchSelect.tsx'
import {Button} from '../common/Button.tsx'
import {ErrorText} from '../common/ErrorText.tsx'
import type {OverrideErrors , OverrideField , OverrideModalProps , OverrideValues} from '../../interfaces/types.ts'

// more time , a later closing date or more attempts for one student
export function OverrideModal({examId , override , onClose} : OverrideModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const saving = useSelector((state:RootState)=>state.examAccess.saving);
    const [extendedUntil , setExtendedUntil] = useState<string>(override?.extendedUntil ?? '');
    const [errors , setErrors] = useState<OverrideErrors>({});

    function clearError(field:OverrideField){
        setErrors((prev)=>({...prev , [field]:'' , extra:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const studentId = String(data.studentId ?? '');
        const stateErrors: OverrideErrors = !override && studentId==='' ? {studentId:'Student is required'} : {};
        try{
            const values: OverrideValues = await overrideSchema.validate(data , {abortEarly:false});
            if(values.extraMinutes===0 && values.extraAttempts===0 && extendedUntil===''){
                stateErrors.extra = 'Give extra minutes, extra attempts or a later closing date';
            }
            if(Object.keys(stateErrors).length > 0){
                setErrors(stateErrors);
                return;
            }
            setErrors({});
            const body = {extraSeconds:values.extraMinutes * 60 , extendedUntil:extendedUntil || null , extraAttempts:values.extraAttempts , reason:values.reason};
            await dispatch(saveOverride({examId , id:override?.id , body:override ? body : {...body , studentId} , token})).unwrap();
            toast.success(override ? 'extra time changed' : 'extra time given');
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...stateErrors});
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not save the extra time');
        }
    }

    return(
        <Modal title={override ? 'Edit Extra Time' : 'Give Extra Time'} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[18px]">
                {override ? <p>For {studentName(names , override.studentId)}</p> : <SearchSelect label="Student" name="studentId" options={Object.entries(names).map(([value , label])=>({value , label}))} placeholder="Type a name" isRequired={true} error={errors.studentId} onChange={()=>clearError('studentId')}></SearchSelect>}
                <div className="flex justify-between items-start">
                    <div className="w-[47%]"><Input label="Extra minutes" name="extraMinutes" inputMode="numeric" defaultValue={override ? Math.round(override.extraSeconds / 60) : 0} isRequired={true} error={errors.extraMinutes} onChange={()=>clearError('extraMinutes')}></Input></div>
                    <div className="w-[47%]"><Input label="Extra attempts" name="extraAttempts" inputMode="numeric" defaultValue={override?.extraAttempts ?? 0} isRequired={true} error={errors.extraAttempts} onChange={()=>clearError('extraAttempts')}></Input></div>
                </div>
                <DateInput label="Stays open until" value={extendedUntil} hasTime={true} onChange={(value)=>{setExtendedUntil(value);clearError('extra')}}></DateInput>
                <ErrorText message={errors.extra}></ErrorText>
                <Input label="Reason" name="reason" placeholder="Ill on the exam day" defaultValue={override?.reason} isRequired={true} isTextarea={true} error={errors.reason} onChange={()=>clearError('reason')}></Input>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label="Save" type="submit" isLoading={saving}></Button>
                </div>
            </form>
        </Modal>
    )
}
