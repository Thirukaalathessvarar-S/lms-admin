import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchMyBatch} from '../../store/asyncThunk/batchThunk.ts'
import {studentFetchExams} from '../../store/asyncThunk/examThunk.ts'
import {formatDate , formatDateTime} from '../../utils/format.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import type {CoursePanelProps} from '../../interfaces/types.ts'

export function MyBatch({courseId} : CoursePanelProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {mine , loading , error} = useSelector((state:RootState)=>state.studentBatch);
    const exams = useSelector((state:RootState)=>state.studentExam.items).filter((exam)=>exam.mode==='batch');

    useEffect(()=>{
        const requests = [dispatch(fetchMyBatch({id:courseId , token})) , dispatch(studentFetchExams({id:courseId , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[courseId , token])

    return(
        <div className="flex flex-col gap-[24px]">
            <h1>My Batch</h1>
            {loading && <Loader kind="rows" count={1}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchMyBatch({id:courseId , token}))}></ErrorState>}
            {!loading && error==='' && !mine && <EmptyState icon="fa-solid fa-users" title="You Are Not in a Batch" text="A batch is a group that takes its exams at the same time. Your teacher adds you when the course has one."></EmptyState>}
            {!loading && mine &&
                <>
                    <div className="fact-panel fact-panel-row"><span className="icon-box"><i className="fa-solid fa-users"></i></span><div><p className="card-title">{mine.name}</p><p className="small-text">Started {formatDate(mine.createdAt)}</p></div></div>
                    <h2>Exam Times</h2>
                    {exams.length===0 && <EmptyState icon="fa-solid fa-calendar" title="No Exam Times" text="This course has no exam with a fixed time."></EmptyState>}
                    {exams.map((exam)=>(
                        <div key={exam.id} className="row-card"><p className="card-title">{exam.title}</p><p className="label">{exam.opensAt ? `${formatDateTime(exam.opensAt)} to ${formatDateTime(exam.closesAt ?? null)}` : 'No time set yet'}</p></div>
                    ))}
                </>
            }
        </div>
    )
}
