import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import {Link} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCourseStudents , removeCourseStudent} from '../../store/asyncThunk/enrollmentThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {formatDate} from '../../utils/format.ts'
import {hasRole} from '../../utils/roles.ts'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {Avatar} from '../../components/common/Avatar.tsx'
import {DataTable} from '../../components/common/DataTable.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {ProgressBar} from '../../components/common/ProgressBar.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import type {CourseStudent , CourseTabProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;
const columns = [{label:'Student' , width:'w-[30%]'} , {label:'Progress' , width:'w-[24%]'} , {label:'Status' , width:'w-[16%]'} , {label:'Joined' , width:'w-[12%]'} , {label:'Last opened' , width:'w-[12%]'}];

export function StudentsTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const role = useSelector((state:RootState)=>state.auth.user?.role);
    const {students , total , loading , error , savingId} = useSelector((state:RootState)=>state.enrollment);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const query = {id:course.id , skip , limit:PAGE_SIZE , token};
    const [removing , setRemoving] = useState<CourseStudent | null>(null);

    useEffect(()=>{
        const request = dispatch(fetchCourseStudents(query));
        return ()=>{
            request.abort();
        };
    },[course.id , page , token])

    async function handleRemove(studentId:string){
        try{
            await dispatch(removeCourseStudent({...query , studentId})).unwrap();
            toast.success('student removed');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not remove the student');
        }
    }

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
                            <div className="data-cell w-[30%] flex items-center gap-[12px]"><Avatar name={student.studentName}></Avatar><div className="flex flex-wrap items-center gap-[8px]">{hasRole(role , 'admin') ? <Link to={`/students/${student.studentId}`} className="card-title hover:underline">{student.studentName}</Link> : <p className="card-title">{student.studentName}</p>}{student.accountStatus==='removed' && <StatusBadge status="removed"></StatusBadge>}</div></div>
                            <div className="data-cell data-cell-wide w-[24%]"><ProgressBar percent={student.progressPercent}></ProgressBar></div>
                            <div className="data-cell w-[16%]"><StatusBadge status={student.status} isDot></StatusBadge></div>
                            <div className="data-cell w-[12%]"><p className="small-text"><span className="lg:hidden">Joined </span>{formatDate(student.enrolledAt)}</p></div>
                            <div className="data-cell w-[12%]"><p className="small-text"><span className="lg:hidden">Last opened </span>{formatDate(student.lastAccessedAt)}</p></div>
                            <div className="data-menu">{hasRole(role , 'admin') && student.status==='active' && savingId!==student.studentId && <RowMenu title={`Actions for ${student.studentName}`} actions={[{label:'Remove from course' , icon:'fa-solid fa-user-minus' , onPick:()=>setRemoving(student)}]}></RowMenu>}</div>
                        </div>
                    ))}
                </DataTable>
            }
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
            {removing && <ConfirmModal icon="fa-user-minus" title="Remove From Course?" text={`${removing.studentName} loses access now and gets a message. Their progress is kept. They can join again themselves.`} label="Remove" variant="btn-danger" action={()=>handleRemove(removing.studentId)} onClose={()=>setRemoving(null)}></ConfirmModal>}
        </section>
    )
}
