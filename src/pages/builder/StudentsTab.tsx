import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCourseStudents} from '../../store/asyncThunk/enrollmentThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {formatDate} from '../../utils/format.ts'
import {Avatar} from '../../components/common/Avatar.tsx'
import {DataTable} from '../../components/common/DataTable.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {ProgressBar} from '../../components/common/ProgressBar.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;
const columns = [{label:'Student' , width:'w-[30%]'} , {label:'Progress' , width:'w-[24%]'} , {label:'Status' , width:'w-[16%]'} , {label:'Joined' , width:'w-[12%]'} , {label:'Last opened' , width:'w-[12%]'}];

export function StudentsTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {students , total , loading , error} = useSelector((state:RootState)=>state.enrollment);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const query = {id:course.id , skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchCourseStudents(query));
        return ()=>{
            request.abort();
        };
    },[course.id , page , token])

    return(
        <section id="students">
            <SectionHead title="Students"></SectionHead>
            {loading && <Loader kind="rows" count={5}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchCourseStudents(query))}></ErrorState>}
            {!loading && error==='' && students.length===0 && <EmptyState icon="fa-solid fa-user-graduate" title="No Students Yet" text="They show up here as soon as they join."></EmptyState>}
            {!loading && error==='' && students.length > 0 &&
                <DataTable columns={columns}>
                    {students.map((student)=>(
                        <div key={student.studentId} className="data-row">
                            <div className="data-cell w-[30%] flex items-center gap-[12px]"><Avatar name={student.studentName}></Avatar><p className="card-title">{student.studentName}</p></div>
                            <div className="data-cell data-cell-wide w-[24%]"><ProgressBar percent={student.progressPercent}></ProgressBar></div>
                            <div className="data-cell w-[16%]"><StatusBadge status={student.status} isDot></StatusBadge></div>
                            <div className="data-cell w-[12%]"><p className="small-text"><span className="lg:hidden">Joined </span>{formatDate(student.enrolledAt)}</p></div>
                            <div className="data-cell w-[12%]"><p className="small-text"><span className="lg:hidden">Last opened </span>{formatDate(student.lastAccessedAt)}</p></div>
                        </div>
                    ))}
                </DataTable>
            }
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
        </section>
    )
}
