import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchPendingCourses , setCourseStatus} from '../../store/asyncThunk/courseThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {formatDate , formatPrice , levelWord} from '../../utils/format.ts'
import {failLine} from '../../utils/failLine.ts'
import {ApprovalRow} from '../../components/card/ApprovalRow.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import type {CourseAction} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

export function PendingCourses(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {pending , pendingTotal , loading , error , savingId} = useSelector((state:RootState)=>state.course);
    const {page , skip , setPage} = usePager(PAGE_SIZE , pendingTotal , loading);
    const query = {skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchPendingCourses(query));
        return ()=>{
            request.abort();
        };
    },[page , token])

    async function handleDecide(id:string , action:CourseAction , reviewNote?:string){
        try{
            await dispatch(setCourseStatus({id , action , reviewNote , token})).unwrap();
            toast.success(action==='approve' ? 'course is live' : 'note sent to the teacher');
        }
        catch(err){
            if(action!=='approve'){
                return failLine(action==='reject' ? 'The course is not rejected' : 'The note is not sent' , err , action==='reject' ? 'Reject' : 'Send note');     // the dialog shows it
            }
            toast.error(typeof err==='string' ? err : 'could not save the decision');
        }
        // someone else may have decided it , and a longer list moves up
        dispatch(fetchPendingCourses(query));
        return '';
    }

    return(
        <section id="pending-courses" className="flex flex-col gap-[12px]">
            {loading && pending.length===0 && <Loader kind="rows" count={4}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchPendingCourses(query))}></ErrorState>}
            {!loading && error==='' && pending.length===0 && <EmptyState icon="fa-solid fa-mug-hot" title="Nothing Waits Here" text="Courses that teachers send for approval show up here."></EmptyState>}
            {error==='' && pending.map((course)=>(
                <ApprovalRow key={course.id} title={course.title} text={`${course.category} · ${levelWord(course.level)} · ${formatPrice(course.price)} · created ${formatDate(course.createdAt)}`} note={course.description} isBusy={savingId===course.id} canAskChanges={true} rejectTitle="Reject This Course?" onApprove={()=>handleDecide(course.id , 'approve')} onRefresh={()=>dispatch(fetchPendingCourses(query))} onDecide={(action , note)=>handleDecide(course.id , action , note)}>
                    <LinkButton to={`/courses/${course.id}`} label="Look inside" variant="btn-quiet btn-small"></LinkButton>
                </ApprovalRow>
            ))}
            <Pagination currentPage={page} pageSize={PAGE_SIZE} total={pendingTotal} onPage={setPage}></Pagination>
        </section>
    )
}
