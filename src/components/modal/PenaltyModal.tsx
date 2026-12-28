import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {savePenalty} from '../../store/asyncThunk/markingThunk.ts'
import {penaltySchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {Button} from '../common/Button.tsx'
import type {PenaltyErrors , PenaltyField , PenaltyModalProps , PenaltyValues} from '../../interfaces/types.ts'

// a teacher suggests a penalty on a flagged answer , an admin decides
export function PenaltyModal({kind , answer , isSuggestion , onClose} : PenaltyModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const isBusy = useSelector((state:RootState)=>state.marking.savingId===answer.id);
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
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not save the penalty');
        }
    }

    return(
        <Modal title={isSuggestion ? 'Suggest a Penalty' : 'Apply a Penalty'} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[18px]">
                <p>This answer has {answer.points ?? 0} points now. The student reads the reason with the result.</p>
                <div className="w-[36%] max-sm:w-[60%]"><Input label="Points" name="penaltyPoints" inputMode="decimal" help="Taken off" defaultValue={answer.suggestedPenaltyPoints ?? answer.penaltyPoints ?? 1} isRequired={true} error={errors.penaltyPoints} onChange={()=>clearError('penaltyPoints')}></Input></div>
                <Input label="Reason" name="reason" defaultValue={answer.suggestedReason ?? answer.penaltyReason ?? ''} isRequired={true} isTextarea={true} error={errors.reason} onChange={()=>clearError('reason')}></Input>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label={isSuggestion ? 'Suggest' : 'Apply penalty'} type="submit" variant={isSuggestion ? 'btn' : 'btn-danger'} isLoading={isBusy}></Button>
                </div>
            </form>
        </Modal>
    )
}
