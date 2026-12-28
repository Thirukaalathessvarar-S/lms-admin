import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteReview , fetchCourseReviews} from '../../store/asyncThunk/reviewThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {formatDate} from '../../utils/format.ts'
import {hasRole} from '../../utils/roles.ts'
import {Avatar} from '../../components/common/Avatar.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {Rating} from '../../components/common/Rating.tsx'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

export function ReviewsTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {items , total , loading , error} = useSelector((state:RootState)=>state.review);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const [deleteId , setDeleteId] = useState<string>('');
    const token = accessToken ?? '';
    const query = {id:course.id , skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchCourseReviews(query));
        return ()=>{
            request.abort();
        };
    },[course.id , page , token])

    async function handleDelete(){
        try{
            await dispatch(deleteReview({id:deleteId , token})).unwrap();
            toast.success('review deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the review');
        }
    }

    return(
        <section id="reviews">
            <SectionHead title="Reviews" text="What everyone can read on the course page. New ones are checked by an admin first.">{course.ratingCount > 0 && <Rating average={course.ratingAverage} count={course.ratingCount}></Rating>}</SectionHead>
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchCourseReviews(query))}></ErrorState>}
            {!loading && error==='' && items.length===0 && <EmptyState icon="fa-solid fa-star" title="No Reviews Yet" text="Students can write one after they have used the course for a while."></EmptyState>}
            <div className="flex flex-col gap-[10px]">
                {!loading && error==='' && items.map((review)=>(
                    <div key={review.id} className="row-card row-card-nowrap">
                        <div className="w-[88%] flex items-start gap-[14px]">
                            <Avatar name={review.studentName}></Avatar>
                            <div className="w-[90%] flex flex-col gap-[4px]"><p className="card-title">{review.studentName}</p><p className="small-text">{review.rating} of 5 · {formatDate(review.createdAt)}</p><p className="wrap-anywhere whitespace-pre-line">{review.body}</p></div>
                        </div>
                        {hasRole(user?.role , 'admin') && <RowMenu title="Actions for this review" actions={[{label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>setDeleteId(review.id)}]}></RowMenu>}
                    </div>
                ))}
            </div>
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
            {deleteId!=='' && <ConfirmModal icon="fa-trash" title="Delete This Review?" text="It leaves the course page and the rating is counted again. This cannot be undone." label="Delete review" variant="btn-danger" action={handleDelete} onClose={()=>setDeleteId('')}></ConfirmModal>}
        </section>
    )
}
