import {useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchPublicReviews} from '../../store/asyncThunk/publicThunk.ts'
import {countWord , formatDate} from '../../utils/format.ts'
import {Avatar} from '../../components/common/Avatar.tsx'
import {Rating} from '../../components/common/Rating.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'

export function CourseReviews(){
    const dispatch = useDispatch<AppDispatch>();
    const {detail , reviews , reviewTotal , loadingReviews} = useSelector((state:RootState)=>state.public);
    const isIn = useSelector((state:RootState)=>state.studentEnrollment.items.some((item)=>item.courseId===detail?.id && (item.status==='active' || item.status==='completed')));
    const [moreError , setMoreError] = useState<string>('');

    async function handleMore(){
        setMoreError('');
        try{
            await dispatch(fetchPublicReviews({slug:detail?.slug ?? '' , skip:reviews.length})).unwrap();
        }
        catch(err){
            setMoreError(`More reviews did not load: ${typeof err==='string' ? err : 'check your connection'}.`);
        }
    }

    return(
        <div className="flex flex-col gap-[20px]">
            <ListHead title="Reviews" count={reviewTotal > 0 ? countWord(reviewTotal , 'review') : undefined}></ListHead>
            {reviews.length===0 && <EmptyState icon="fa-solid fa-star" title="No Reviews Yet" text={isIn ? 'Be the first to say what this course is like.' : 'Students of this course write them. Join, then write the first one.'}>{isIn && <LinkButton to={`/learn/${detail?.id}?panel=review`} label="Write a review" variant="btn-line"></LinkButton>}</EmptyState>}
            <div className="flex flex-col gap-[28px]">
                {reviews.map((review)=>(
                    <div key={`${review.reviewerName}-${review.createdAt}`} className="flex items-start gap-[14px]">
                        <Avatar name={review.reviewerName}></Avatar>
                        <div className="flex-1 flex flex-col gap-[4px]">
                            <p className="label">{review.reviewerName}</p>
                            <div className="flex flex-wrap items-center gap-x-[12px]"><Rating average={review.rating}></Rating><span className="small-text">{formatDate(review.createdAt)}</span></div>
                            <p className="wrap-anywhere whitespace-pre-line">{review.body}</p>
                        </div>
                    </div>
                ))}
            </div>
            <FailNote message={moreError}></FailNote>
            {reviews.length < reviewTotal && <div><Button label={moreError==='' ? 'Load more reviews' : 'Try again'} variant="btn-line" isLoading={loadingReviews} onClick={handleMore}></Button></div>}
        </div>
    )
}
