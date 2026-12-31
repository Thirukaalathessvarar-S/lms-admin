import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {markAnswer} from '../../store/asyncThunk/markingThunk.ts'
import {markSchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {failLine} from '../../utils/failLine.ts'
import {FormModal} from './FormModal.tsx'
import {Input} from '../common/Input.tsx'
import type {MarkErrors , MarkField , MarkModalProps , MarkValues} from '../../interfaces/types.ts'

// essays and files get points by hand , any answer can get feedback
export function MarkModal({answer , onClose} : MarkModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [errors , setErrors] = useState<MarkErrors>({});
    const isByHand = answer.questionType==='essay' || answer.questionType==='file_upload';
    const saveLabel = isByHand ? 'Save marks' : 'Save feedback';

    function clearError(field:MarkField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: MarkValues = await markSchema.validate(data , {abortEarly:false});
            if(isByHand && (values.points===undefined || values.points > (answer.maxMarks ?? 0))){
                setErrors({points:values.points===undefined ? 'Points is required' : `Points must be at most ${answer.maxMarks}`});
                return '';
            }
            setErrors({});
            await dispatch(markAnswer({id:answer.id , points:isByHand ? values.points : undefined , feedback:values.feedback || null , token})).unwrap();
            toast.success(isByHand ? 'marks saved' : 'feedback saved');
            onClose();
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return '';
            }
            return failLine(isByHand ? 'The marks are not saved' : 'The feedback is not saved' , err , saveLabel);
        }
    }

    return(
        <FormModal title={isByHand ? 'Mark This Answer' : 'Write Feedback'} saveLabel={saveLabel} problems={[errors.points ?? '' , errors.feedback ?? '']} onSubmit={handleSubmit} onClose={onClose}>
            <p className="wrap-anywhere line-clamp-3">{answer.questionBody}</p>
            {isByHand && <div className="w-[36%] max-sm:w-[60%]"><Input label={`Points, of ${answer.maxMarks ?? 0}`} name="points" inputMode="decimal" defaultValue={answer.points ?? ''} isRequired={true} error={errors.points} onChange={()=>clearError('points')}></Input></div>}
            <Input label="Feedback" name="feedback" placeholder="What was good, what to try next" defaultValue={answer.feedback ?? ''} isTextarea={true} error={errors.feedback} onChange={()=>clearError('feedback')}></Input>
        </FormModal>
    )
}
