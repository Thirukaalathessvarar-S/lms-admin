import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchMyBatch} from '../../store/asyncThunk/batchThunk.ts'
import {fetchCourseOutlook} from '../../store/asyncThunk/enrollmentThunk.ts'
import {examBadge , workOf} from '../../utils/courseWork.ts'
import {countWord , formatDate , formatDay} from '../../utils/format.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {StudentStatusBadge} from '../../components/common/StudentStatusBadge.tsx'
import {Button} from '../../components/common/Button.tsx'
import type {CoursePanelProps} from '../../interfaces/types.ts'

export function MyBatch({courseId} : CoursePanelProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [,setSearchParams] = useSearchParams();
    const {mine , loading , error} = useSelector((state:RootState)=>state.studentBatch);
    const {outlooks , outlookError} = useSelector((state:RootState)=>state.studentEnrollment);
    const outlook = outlooks.find((item)=>item.courseId===courseId);
    const exams = outlook?.exams.filter((exam)=>exam.mode==='batch') ?? [];

    useEffect(()=>{
        const requests = [dispatch(fetchMyBatch({id:courseId , token})) , dispatch(fetchCourseOutlook({ids:[courseId] , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[courseId , token])

    return(
        <div className="flex flex-col gap-[32px]">
            <div><h1>My Batch</h1><p className="mt-[4px]">A batch is a group that takes its exams at the same time.</p></div>
            {loading && <Loader kind="rows" count={1}></Loader>}
            {!loading && error!=='' && <FailNote message={`Your batch did not load: ${error}.`} onRetry={()=>dispatch(fetchMyBatch({id:courseId , token}))}></FailNote>}
            {!loading && error==='' && !mine && <EmptyState icon="fa-solid fa-users" title="You Are Not in a Batch" text="Your teacher adds you when the course has one."><Button label="Open Course Work" variant="btn-line" onClick={()=>setSearchParams({panel:'work'})}></Button></EmptyState>}
            {!loading && mine &&
                <>
                    <div className="list-row items-center">
                        <span className="icon-box"><i className="fa-solid fa-users"></i></span>
                        <div className="flex flex-col"><p className="card-title wrap-anywhere">{mine.name}</p><p className="meta-line"><span><i className="fa-solid fa-calendar meta-icon"></i> Started {formatDate(mine.createdAt)}</span></p></div>
                    </div>
                    <div className="flex flex-col gap-[20px]">
                        <div className="flex flex-wrap items-center gap-[10px]"><h2 className="side-title">Exam Times</h2>{exams.length > 0 && <span className="count-pill">{countWord(exams.length , 'exam')}</span>}</div>
                        {!outlook && outlookError==='' && <Loader kind="rows" count={2}></Loader>}
                        {!outlook && outlookError!=='' && <FailNote message="The exam times did not load. Check your connection." onRetry={()=>dispatch(fetchCourseOutlook({ids:[courseId] , token}))}></FailNote>}
                        {outlook && exams.length===0 && <p>This course has no exam with a fixed time.</p>}
                        {exams.map((exam)=>(
                            <div key={exam.id} className="list-row">
                                <span className="icon-box"><i className="fa-solid fa-stopwatch"></i></span>
                                <div className="list-body">
                                    <div className="list-text">
                                        <p title={exam.title} className="card-title line-clamp-2">{exam.title}</p>
                                        <StudentStatusBadge status={outlook ? examBadge(workOf(outlook , exam.id).step) : ''}></StudentStatusBadge>
                                        <p className="meta-line">{exam.opensAt ? <><span><i className="fa-solid fa-calendar meta-icon"></i> Opens {formatDay(exam.opensAt , true)}</span>{exam.closesAt && <span><i className="fa-solid fa-calendar-xmark meta-icon"></i> Closes {formatDay(exam.closesAt , true)}</span>}</> : <span><i className="fa-solid fa-hourglass-half meta-icon"></i> Your teacher has not set the time yet</span>}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div><Button label="Open Course Work" variant="btn-line" onClick={()=>setSearchParams({panel:'work'})}></Button></div>
                </>
            }
        </div>
    )
}
