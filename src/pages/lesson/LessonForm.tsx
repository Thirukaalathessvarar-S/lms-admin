import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveLesson} from '../../store/asyncThunk/lessonThunk.ts'
import {lessonSchema} from '../../validation/courseSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {failLine} from '../../utils/failLine.ts'
import {formatClock , formatLength} from '../../utils/format.ts'
import {EditForm} from '../../components/form/EditForm.tsx'
import {Input} from '../../components/common/Input.tsx'
import {VideoPlayer} from '../../components/common/VideoPlayer.tsx'
import {LessonSettings} from './LessonSettings.tsx'
import type {LessonErrors , LessonField , LessonFormProps , LessonValues} from '../../interfaces/types.ts'

const badVideo = 'Video link must be a direct link to a video file (mp4 or webm)';

export function LessonForm({courseId , lesson , nextOrder} : LessonFormProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [errors , setErrors] = useState<LessonErrors>({});
    const [videoUrl , setVideoUrl] = useState<string>(lesson?.videoUrl ?? '');
    const [typedUrl , setTypedUrl] = useState<string>(lesson?.videoUrl ?? '');
    const [seconds , setSeconds] = useState<number>(lesson?.durationSeconds ?? 0);

    function handleClose(){
        navigate(`/courses/${courseId}?tab=lessons`);
    }

    function clearError(field:LessonField){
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
                return '';
            }
            setErrors({});
            const body = {title:values.title , order:values.order , videoUrl:values.videoUrl , durationSeconds:seconds , notes:values.notes ?? '' , section:values.section ?? '' , thumbnailUrl:values.thumbnailUrl ?? '' , transcript:values.transcript ?? '' , isFreePreview:data.isFreePreview==='true' , isRequired:data.isRequired==='true' , isDraft:data.isDraft==='true' , isDownloadable:data.isDownloadable==='true'};
            const saved = await dispatch(saveLesson({courseId , id:lesson?.id , saved:lesson ?? undefined , body , token})).unwrap();
            toast.success(saved.revisionId ? 'change saved, send it for approval when ready' : 'lesson saved');
            handleClose();
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return '';
            }
            if(typeof err==='string' && err.includes('already has this place')){
                setErrors({order:'Order is taken by another lesson'});
                return '';
            }
            return failLine('The lesson is not saved' , err , 'Save lesson');
        }
    }

    return(
        <EditForm isPage={true} saveLabel="Save lesson" problems={[errors.title ?? '' , errors.section ?? '' , errors.order ?? '' , errors.videoUrl ?? '' , errors.thumbnailUrl ?? '' , errors.notes ?? '' , errors.transcript ?? '']} onSubmit={handleSubmit} onClose={handleClose}>
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[20px]">
                <div className="w-[52%] max-lg:w-[100%] flex flex-col gap-[18px]">
                    <Input label="Lesson title" name="title" defaultValue={lesson?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
                    <div className="flex justify-between items-start">
                        <div className="w-[68%]"><Input label="Section" name="section" help="Lessons with one section name stand together." defaultValue={lesson?.section ?? ''} error={errors.section} onChange={()=>clearError('section')}></Input></div>
                        <div className="w-[28%]"><Input label="Order" name="order" inputMode="numeric" defaultValue={lesson?.order ?? nextOrder} isRequired={true} error={errors.order} onChange={()=>clearError('order')}></Input></div>
                    </div>
                    <Input label="Video link" name="videoUrl" type="url" inputMode="url" placeholder="https://" help="A direct link to an mp4 or webm file. YouTube pages do not work here." defaultValue={lesson?.videoUrl ?? ''} isRequired={true} error={errors.videoUrl} onChange={(value)=>{setTypedUrl(value);clearError('videoUrl')}} onBlur={handleShow}></Input>
                    <Input label="Thumbnail link" name="thumbnailUrl" type="url" inputMode="url" placeholder="https://" help="The picture shown before the video plays. You can leave it empty." defaultValue={lesson?.thumbnailUrl ?? ''} error={errors.thumbnailUrl} onChange={()=>clearError('thumbnailUrl')}></Input>
                </div>
                <div className="w-[43%] max-lg:w-[100%] flex flex-col gap-[10px]">
                    {videoUrl!=='' ? <VideoPlayer key={videoUrl} url={videoUrl} title="Preview of the lesson video" startSeconds={0} onLength={(length)=>setSeconds(Math.max(1 , Math.round(length)))} onBroken={()=>setErrors((prev)=>({...prev , videoUrl:badVideo}))}></VideoPlayer>
                        : <div className="cover cover-sage"><i className="fa-solid fa-circle-play cover-icon"></i><p className="label">The video shows here</p></div>}
                    {seconds > 0 && <p className="small-text"><i className="fa-solid fa-clock meta-icon"></i> Length {seconds < 3600 ? formatClock(seconds) : formatLength(seconds)}, read from the video</p>}
                </div>
            </div>
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                <div className="w-[52%] max-lg:w-[100%] flex flex-col gap-[18px]">
                    <Input label="Notes" name="notes" help="Shown under the video." defaultValue={lesson?.notes ?? ''} isTextarea={true} error={errors.notes} onChange={()=>clearError('notes')}></Input>
                    <Input label="Transcript" name="transcript" help="The words of the video, for students who read along." defaultValue={lesson?.transcript ?? ''} isTextarea={true} error={errors.transcript} onChange={()=>clearError('transcript')}></Input>
                </div>
                <div className="w-[43%] max-lg:w-[100%]"><LessonSettings lesson={lesson}></LessonSettings></div>
            </div>
        </EditForm>
    )
}
