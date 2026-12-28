import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchComments} from '../../store/asyncThunk/commentThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {CommentCard} from '../../components/card/CommentCard.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import type {LessonProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

export function LessonQuestions({lesson} : LessonProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error} = useSelector((state:RootState)=>state.comment);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const [openId , setOpenId] = useState<string>('');
    const query = {id:lesson.id , skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchComments(query));
        return ()=>{
            request.abort();
        };
    },[lesson.id , page , token])

    return(
        <section id="lesson-questions">
            <SectionHead title="Student Questions" text="A question is hidden from the class until you answer it."></SectionHead>
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchComments(query))}></ErrorState>}
            {!loading && error==='' && items.length===0 && <EmptyState icon="fa-solid fa-comments" title="No Questions Yet" text={`Nobody has asked anything about "${lesson.title}".`}></EmptyState>}
            <div className="w-[70%] max-lg:w-[100%] flex flex-col gap-[28px]">
                {!loading && items.map((comment)=><CommentCard key={comment.id} comment={comment} isOpen={openId===comment.id} onToggle={()=>setOpenId(openId===comment.id ? '' : comment.id)}></CommentCard>)}
            </div>
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
        </section>
    )
}
