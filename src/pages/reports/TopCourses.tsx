import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCourseReport} from '../../store/asyncThunk/reportThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {DashboardRow} from '../../components/card/DashboardRow.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'

const PAGE_SIZE = 20;

export function TopCourses(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error} = useSelector((state:RootState)=>state.report.courses);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const query = {skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchCourseReport(query));
        return ()=>{
            request.abort();
        };
    },[page , token])

    if(loading){
        return <Loader kind="rows" count={4}></Loader>
    }
    if(error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchCourseReport(query))}></ErrorState>
    }
    if(items.length===0){
        return <p>No enrollments yet.</p>
    }
    return(
        <div className="flex flex-col gap-[12px]">
            {items.map((course)=><DashboardRow key={course.courseId} to={`/courses/${course.courseId}`} title={course.title} text={`${course.teacherName} · ${course.enrollmentCount} enrolled · ${course.completedCount} completed${course.status==='unpublished' ? ' · Unpublished' : ''}`}></DashboardRow>)}
            <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>
        </div>
    )
}
