import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteReview , fetchCourseReviews} from '../../store/asyncThunk/reviewThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useListPlace from '../../hooks/UseListPlace.ts'
import usePager from '../../hooks/UsePager.ts'
import useSettled from '../../hooks/UseSettled.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord , formatDate} from '../../utils/format.ts'
import {hasRole} from '../../utils/roles.ts'
import {Avatar} from '../../components/common/Avatar.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {Rating} from '../../components/common/Rating.tsx'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {SearchBox} from '../../components/common/SearchBox.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

export function ReviewsTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {items , total , mark , loading , error} = useSelector((state:RootState)=>state.review);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading , 'reviews');
    const token = accessToken ?? '';
    const isAdmin = hasRole(user?.role , 'admin');
    const {readPlace , setPlace} = useListPlace([{name:'q'}]);
    const search = readPlace('q');
    const find = useSettled(search);
    const query = {id:course.id , skip , limit:PAGE_SIZE , search:find || undefined , token};
    const isReady = !loading && error==='';
    const isEmpty = isReady && find==='' && total===0;
    const listClass = useStillList(items.length);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>headAsks.includes(name) || (name==='delete-review' && isAdmin && items.some((review)=>review.id===id)));

    useEffect(()=>{
        const request = dispatch(fetchCourseReviews(query));
        return ()=>{
            request.abort();
        };
    },[course.id , page , find , mark.edits , token])

    async function handleDelete(){
        try{
            await dispatch(deleteReview({id:askItem , token})).unwrap();
            toast.success('review deleted');
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The review is not deleted' , err , 'Delete review');
        }
    }

    return(
        <section id="reviews" className="flex flex-col gap-[20px]">
            <ListHead isTab={true} title="Reviews" count={isReady && total > 0 ? countWord(total , 'review') : undefined} text="What everyone can read on the course page, the newest first. An admin checks each one before it shows.">{course.ratingCount > 0 && <Rating average={course.ratingAverage}></Rating>}</ListHead>
            {(search!=='' || (mark.id===course.id && total > 0)) && <div className="w-[40%] max-lg:w-[49%] max-sm:w-[100%]"><SearchBox name="search" placeholder="Search" defaultValue={search} isLive={true} onSearch={(text)=>setPlace('q' , text , true)}></SearchBox></div>}
            {loading && <Loader kind="list" count={3}></Loader>}
            {!loading && error!=='' && <FailNote message="The reviews did not load." onRetry={()=>dispatch(fetchCourseReviews(query))}></FailNote>}
            {isEmpty && <EmptyState icon="fa-solid fa-star" title="No Reviews Yet" text="Students can write one after they have used the course for a while."></EmptyState>}
            {isReady && !isEmpty && items.length===0 &&
                <div className="flex flex-col items-start gap-[8px]">
                    <p className="wrap-anywhere">No review here matches "{find}".</p>
                    <Button label="Clear the search" icon="fa-solid fa-rotate-left" variant="tap-link" onClick={()=>setPlace('q' , '')}></Button>
                </div>
            }
            {isReady && items.length > 0 &&
                <div className={listClass}>
                    {items.map((review)=>(
                        <div key={review.id} className="list-row">
                            <Avatar name={review.studentName}></Avatar>
                            <div className="flex-1 flex flex-col items-start gap-[4px]">
                                <p className="card-title">{review.studentName}</p>
                                <div className="flex flex-wrap items-center gap-x-[14px] gap-y-[4px]"><Rating average={review.rating}></Rating><span className="small-text">{formatDate(review.createdAt)}</span></div>
                                <p className="wrap-anywhere whitespace-pre-line">{review.body}</p>
                                {isAdmin && <RowMenu title={`More for the review by ${review.studentName}`} label={`More for ${review.studentName}`} actions={[{label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>openAsk('delete-review' , review.id)}]}></RowMenu>}
                            </div>
                        </div>
                    ))}
                </div>
            }
            {isReady && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
            {ask==='delete-review' && <ConfirmModal icon="fa-trash" title="Delete This Review?" text="It leaves the course page and the rating is counted again. This cannot be undone." label="Delete review" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
