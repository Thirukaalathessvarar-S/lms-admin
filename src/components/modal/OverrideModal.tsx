import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveOverride} from '../../store/asyncThunk/examAccessThunk.ts'
import {overrideSchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {failLine} from '../../utils/failLine.ts'
import {studentName} from '../../utils/format.ts'
import {dateProblem} from '../../utils/readDate.ts'
import {FormModal} from './FormModal.tsx'
import {Input} from '../common/Input.tsx'
import {DateInput} from '../common/DateInput.tsx'
import {SearchSelect} from '../common/SearchSelect.tsx'
import {ErrorText} from '../common/ErrorText.tsx'
import type {OverrideErrors , OverrideField , OverrideModalProps , OverrideValues} from '../../interfaces/types.ts'

// more time , a later closing date or more attempts for one student
export function OverrideModal({examId , override , onClose} : OverrideModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const saveLabel = override ? 'Save extra time' : 'Give extra time';
    const [extendedUntil , setExtendedUntil] = useState<string>(override?.extendedUntil ?? '');
    const [errors , setErrors] = useState<OverrideErrors>({});

    function clearError(field:OverrideField){
        setErrors((prev)=>({...prev , [field]:'' , extra:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const studentId = String(data.studentId ?? '');
        const stateErrors: OverrideErrors = !override && studentId==='' ? {studentId:'Student is required'} : {};
        const untilError = extendedUntil==='' ? '' : dateProblem('Stays open until' , extendedUntil , true);
        if(untilError!==''){
            stateErrors.until = untilError;
        }
        try{
            const values: OverrideValues = await overrideSchema.validate(data , {abortEarly:false});
            if(values.extraMinutes===0 && values.extraAttempts===0 && extendedUntil===''){
                stateErrors.extra = 'Give extra minutes, extra attempts or a later closing date';
            }
            if(Object.keys(stateErrors).length > 0){
                setErrors(stateErrors);
                return '';
            }
            setErrors({});
            const body = {extraSeconds:values.extraMinutes * 60 , extendedUntil:extendedUntil || null , extraAttempts:values.extraAttempts , reason:values.reason};
            await dispatch(saveOverride({examId , id:override?.id , body:override ? body : {...body , studentId} , token})).unwrap();
            toast.success(override ? 'extra time changed' : 'extra time given');
            onClose();
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...stateErrors});
                return '';
            }
            return failLine('The extra time is not saved' , err , saveLabel);
        }
    }

    return(
        <FormModal title={override ? 'Edit Extra Time' : 'Give Extra Time'} saveLabel={saveLabel} isChanged={extendedUntil!==(override?.extendedUntil ?? '')} problems={[errors.studentId ?? '' , errors.extraMinutes ?? '' , errors.extraAttempts ?? '' , errors.until ?? '' , errors.extra ?? '' , errors.reason ?? '']} onSubmit={handleSubmit} onClose={onClose}>
            {override ? <p className="wrap-anywhere">For {studentName(names , override.studentId)}</p> : <SearchSelect label="Student" name="studentId" options={Object.entries(names).map(([value , label])=>({value , label}))} placeholder="Type a name" isRequired={true} error={errors.studentId} onChange={()=>clearError('studentId')}></SearchSelect>}
            <div className="flex justify-between items-start">
                <div className="w-[47%]"><Input label="Extra minutes" name="extraMinutes" inputMode="numeric" defaultValue={override ? Math.round(override.extraSeconds / 60) : 0} isRequired={true} error={errors.extraMinutes} onChange={()=>clearError('extraMinutes')}></Input></div>
                <div className="w-[47%]"><Input label="Extra attempts" name="extraAttempts" inputMode="numeric" defaultValue={override?.extraAttempts ?? 0} isRequired={true} error={errors.extraAttempts} onChange={()=>clearError('extraAttempts')}></Input></div>
            </div>
            <div className="w-[62%] max-sm:w-[100%]"><DateInput label="Stays open until" value={extendedUntil} hasTime={true} isTyped={true} error={errors.until} onChange={(value)=>{setExtendedUntil(value);clearError('until')}}></DateInput></div>
            <ErrorText message={errors.extra}></ErrorText>
            <Input label="Reason" name="reason" placeholder="Ill on the exam day" defaultValue={override?.reason} isRequired={true} isTextarea={true} error={errors.reason} onChange={()=>clearError('reason')}></Input>
        </FormModal>
    )
}
