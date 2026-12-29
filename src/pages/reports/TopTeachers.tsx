import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchTeacherReport} from '../../store/asyncThunk/reportThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {DashboardRow} from '../../components/card/DashboardRow.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'

const PAGE_SIZE = 20;

export function TopTeachers(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error} = useSelector((state:RootState)=>state.report.teachers);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const query = {skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchTeacherReport(query));
        return ()=>{
            request.abort();
        };
    },[page , token])

    if(loading){
        return <Loader kind="rows" count={4}></Loader>
    }
    if(error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchTeacherReport(query))}></ErrorState>
    }
    if(items.length===0){
        return <p>No teacher has 3 approved reviews yet.</p>
    }
    return(
        <div className="flex flex-col gap-[12px]">
            {items.map((teacher)=><DashboardRow key={teacher.teacherId} to={`/teachers/${teacher.teacherId}`} title={teacher.name} text={`${teacher.averageRating} stars · ${teacher.reviewCount} reviews · ${teacher.courseCount} ${teacher.courseCount===1 ? 'course' : 'courses'}`}></DashboardRow>)}
            <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>
        </div>
    )
}
