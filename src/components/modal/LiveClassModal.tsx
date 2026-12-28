import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveLiveClass} from '../../store/asyncThunk/lessonThunk.ts'
import {liveClassSchema} from '../../validation/courseSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {DateInput} from '../common/DateInput.tsx'
import {Button} from '../common/Button.tsx'
import type {LiveClassErrors , LiveClassField , LiveClassModalProps , LiveClassValues} from '../../interfaces/types.ts'

export function LiveClassModal({courseId , lesson , nextOrder , onClose} : LiveClassModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saving = useSelector((state:RootState)=>state.lesson.saving);
    const [errors , setErrors] = useState<LiveClassErrors>({});
    const [startsAt , setStartsAt] = useState<string>(lesson?.startsAt ?? '');

    function clearError(field:LiveClassField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const dateError = startsAt==='' ? {startsAt:'Starts at is required'} : {};
        try{
            const values: LiveClassValues = await liveClassSchema.validate(data , {abortEarly:false});
            if(startsAt===''){
                setErrors(dateError);
                return;
            }
            setErrors({});
            const body = {title:values.title , order:values.order , meetingUrl:values.meetingUrl , startsAt , durationMinutes:values.durationMinutes , notes:values.notes ?? ''};
            await dispatch(saveLiveClass({courseId , id:lesson?.id , body:values.recordingUrl ? {...body , recordingUrl:values.recordingUrl} : body , token})).unwrap();
            toast.success(lesson ? 'live class changed' : 'live class added');
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...dateError});
                return;
            }
            const message = typeof err==='string' ? err : 'could not save the live class';
            if(message.includes('already has this place')){
                setErrors({order:message});
                return;
            }
            toast.error(message);
        }
    }

    return(
        <Modal title={lesson ? 'Edit Live Class' : 'New Live Class'} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[18px]">
                <p>{lesson ? 'Students of this course get a message when the time changes.' : 'Students of this course get a message with the time.'}</p>
                <Input label="Class title" name="title" defaultValue={lesson?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
                <Input label="Meeting link" name="meetingUrl" type="url" inputMode="url" defaultValue={lesson?.meetingUrl ?? ''} placeholder="https://meet.google.com/" help="Google Meet or Zoom" isRequired={true} error={errors.meetingUrl} onChange={()=>clearError('meetingUrl')}></Input>
                <div className="flex max-sm:flex-col justify-between gap-y-[18px]">
                    <div className="w-[46%] max-sm:w-[100%]"><DateInput label="Starts at" value={startsAt} hasTime={true} isRequired={true} error={errors.startsAt} onChange={(value)=>{setStartsAt(value);clearError('startsAt')}}></DateInput></div>
                    <div className="w-[24%] max-sm:w-[100%]"><Input label="Minutes" name="durationMinutes" inputMode="numeric" defaultValue={lesson?.durationMinutes ?? 60} isRequired={true} error={errors.durationMinutes} onChange={()=>clearError('durationMinutes')}></Input></div>
                    <div className="w-[24%] max-sm:w-[100%]"><Input label="Order" name="order" inputMode="numeric" defaultValue={lesson?.order ?? nextOrder} isRequired={true} error={errors.order} onChange={()=>clearError('order')}></Input></div>
                </div>
                <Input label="Notes" name="notes" defaultValue={lesson?.notes ?? ''} isTextarea={true} error={errors.notes} onChange={()=>clearError('notes')}></Input>
                {lesson && <Input label="Recording link" name="recordingUrl" type="url" inputMode="url" defaultValue={lesson.recordingUrl ?? ''} placeholder="https://" help="Add it after the class. Students get a message." error={errors.recordingUrl} onChange={()=>clearError('recordingUrl')}></Input>}
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label={lesson ? 'Save class' : 'Add class'} type="submit" isLoading={saving}></Button>
                </div>
            </form>
        </Modal>
    )
}
