import {useEffect} from 'react'
import {useParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {studentFetchAssignment} from '../store/asyncThunk/assignmentThunk.ts'
import {isPast} from '../utils/format.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {FocusHead} from '../components/navigation/FocusHead.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {AssignmentHead} from './assignment/AssignmentHead.tsx'
import {SubmissionState} from './assignment/SubmissionState.tsx'
import {AnswerForm} from './assignment/AnswerForm.tsx'
import {AssignmentDue} from './assignment/AssignmentDue.tsx'
import {SentWork} from './assignment/SentWork.tsx'

export function Assignment(){
    const {assignmentId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , submission , error} = useSelector((state:RootState)=>state.studentAssignment);
    const isReady = detail?.id===assignmentId;
    const isLocked = error.startsWith('Complete ');     // the api names what has to be done first
    const isClosed = isReady && isPast(detail.cutOffAt);
    const canWrite = isReady && !isClosed && (!submission || submission.status==='draft' || submission.status==='submitted');
    usePageTitle(isReady ? detail.title : 'Assignment');

    useEffect(()=>{
        const request = dispatch(studentFetchAssignment({id:assignmentId , token , isStudent:true}));
        return ()=>{
            request.abort();
        };
    },[assignmentId , token])

    return(
        <>
            <FocusHead title={isReady ? detail.title : 'Assignment'} exitTo={isReady ? `/learn/${detail.courseId}?panel=work` : '/my-courses'} exitLabel={isReady ? 'Back to Course Work' : 'Back to My Courses'}></FocusHead>
            <main className="container page">
                {!isReady && isLocked && <EmptyState icon="fa-solid fa-lock" title="This Assignment Is Locked" text={`${error}. Then it opens by itself.`}><LinkButton to="/my-courses" label="Back to My Courses" variant="btn btn-main"></LinkButton></EmptyState>}
                {!isReady && error!=='' && !isLocked && <ErrorState message={error} onRetry={()=>dispatch(studentFetchAssignment({id:assignmentId , token , isStudent:true}))}><LinkButton to="/my-courses" label="Back to My Courses" variant="btn-line"></LinkButton></ErrorState>}
                {!isReady && error==='' && <Loader kind="page"></Loader>}
                {isReady &&
                    <div className="flex max-lg:flex-col justify-between items-start gap-y-[28px]">
                        <div className="w-[62%] max-lg:w-[100%] flex flex-col gap-[32px]">
                            <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600} className="flex flex-col gap-[8px]"><h1>{detail.title}</h1><AssignmentDue assignment={detail}></AssignmentDue></div>
                            <SubmissionState isClosed={isClosed}></SubmissionState>
                            <section id="work-task" className="flex flex-col gap-[8px]"><h2 className="side-title">The Task</h2><p className="whitespace-pre-line wrap-anywhere body-text">{detail.instructions}</p></section>
                            {!canWrite && <SentWork></SentWork>}
                            {canWrite && <AnswerForm assignment={detail} submission={submission}></AnswerForm>}
                        </div>
                        <AssignmentHead assignment={detail}></AssignmentHead>
                    </div>
                }
            </main>
        </>
    )
}
