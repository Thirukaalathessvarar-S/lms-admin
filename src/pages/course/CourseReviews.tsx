import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchPublicReviews} from '../../store/asyncThunk/publicThunk.ts'
import {formatDate} from '../../utils/format.ts'
import {Avatar} from '../../components/common/Avatar.tsx'
import {Rating} from '../../components/common/Rating.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Panel} from '../../components/common/Panel.tsx'

export function CourseReviews(){
    const dispatch = useDispatch<AppDispatch>();
    const {detail , reviews , reviewTotal , loadingReviews} = useSelector((state:RootState)=>state.public);

    async function handleMore(){
        try{
            await dispatch(fetchPublicReviews({slug:detail?.slug ?? '' , skip:reviews.length})).unwrap();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not load more reviews');
        }
    }

    return(
        <Panel title="Reviews" action={detail && detail.ratingCount > 0 && <Rating average={detail.ratingAverage} count={detail.ratingCount}></Rating>}>
            {reviews.length===0 && <EmptyState icon="fa-solid fa-star" title="No Reviews Yet" text="Students can write one from inside the course."></EmptyState>}
            <div className="flex flex-col gap-[28px]">
                {reviews.map((review)=>(
                    <div key={`${review.reviewerName}-${review.createdAt}`} className="flex items-start gap-[14px]">
                        <Avatar name={review.reviewerName}></Avatar>
                        <div className="flex flex-col gap-[4px]">
                            <p className="label">{review.reviewerName} <span className="caption">{formatDate(review.createdAt)}</span></p>
                            <Rating average={review.rating}></Rating>
                            <p className="wrap-anywhere whitespace-pre-line">{review.body}</p>
                        </div>
                    </div>
                ))}
            </div>
            {reviews.length < reviewTotal && <div className="mt-[20px]"><Button label="Load more reviews" variant="btn-quiet" isLoading={loadingReviews} onClick={handleMore}></Button></div>}
        </Panel>
    )
}
