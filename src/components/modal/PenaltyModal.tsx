import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {savePenalty} from '../../store/asyncThunk/markingThunk.ts'
import {penaltySchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord} from '../../utils/format.ts'
import {FormModal} from './FormModal.tsx'
import {Input} from '../common/Input.tsx'
import type {PenaltyErrors , PenaltyField , PenaltyModalProps , PenaltyValues} from '../../interfaces/types.ts'

// a teacher suggests a penalty on a flagged answer , an admin decides
export function PenaltyModal({kind , answer , isSuggestion , onClose} : PenaltyModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saveLabel = isSuggestion ? 'Suggest penalty' : 'Apply penalty';
    const [errors , setErrors] = useState<PenaltyErrors>({});

    function clearError(field:PenaltyField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: PenaltyValues = await penaltySchema.validate(data , {abortEarly:false});
            setErrors({});
            await dispatch(savePenalty({kind , id:answer.id , isSuggestion , penaltyPoints:values.penaltyPoints , reason:values.reason , token})).unwrap();
            toast.success(isSuggestion ? 'penalty suggested, an admin decides' : 'penalty applied');
            onClose();
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return '';
            }
            return failLine('The penalty is not saved' , err , saveLabel);
        }
    }

    return(
        <FormModal title={isSuggestion ? 'Suggest a Penalty' : 'Apply a Penalty'} saveLabel={saveLabel} saveVariant={isSuggestion ? 'btn' : 'btn btn-error'} problems={[errors.penaltyPoints ?? '' , errors.reason ?? '']} onSubmit={handleSubmit} onClose={onClose}>
            <p>This answer has {countWord(answer.points ?? 0 , 'point')} now. {isSuggestion ? 'An admin decides. ' : ''}The student reads the reason with the result.</p>
            <div className="w-[36%] max-sm:w-[60%]"><Input label="Points to take off" name="penaltyPoints" inputMode="decimal" defaultValue={answer.suggestedPenaltyPoints ?? answer.penaltyPoints ?? 1} isRequired={true} error={errors.penaltyPoints} onChange={()=>clearError('penaltyPoints')}></Input></div>
            <Input label="Reason" name="reason" defaultValue={answer.suggestedReason ?? answer.penaltyReason ?? ''} isRequired={true} isTextarea={true} error={errors.reason} onChange={()=>clearError('reason')}></Input>
        </FormModal>
    )
}
