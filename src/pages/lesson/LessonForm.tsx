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
import {Badge} from '../../components/common/Badge.tsx'
import {EditorHead} from '../../components/common/EditorHead.tsx'
import {Panel} from '../../components/common/Panel.tsx'
import {LessonSettings} from './LessonSettings.tsx'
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
            const body = {title:values.title , order:values.order , videoUrl:values.videoUrl , durationSeconds:seconds , notes:values.notes ?? '' , section:values.section ?? '' , thumbnailUrl:values.thumbnailUrl ?? '' , transcript:values.transcript ?? '' , isFreePreview:data.isFreePreview==='true' , isRequired:data.isRequired==='true' , isDraft:data.isDraft==='true' , isDownloadable:data.isDownloadable==='true'};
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

    const actions = (
        <>
            <Button label="Back" icon="fa-solid fa-arrow-left" variant="btn-quiet" onClick={()=>isChanged ? setLeaving(true) : navigate(backPath)}></Button>
            <Button label="Save lesson" type="submit" isLoading={saving}></Button>
        </>
    );
    let state = <Badge label="Saved" icon="fa-solid fa-circle-check" variant="badge-green"></Badge>;
    if(isChanged || !lesson){
        state = <Badge label={lesson ? 'Not saved yet' : 'New'} icon="fa-solid fa-pen" variant="badge-mustard"></Badge>;
    }

    // a switch changes the form too , so any change marks it
    return(
        <form noValidate onChange={()=>setChanged(true)} onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[20px]">
            <EditorHead title={lesson ? 'Edit Lesson' : 'New Lesson'} badges={state}>{actions}</EditorHead>
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[20px]">
                <div className="w-[64%] max-lg:w-[100%] flex flex-col gap-[20px]">
                    <Panel title="Video">
                        {videoUrl!=='' ? <VideoPlayer key={videoUrl} url={videoUrl} title="Preview of the lesson video" startSeconds={0} onLength={(length)=>setSeconds(Math.max(1 , Math.round(length)))} onBroken={()=>setErrors((prev)=>({...prev , videoUrl:badVideo}))}></VideoPlayer>
                            : <div className="cover cover-sage"><i className="fa-solid fa-circle-play cover-icon"></i><p className="label">The video shows here</p></div>}
                        {seconds > 0 && <p className="small-text"><i className="fa-solid fa-clock"></i> Length {formatClock(seconds)}, read from the video</p>}
                        <Input label="Video link" name="videoUrl" type="url" inputMode="url" placeholder="https://" help="A direct link to an mp4 or webm file. YouTube pages do not work here." defaultValue={lesson?.videoUrl ?? ''} isRequired={true} error={errors.videoUrl} onChange={(value)=>{setTypedUrl(value);clearError('videoUrl')}} onBlur={handleShow}></Input>
                        <Input label="Thumbnail link" name="thumbnailUrl" type="url" inputMode="url" placeholder="https://" help="The picture shown before the video plays. You can leave it empty." defaultValue={lesson?.thumbnailUrl ?? ''} error={errors.thumbnailUrl} onChange={()=>clearError('thumbnailUrl')}></Input>
                    </Panel>
                    <Panel title="Details">
                        <Input label="Lesson title" name="title" defaultValue={lesson?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
                        <Input label="Section" name="section" help="Lessons with the same section name are shown together." defaultValue={lesson?.section ?? ''} error={errors.section} onChange={()=>clearError('section')}></Input>
                        <Input label="Notes" name="notes" help="Shown under the video." defaultValue={lesson?.notes ?? ''} isTextarea={true} error={errors.notes} onChange={()=>clearError('notes')}></Input>
                    </Panel>
                    <Panel title="Transcript" text="The words of the video, for students who read along.">
                        <Input label="Transcript" name="transcript" defaultValue={lesson?.transcript ?? ''} isTextarea={true} error={errors.transcript} onChange={()=>clearError('transcript')}></Input>
                    </Panel>
                </div>
                <div className="w-[34%] max-lg:w-[100%] flex flex-col gap-[20px]">
                    <LessonSettings lesson={lesson}></LessonSettings>
                    <Panel title="Place in the Course">
                        <Input label="Order" name="order" inputMode="numeric" help="You can also drag lessons in the list." defaultValue={lesson?.order ?? nextOrder} isRequired={true} error={errors.order} onChange={()=>clearError('order')}></Input>
                    </Panel>
                </div>
            </div>
            <div className="flex flex-wrap justify-end gap-[12px]">{actions}</div>
            {isLeaving && <ConfirmModal icon="fa-triangle-exclamation" title="Leave Without Saving?" text="Your changes to this lesson are lost." label="Leave" variant="btn-danger" action={()=>navigate(backPath)} onClose={()=>setLeaving(false)}></ConfirmModal>}
        </form>
    )
}
