import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {markAnswer} from '../../store/asyncThunk/markingThunk.ts'
import {markSchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {Button} from '../common/Button.tsx'
import type {MarkErrors , MarkField , MarkModalProps , MarkValues} from '../../interfaces/types.ts'

// essays and files get points by hand , any answer can get feedback
export function MarkModal({answer , onClose} : MarkModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const isBusy = useSelector((state:RootState)=>state.marking.savingId===answer.id);
    const [errors , setErrors] = useState<MarkErrors>({});
    const isByHand = answer.questionType==='essay' || answer.questionType==='file_upload';

    function clearError(field:MarkField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: MarkValues = await markSchema.validate(data , {abortEarly:false});
            if(isByHand && (values.points===undefined || values.points > (answer.maxMarks ?? 0))){
                setErrors({points:values.points===undefined ? 'Points is required' : `Points must be at most ${answer.maxMarks}`});
                return;
            }
            setErrors({});
            await dispatch(markAnswer({id:answer.id , points:isByHand ? values.points : undefined , feedback:values.feedback || null , token})).unwrap();
            toast.success(isByHand ? 'marks saved' : 'feedback saved');
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not save the marks');
        }
    }

    return(
        <Modal title={isByHand ? 'Mark This Answer' : 'Write Feedback'} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[18px]">
                {isByHand && <div className="w-[36%] max-sm:w-[60%]"><Input label="Points" name="points" inputMode="decimal" help={`Of ${answer.maxMarks ?? 0}`} defaultValue={answer.points ?? ''} isRequired={true} error={errors.points} onChange={()=>clearError('points')}></Input></div>}
                <Input label="Feedback" name="feedback" placeholder="What was good, what to try next" defaultValue={answer.feedback ?? ''} isTextarea={true} error={errors.feedback} onChange={()=>clearError('feedback')}></Input>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label={isByHand ? 'Save marks' : 'Save feedback'} type="submit" isLoading={isBusy}></Button>
                </div>
            </form>
        </Modal>
    )
}
