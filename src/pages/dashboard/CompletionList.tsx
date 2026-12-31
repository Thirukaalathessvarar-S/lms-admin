import {useEffect} from 'react'
import {Link} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCompletion} from '../../store/asyncThunk/dashboardThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {countWord} from '../../utils/format.ts'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Meter} from '../../components/common/Meter.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'

const PAGE_SIZE = 5;

export function CompletionList(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error} = useSelector((state:RootState)=>state.dashboard.completion);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const query = {skip , limit:PAGE_SIZE , token};
    const isReady = !loading && error==='';

    useEffect(()=>{
        const request = dispatch(fetchCompletion(query));
        return ()=>{
            request.abort();
        };
    },[page , token])

    return(
        <section id="completion" className="flex flex-col gap-[20px]">
            <ListHead title="Course Completion" count={isReady && total > 0 ? countWord(total , 'live course') : undefined} text={isReady && total > 0 ? 'How many students finished, the course with most students first' : undefined}></ListHead>
            {loading && <Loader kind="list" count={PAGE_SIZE}></Loader>}
            {!loading && error!=='' && <FailNote message="The completion rates did not load." onRetry={()=>dispatch(fetchCompletion(query))}></FailNote>}
            {isReady && total===0 && <p>No course is live yet. How students finish each course shows up here.</p>}
            {isReady && items.length > 0 &&
                <div className="work-list">
                    {items.map((course)=>(
                        <div key={course.courseId} className="list-row">
                            <span className="icon-box"><i className="fa-solid fa-flag-checkered"></i></span>
                            <div className="list-body">
                                <div className="list-text">
                                    <Link to={`/courses/${course.courseId}?tab=students`} title={`Students of ${course.title}`} className="tile-link"><span className="card-title line-clamp-2 wrap-anywhere">{course.title}</span></Link>
                                    <p className="meta-line"><span><i className="fa-solid fa-user-graduate meta-icon"></i> {course.studentCount===0 ? 'No students yet' : `${course.completedCount} of ${countWord(course.studentCount , 'student')} finished`}</span></p>
                                </div>
                                {course.completionPercent!==null && <div className="list-action"><div className="w-[100%]"><Meter percent={course.completionPercent}></Meter></div></div>}
                            </div>
                        </div>
                    ))}
                </div>
            }
            {isReady && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
        </section>
    )
}
