import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveLiveClass} from '../../store/asyncThunk/lessonThunk.ts'
import {liveClassSchema , savedClassSchema} from '../../validation/courseSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {failLine} from '../../utils/failLine.ts'
import {dateProblem} from '../../utils/readDate.ts'
import {FormModal} from './FormModal.tsx'
import {Input} from '../common/Input.tsx'
import {DateInput} from '../common/DateInput.tsx'
import type {LiveClassErrors , LiveClassField , LiveClassModalProps , LiveClassValues} from '../../interfaces/types.ts'

export function LiveClassModal({courseId , lesson , nextOrder , onClose} : LiveClassModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [errors , setErrors] = useState<LiveClassErrors>({});
    const [startsAt , setStartsAt] = useState<string>(lesson?.startsAt ?? '');
    // the server sends the link only when the class opens , an empty field keeps it
    const isLinkKept = Boolean(lesson) && !lesson?.meetingUrl;
    const saveLabel = lesson ? 'Save class' : 'Add class';

    function clearError(field:LiveClassField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const startError = dateProblem('Starts at' , startsAt , true);
        const dateError = startError==='' ? {} : {startsAt:startError};
        try{
            const values: LiveClassValues = await (isLinkKept && data.meetingUrl==='' ? savedClassSchema : liveClassSchema).validate(data , {abortEarly:false});
            if(startError!==''){
                setErrors(dateError);
                return '';
            }
            setErrors({});
            const body = {title:values.title , order:values.order , ...(values.meetingUrl ? {meetingUrl:values.meetingUrl} : {}) , startsAt , durationMinutes:values.durationMinutes , notes:values.notes ?? ''};
            await dispatch(saveLiveClass({courseId , id:lesson?.id , body:values.recordingUrl ? {...body , recordingUrl:values.recordingUrl} : body , token})).unwrap();
            toast.success(lesson ? 'live class changed' : 'live class added');
            onClose();
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...dateError});
                return '';
            }
            if(typeof err==='string' && err.includes('already has this place')){
                setErrors({order:err});
                return '';
            }
            return failLine('The class is not saved' , err , saveLabel);
        }
    }

    return(
        <FormModal title={lesson ? 'Edit Live Class' : 'New Live Class'} saveLabel={saveLabel} isChanged={startsAt!==(lesson?.startsAt ?? '')} problems={[errors.title ?? '' , errors.meetingUrl ?? '' , errors.startsAt ?? '' , errors.durationMinutes ?? '' , errors.order ?? '' , errors.notes ?? '' , errors.recordingUrl ?? '']} onSubmit={handleSubmit} onClose={onClose}>
            <p>{lesson ? 'Students of this course get a message when the time changes.' : 'Students of this course get a message with the time.'}</p>
            <Input label="Class title" name="title" defaultValue={lesson?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
            <Input label="Meeting link" name="meetingUrl" type="url" inputMode="url" defaultValue={lesson?.meetingUrl ?? ''} placeholder="https://meet.google.com/" help={isLinkKept ? 'Your saved link stays. Type a new one to change it.' : 'Google Meet or Zoom'} isRequired={!isLinkKept} error={errors.meetingUrl} onChange={()=>clearError('meetingUrl')}></Input>
            <div className="flex flex-wrap justify-between items-start gap-y-[18px]">
                <div className="w-[46%] max-sm:w-[100%]"><DateInput label="Starts at" value={startsAt} hasTime={true} isTyped={true} isRequired={true} error={errors.startsAt} onChange={(value)=>{setStartsAt(value);clearError('startsAt')}}></DateInput></div>
                <div className="w-[24%] max-sm:w-[47%]"><Input label="Minutes" name="durationMinutes" inputMode="numeric" defaultValue={lesson?.durationMinutes ?? 60} isRequired={true} error={errors.durationMinutes} onChange={()=>clearError('durationMinutes')}></Input></div>
                <div className="w-[24%] max-sm:w-[47%]"><Input label="Order" name="order" inputMode="numeric" defaultValue={lesson?.order ?? nextOrder} isRequired={true} error={errors.order} onChange={()=>clearError('order')}></Input></div>
            </div>
            <Input label="Notes" name="notes" defaultValue={lesson?.notes ?? ''} isTextarea={true} error={errors.notes} onChange={()=>clearError('notes')}></Input>
            {lesson && <Input label="Recording link" name="recordingUrl" type="url" inputMode="url" defaultValue={lesson.recordingUrl ?? ''} placeholder="https://" help="Add it after the class. Students get a message." error={errors.recordingUrl} onChange={()=>clearError('recordingUrl')}></Input>}
        </FormModal>
    )
}
