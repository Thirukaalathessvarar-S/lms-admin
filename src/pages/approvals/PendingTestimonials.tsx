import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchPendingTestimonials , setTestimonialStatus} from '../../store/asyncThunk/testimonialThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {formatDate} from '../../utils/format.ts'
import {failLine} from '../../utils/failLine.ts'
import {ApprovalRow} from '../../components/card/ApprovalRow.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'

const PAGE_SIZE = 20;

export function PendingTestimonials(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {pending , pendingTotal , loading , error , savingId} = useSelector((state:RootState)=>state.testimonial);
    const {page , skip , setPage} = usePager(PAGE_SIZE , pendingTotal , loading);
    const query = {skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchPendingTestimonials(query));
        return ()=>{
            request.abort();
        };
    },[page , token])

    async function handleDecide(id:string , action:'approve' | 'reject'){
        try{
            await dispatch(setTestimonialStatus({id , action , token})).unwrap();
            toast.success(action==='approve' ? 'testimonial is on the website' : 'testimonial rejected');
        }
        catch(err){
            if(action!=='approve'){
                return failLine('The testimonial is not rejected' , err , 'Reject');     // the dialog shows it
            }
            toast.error(typeof err==='string' ? err : 'could not save the decision');
        }
        dispatch(fetchPendingTestimonials(query));
        return '';
    }

    return(
        <section id="pending-testimonials" className="flex flex-col gap-[12px]">
            {loading && pending.length===0 && <Loader kind="rows" count={4}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchPendingTestimonials(query))}></ErrorState>}
            {!loading && error==='' && pending.length===0 && <EmptyState icon="fa-solid fa-quote-left" title="Nothing Waits Here" text="New testimonials from students show up here first."></EmptyState>}
            {error==='' && pending.map((testimonial)=>(
                <ApprovalRow key={testimonial.id} title={testimonial.studentName} text={formatDate(testimonial.createdAt)} note={testimonial.body} person={testimonial.studentName} isBusy={savingId===testimonial.id} canAskChanges={false} rejectTitle="Reject This Testimonial?" rejectText="It will not be shown on the website." onApprove={()=>handleDecide(testimonial.id , 'approve')} onRefresh={()=>dispatch(fetchPendingTestimonials(query))} onDecide={()=>handleDecide(testimonial.id , 'reject')}></ApprovalRow>
            ))}
            <Pagination currentPage={page} pageSize={PAGE_SIZE} total={pendingTotal} onPage={setPage}></Pagination>
        </section>
    )
}
