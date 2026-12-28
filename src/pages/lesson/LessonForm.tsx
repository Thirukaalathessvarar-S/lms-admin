import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveLesson} from '../../store/asyncThunk/lessonThunk.ts'
import {lessonSchema} from '../../validation/courseSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {formatClock} from '../../utils/format.ts'
import {CheckOption} from '../../components/button/CheckOption.tsx'
import {Button} from '../../components/common/Button.tsx'
import {Input} from '../../components/common/Input.tsx'
import {VideoPlayer} from '../../components/common/VideoPlayer.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {LessonErrors , LessonField , LessonFormProps , LessonValues} from '../../interfaces/types.ts'

const badVideo = 'Video link must be a direct link to a video file (mp4 or webm)';

export function LessonForm({courseId , lesson , nextOrder} : LessonFormProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saving = useSelector((state:RootState)=>state.lesson.saving);
    const [errors , setErrors] = useState<LessonErrors>({});
    const [videoUrl , setVideoUrl] = useState<string>(lesson?.videoUrl ?? '');
    const [typedUrl , setTypedUrl] = useState<string>(lesson?.videoUrl ?? '');
    const [seconds , setSeconds] = useState<number>(lesson?.durationSeconds ?? 0);
    const [isChanged , setChanged] = useState<boolean>(false);
    const [isLeaving , setLeaving] = useState<boolean>(false);
    const backPath = `/courses/${courseId}?tab=lessons`;

    function clearError(field:LessonField){
        setChanged(true);
        setErrors((prev)=>({...prev , [field]:''}));
    }

    // a new link shows its video , which also tells its length
    function handleShow(){
        const url = typedUrl.trim();
        if(url===videoUrl){
            return;
        }
        const isLink = /^https?:\/\/.+/i.test(url);
        setSeconds(0);
        setVideoUrl(isLink ? url : '');
        setErrors((prev)=>({...prev , videoUrl:isLink || url==='' ? '' : 'Video link must be a full link'}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: LessonValues = await lessonSchema.validate({...data , durationSeconds:Math.max(1 , seconds)} , {abortEarly:false});
            if(seconds===0){
                setErrors({videoUrl:videoUrl===values.videoUrl ? badVideo : 'Video link is still loading, wait for the picture'});
                handleShow();
                return;
            }
            setErrors({});
            const body = {title:values.title , order:values.order , videoUrl:values.videoUrl , durationSeconds:seconds , notes:values.notes ?? '' , isFreePreview:data.isFreePreview==='true'};
            const saved = await dispatch(saveLesson({courseId , id:lesson?.id , saved:lesson ?? undefined , body , token})).unwrap();
            toast.success(saved.revisionId ? 'change saved, send it for approval when ready' : 'lesson saved');
            navigate(backPath);
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            const message = typeof err==='string' ? err : 'could not save the lesson';
            if(message.includes('already has this place')){
                setErrors({order:'Order is taken by another lesson'});
                return;
            }
            toast.error(message);
        }
    }

    return(
        <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[24px]">
            <div className="flex flex-wrap justify-between items-center gap-[16px]">
                <h1>{lesson ? 'Edit Lesson' : 'New Lesson'}</h1>
                <div className="flex gap-[12px]">
                    <Button label="Back" icon="fa-solid fa-arrow-left" variant="btn-quiet" onClick={()=>isChanged ? setLeaving(true) : navigate(backPath)}></Button>
                    <Button label="Save lesson" type="submit" isLoading={saving}></Button>
                </div>
            </div>
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                <div className="w-[64%] max-lg:w-[100%] flex flex-col gap-[18px]">
                    <Input label="Lesson title" name="title" defaultValue={lesson?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
                    <Input label="Video link" name="videoUrl" type="url" inputMode="url" placeholder="https://" help="A direct link to an mp4 or webm file. YouTube pages do not work here." defaultValue={lesson?.videoUrl ?? ''} isRequired={true} error={errors.videoUrl} onChange={(value)=>{setTypedUrl(value);clearError('videoUrl')}} onBlur={handleShow}></Input>
                    <Input label="Notes" name="notes" help="Shown under the video." defaultValue={lesson?.notes ?? ''} isTextarea={true} error={errors.notes} onChange={()=>clearError('notes')}></Input>
                </div>
                <div className="w-[32%] max-lg:w-[100%] flex flex-col gap-[18px]">
                    {videoUrl!=='' ? <VideoPlayer key={videoUrl} url={videoUrl} title="Preview of the lesson video" startSeconds={0} onLength={(length)=>setSeconds(Math.max(1 , Math.round(length)))} onBroken={()=>setErrors((prev)=>({...prev , videoUrl:badVideo}))}></VideoPlayer>
                        : <div className="cover cover-sage"><i className="fa-solid fa-circle-play cover-icon"></i><p className="label">The video shows here</p></div>}
                    {seconds > 0 && <p className="small-text"><i className="fa-solid fa-clock"></i> Length {formatClock(seconds)}, read from the video</p>}
                    <div className="w-[48%]"><Input label="Order" name="order" inputMode="numeric" help="Place in the course" defaultValue={lesson?.order ?? nextOrder} isRequired={true} error={errors.order} onChange={()=>clearError('order')}></Input></div>
                    <CheckOption label="Free preview, anyone can watch it" name="isFreePreview" defaultChecked={lesson?.isFreePreview ?? false}></CheckOption>
                </div>
            </div>
            {isLeaving && <ConfirmModal icon="fa-triangle-exclamation" title="Leave Without Saving?" text="Your changes to this lesson are lost." label="Leave" variant="btn-danger" action={()=>navigate(backPath)} onClose={()=>setLeaving(false)}></ConfirmModal>}
        </form>
    )
}
