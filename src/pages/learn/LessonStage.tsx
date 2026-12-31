import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {studentFetchLesson} from '../../store/asyncThunk/lessonThunk.ts'
import {closeLesson} from '../../store/slice/student/studentLessonSlice.ts'
import {StepMoves} from '../../components/common/StepMoves.tsx'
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
    const courseId = useSelector((state:RootState)=>state.studentCourse.detail?.id);
    const isShown = detail?.id===lessonId;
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

    // the space of the video keeps its size in every state
    function renderMedia(){
        if(isLocked){
            return <EmptyState icon="fa-solid fa-lock" title="This Lesson Is Locked" text={blocker ? `Finish "${blocker.title}" first. Then this lesson opens by itself.` : 'Finish the lessons before it first.'}><Button label="Go to that lesson" variant="btn btn-main" onClick={()=>onPick((blocker ?? items[0]).id)}></Button></EmptyState>
        }
        if(error!=='' && !isShown){
            return <ErrorState message={error} onRetry={()=>dispatch(studentFetchLesson({id:lessonId , token}))}></ErrorState>
        }
        if(!isShown){
            return row?.type==='live' ? <Loader kind="rows" count={2}></Loader> : <div className="video-wait"><i className="fa-solid fa-film cover-icon"></i><p className="card-title on-dark-title">Loading video</p></div>
        }
        return detail.type==='live' ? <LiveClassCard lesson={detail}></LiveClassCard> : <LessonVideo lesson={detail}></LessonVideo>
    }

    return(
        <div className="flex flex-col gap-[24px]">
            {renderMedia()}
            <div className="flex flex-col gap-[16px]">
                <div>
                    <p className="eyebrow">Lesson&nbsp;{index + 1}&nbsp;of&nbsp;{items.length}{row?.section ? `, ${row.section}` : ''}</p>
                    <h1>{row?.title ?? detail?.title}</h1>
                </div>
                <div className="flex flex-col gap-[8px]">
                    {after && <p className="small-text text-right wrap-anywhere">{after.isLocked ? 'Finish this lesson to open the next one' : 'Next lesson'}: {after.title}</p>}
                    {!after && <p className="small-text text-right">This is the last lesson. Your assignments and exams come next.</p>}
                    <StepMoves onPrevious={before ? ()=>onPick(before.id) : undefined}>
                        {after ? <Button label="Next" variant={isJoinable ? 'btn-line btn-line-main' : 'btn btn-main'} isDisabled={after.isLocked} onClick={()=>onPick(after.id)}><i className={after.isLocked ? 'fa-solid fa-lock' : 'fa-solid fa-arrow-right'}></i></Button> : <LinkButton to={`/learn/${courseId}?panel=work`} label="Course Work" variant={isJoinable || isLocked ? 'btn-line btn-line-main' : 'btn btn-main'}></LinkButton>}
                    </StepMoves>
                </div>
            </div>
            {isShown && !isLocked && <LessonTabs lesson={detail}></LessonTabs>}
        </div>
    )
}
