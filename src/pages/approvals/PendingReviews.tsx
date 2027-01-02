import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchPendingReviews , setReviewStatus} from '../../store/asyncThunk/reviewThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {formatDate} from '../../utils/format.ts'
import {failLine} from '../../utils/failLine.ts'
import {ApprovalRow} from '../../components/card/ApprovalRow.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'

const PAGE_SIZE = 20;

export function PendingReviews(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {pending , pendingTotal , loading , error , savingId} = useSelector((state:RootState)=>state.review);
    const {page , skip , setPage} = usePager(PAGE_SIZE , pendingTotal , loading);
    const query = {skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchPendingReviews(query));
        return ()=>{
            request.abort();
        };
    },[page , token])

    async function handleDecide(id:string , action:'approve' | 'reject'){
        try{
            await dispatch(setReviewStatus({id , action , token})).unwrap();
            toast.success(action==='approve' ? 'review is on the course page' : 'review rejected');
        }
        catch(err){
            if(action!=='approve'){
                return failLine('The review is not rejected' , err , 'Reject');     // the dialog shows it
            }
            toast.error(typeof err==='string' ? err : 'could not save the decision');
        }
        dispatch(fetchPendingReviews(query));
        return '';
    }

    return(
        <section id="pending-reviews" className="flex flex-col gap-[12px]">
            {loading && pending.length===0 && <Loader kind="rows" count={4}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchPendingReviews(query))}></ErrorState>}
            {!loading && error==='' && pending.length===0 && <EmptyState icon="fa-solid fa-star" title="Nothing Waits Here" text="New reviews from students show up here first."></EmptyState>}
            {error==='' && pending.map((review)=>(
                <ApprovalRow key={review.id} title={`Review from ${review.studentName}`} rating={review.rating} text={formatDate(review.createdAt)} note={review.body} person={review.studentName} isBusy={savingId===review.id} canAskChanges={false} rejectTitle="Reject This Review?" rejectText="Nobody will see it on the course page." onApprove={()=>handleDecide(review.id , 'approve')} onRefresh={()=>dispatch(fetchPendingReviews(query))} onDecide={()=>handleDecide(review.id , 'reject')}>
                    <LinkButton to={`/courses/${review.courseId}`} label="Open the course" variant="btn-quiet btn-small"></LinkButton>
                </ApprovalRow>
            ))}
            <Pagination currentPage={page} pageSize={PAGE_SIZE} total={pendingTotal} onPage={setPage}></Pagination>
        </section>
    )
}
