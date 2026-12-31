import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {studentFetchLesson} from '../../store/asyncThunk/lessonThunk.ts'
import {closeLesson} from '../../store/slice/student/studentLessonSlice.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {LessonVideo} from './LessonVideo.tsx'
import {LiveClassCard} from './LiveClassCard.tsx'
import {LessonTabs} from './LessonTabs.tsx'
import type {LessonOutlineProps} from '../../interfaces/types.ts'

export function LessonStage({lessonId , onPick} : LessonOutlineProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , detail , error} = useSelector((state:RootState)=>state.studentLesson);
    const slug = useSelector((state:RootState)=>state.studentCourse.detail?.slug);
    const index = items.findIndex((item)=>item.id===lessonId);
    const row = items[index];
    const isLocked = row?.isLocked ?? false;
    const blocker = items.slice(0 , Math.max(index , 0)).reverse().find((item)=>item.type==='video' && !item.isCompleted);
    const before = items[index - 1];
    const after = items[index + 1];
    const isJoinable = detail?.id===lessonId && detail.type==='live' && !!detail.meetingUrl && !detail.cancelledAt;

    // a lesson that was locked loads by itself when the one before it is done
    useEffect(()=>{
        dispatch(closeLesson());
        if(isLocked){
            return;
        }
        const request = dispatch(studentFetchLesson({id:lessonId , token}));
        return ()=>{
            request.abort();
        };
    },[lessonId , isLocked , token])

    if(isLocked){
        return <EmptyState icon="fa-solid fa-lock" title={row.title} text={blocker ? `Finish "${blocker.title}" first. Then this lesson opens by itself.` : 'This lesson is still locked.'}>{blocker ? <Button label="Go to that lesson" variant="btn btn-main" onClick={()=>onPick(blocker.id)}></Button> : <LinkButton to={`/courses/${slug}`} label="Course page" variant="btn btn-main"></LinkButton>}</EmptyState>
    }
    if(error!=='' && detail?.id!==lessonId){
        return <ErrorState message={error} onRetry={()=>dispatch(studentFetchLesson({id:lessonId , token}))}></ErrorState>
    }
    if(detail?.id!==lessonId){
        return <div className="flex flex-col gap-[20px]"><Loader kind="panel"></Loader><Loader kind="rows" count={2}></Loader></div>
    }
    return(
        <div className="flex flex-col gap-[24px]">
            {detail.type==='live' ? <LiveClassCard lesson={detail}></LiveClassCard> : <LessonVideo lesson={detail}></LessonVideo>}
            <div className="flex flex-col gap-[16px]">
                <div>
                    <p className="eyebrow">Lesson&nbsp;{index + 1}&nbsp;of&nbsp;{items.length}{row?.section ? `, ${row.section}` : ''}</p>
                    <h1>{detail.title}</h1>
                </div>
                <div className="flex flex-col gap-[8px]">
                    <div className="flex flex-wrap justify-between items-center gap-[12px]">
                        {before ? <Button label="Previous" icon="fa-solid fa-arrow-left" title={before.title} variant="btn-line btn-line-main" onClick={()=>onPick(before.id)}></Button> : <span></span>}
                        {after && <Button label="Next lesson" icon={after.isLocked ? 'fa-solid fa-lock' : 'fa-solid fa-arrow-right'} title={after.title} variant={isJoinable ? 'btn-line btn-line-main' : 'btn btn-main'} isDisabled={after.isLocked} onClick={()=>onPick(after.id)}></Button>}
                        {!after && <LinkButton to={`/courses/${slug}`} label="Course page" variant={isJoinable ? 'btn-line btn-line-main' : 'btn btn-main'}></LinkButton>}
                    </div>
                    {after?.isLocked && <p className="small-text text-right max-sm:text-left">Finish this lesson to open the next one.</p>}
                    {!after && <p className="small-text text-right max-sm:text-left">This is the last lesson. The course page shows your progress and what comes next.</p>}
                </div>
            </div>
            <LessonTabs lesson={detail}></LessonTabs>
        </div>
    )
}
