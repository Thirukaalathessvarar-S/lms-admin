import {useEffect} from 'react'
import {Link} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCompletion} from '../../store/asyncThunk/dashboardThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Panel} from '../../components/common/Panel.tsx'
import {DataTable} from '../../components/common/DataTable.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {ProgressBar} from '../../components/common/ProgressBar.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'

const PAGE_SIZE = 5;
const columns = [{label:'Course' , width:'w-[50%]'} , {label:'Students' , width:'w-[16%]'} , {label:'Completed' , width:'w-[30%]'}];

export function CompletionTable(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error} = useSelector((state:RootState)=>state.dashboard.completion);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const query = {skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchCompletion(query));
        return ()=>{
            request.abort();
        };
    },[page , token])

    return(
        <Panel id="completion" title="Course Completion">
            {loading && <Loader kind="rows" count={5}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchCompletion(query))}></ErrorState>}
            {!loading && error==='' && total===0 && <EmptyState icon="fa-solid fa-chart-column" title="No Live Courses Yet" text="How students finish each course shows up here."></EmptyState>}
            {!loading && error==='' && items.length > 0 &&
                <DataTable columns={columns}>
                    {items.map((course)=>(
                        <div key={course.courseId} className="data-row">
                            <div className="data-cell w-[50%]"><Link to={`/courses/${course.courseId}?tab=students`} className="card-title link wrap-anywhere">{course.title}</Link></div>
                            <div className="data-cell w-[16%]"><p className="label"><span className="lg:hidden">Students </span>{course.studentCount}</p></div>
                            <div className="data-cell data-cell-wide w-[30%]">
                                {course.completionPercent===null ? <p className="small-text">No students yet</p> : <ProgressBar percent={course.completionPercent}></ProgressBar>}
                            </div>
                        </div>
                    ))}
                </DataTable>
            }
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
        </Panel>
    )
}
