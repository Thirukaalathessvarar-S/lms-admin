import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import {useSearchParams} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteComment , fetchComments} from '../../store/asyncThunk/commentThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useLeaveGuard from '../../hooks/UseLeaveGuard.ts'
import useListPlace from '../../hooks/UseListPlace.ts'
import usePager from '../../hooks/UsePager.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord} from '../../utils/format.ts'
import {matchesSearch} from '../../utils/searchText.ts'
import {CommentCard} from '../../components/card/CommentCard.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {ListTools} from '../../components/common/ListTools.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {CommentModal} from '../../components/modal/CommentModal.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {LessonProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;
const views = [{id:'' , label:'All'} , {id:'waiting' , label:'Waiting'} , {id:'answered' , label:'Answered'}];
const places = [{name:'q'} , {name:'show' , values:views.map((view)=>view.id)} , {name:'question'}];

export function LessonQuestions({lesson} : LessonProps){
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , replies , loading , repliesLoading , saving , error} = useSelector((state:RootState)=>state.comment);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading , 'lesson-questions');
    const {readPlace , setPlace} = useListPlace(places);
    const [drafts , setDrafts] = useState<{[id:string]:string}>({});
    const [leave , setLeave] = useState<(()=>void) | null>(null);
    const search = readPlace('q');
    const view = readPlace('show');
    const openId = readPlace('question');
    const query = {id:lesson.id , skip , limit:PAGE_SIZE , token};
    const isReady = !loading && error==='';
    const shown = items.filter((item)=>(view==='' || item.isApproved===(view==='answered')) && matchesSearch(search , [item.authorName , item.body]));
    const nextId = openId==='' ? shown.find((item)=>!item.isApproved)?.id : undefined;
    const listClass = useStillList(items.length);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady && !(openId!=='' && repliesLoading) , (name , id)=>!name.endsWith('-comment') || [...items , ...replies].some((item)=>item.id===id));
    const asked = [...items , ...replies].find((item)=>item.id===askItem);
    const word = asked?.parentId ? 'answer' : 'question';

    useEffect(()=>{
        const request = dispatch(fetchComments(query));
        return ()=>{
            request.abort();
        };
    },[lesson.id , page , token])

    // an answer that is written and not sent
    useLeaveGuard({isDialog:false , isPage:true , mustHold:()=>!saving && Object.values(drafts).some((text)=>text.trim()!=='') , onHeld:(go)=>setLeave(()=>go)});

    function handleToggle(id:string){
        const params = new URLSearchParams(searchParams);
        if(openId===id){
            params.delete('question');
        }
        else{
            params.set('question' , id);
        }
        setSearchParams(params);
    }

    async function handleDelete(){
        try{
            await dispatch(deleteComment({id:askItem , token})).unwrap();
            toast.success(`${word} deleted`);
            closeAsk();
            return '';
        }
        catch(err){
            return failLine(`The ${word} is not deleted` , err , `Delete ${word}`);
        }
    }

    return(
        <section id="lesson-questions" className="w-[76%] max-lg:w-[100%] flex flex-col gap-[20px]">
            <ListHead title="Student Questions" count={isReady && total > 0 ? countWord(total , 'question') : undefined} text="The class sees a question once answered."></ListHead>
            {isReady && items.length > 0 && <ListTools search={search} placeholder={total > PAGE_SIZE ? 'Search page' : 'Search'} filterLabel="Show" filters={views.map((item)=>({...item , count:items.filter((comment)=>item.id==='' || comment.isApproved===(item.id==='answered')).length}))} filter={view} onSearch={(text)=>setPlace('q' , text , true)} onFilter={(id)=>setPlace('show' , id)}></ListTools>}
            {isReady && total > PAGE_SIZE && <p className="small-text">Search and the counts cover the {items.length} questions on this page.</p>}
            {loading && <Loader kind="list" count={3}></Loader>}
            {!loading && error!=='' && <FailNote message="The questions did not load." onRetry={()=>dispatch(fetchComments(query))}></FailNote>}
            {isReady && items.length===0 && <EmptyState icon="fa-solid fa-comments" title="No Questions Yet" text="What students ask under this lesson shows here, and you get a message."></EmptyState>}
            {isReady && items.length > 0 && shown.length===0 &&
                <div className="flex flex-col items-start gap-[8px]">
                    <p className="wrap-anywhere">{search ? `No question here matches "${search}".` : view==='waiting' ? 'Every question here has an answer.' : 'No question here has an answer yet.'}</p>
                    <Button label={search ? 'Clear the search' : 'Show all questions'} icon="fa-solid fa-rotate-left" variant="tap-link" onClick={()=>setPlace(search ? 'q' : 'show' , '')}></Button>
                </div>
            }
            {isReady && shown.length > 0 && <div className={listClass}>{shown.map((comment)=><CommentCard key={comment.id} comment={comment} isOpen={openId===comment.id} isNext={nextId===comment.id} draft={drafts[comment.id] ?? ''} onDraft={(text)=>setDrafts((prev)=>({...prev , [comment.id]:text}))} onToggle={()=>handleToggle(comment.id)} onAsk={openAsk}></CommentCard>)}</div>}
            {isReady && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
            {ask==='edit-comment' && asked && <CommentModal comment={asked} onClose={closeAsk}></CommentModal>}
            {ask==='delete-comment' && asked && <ConfirmModal icon="fa-trash" title={asked.parentId ? 'Delete This Answer?' : 'Delete This Question?'} text={asked.parentId ? `The answer of ${asked.authorName} is gone for everyone. This cannot be undone.` : `The question of ${asked.authorName} is gone for everyone, with its answers. This cannot be undone.`} label={`Delete ${word}`} actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={closeAsk}></ConfirmModal>}
            {leave && <ConfirmModal icon="fa-pen" title="Discard Your Answer?" text="What you wrote is not sent yet." label="Discard" actionIcon="fa-solid fa-trash" variant="btn btn-error" action={leave} onClose={()=>setLeave(null)}></ConfirmModal>}
        </section>
    )
}
