import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchPendingRevisions , setRevisionStatus} from '../../store/asyncThunk/reviewThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {formatDateTime} from '../../utils/format.ts'
import {failLine} from '../../utils/failLine.ts'
import {ApprovalRow} from '../../components/card/ApprovalRow.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'

const PAGE_SIZE = 20;

export function PendingChanges(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {pending , pendingTotal , loading , error , savingId} = useSelector((state:RootState)=>state.revision);
    const {page , skip , setPage} = usePager(PAGE_SIZE , pendingTotal , loading);
    const query = {skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchPendingRevisions(query));
        return ()=>{
            request.abort();
        };
    },[page , token])

    async function handleDecide(id:string , action:'approve' | 'reject' | 'request-changes' , reviewNote?:string){
        try{
            await dispatch(setRevisionStatus({id , action , reviewNote , token})).unwrap();
            toast.success(action==='approve' ? 'the changes are live' : 'note sent to the teacher');
        }
        catch(err){
            if(action!=='approve'){
                return failLine(action==='reject' ? 'The changes are not rejected' : 'The note is not sent' , err , action==='reject' ? 'Reject' : 'Send note');     // the dialog shows it
            }
            toast.error(typeof err==='string' ? err : 'could not save the decision');
        }
        dispatch(fetchPendingRevisions(query));
        return '';
    }

    return(
        <section id="pending-changes" className="flex flex-col gap-[12px]">
            {loading && pending.length===0 && <Loader kind="rows" count={4}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchPendingRevisions(query))}></ErrorState>}
            {!loading && error==='' && pending.length===0 && <EmptyState icon="fa-solid fa-mug-hot" title="Nothing Waits Here" text="When a teacher changes a live course, the changes wait here."></EmptyState>}
            {error==='' && pending.map((revision)=>(
                <ApprovalRow key={revision.id} title={revision.courseTitle} text={`Changes started ${formatDateTime(revision.createdAt)}`} isBusy={savingId===revision.id} canAskChanges={true} rejectTitle="Reject These Changes?" onApprove={()=>handleDecide(revision.id , 'approve')} onRefresh={()=>dispatch(fetchPendingRevisions(query))} onDecide={(action , note)=>handleDecide(revision.id , action , note)}>
                    <LinkButton to={`/courses/${revision.courseId}?tab=changes`} label="See the changes" variant="btn-quiet btn-small"></LinkButton>
                </ApprovalRow>
            ))}
            <Pagination currentPage={page} pageSize={PAGE_SIZE} total={pendingTotal} onPage={setPage}></Pagination>
        </section>
    )
}
