import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchDeletedLiveClasses , fetchLessons} from '../../store/asyncThunk/lessonThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useListPlace from '../../hooks/UseListPlace.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {classEnd , countWord , isPast} from '../../utils/format.ts'
import {LiveClassRow} from '../../components/card/LiveClassRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {ListTools} from '../../components/common/ListTools.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {LiveAsk} from './LiveAsk.tsx'
import {LiveDeleted} from './LiveDeleted.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

const places = [{name:'show' , values:['past' , 'cancelled' , 'deleted']}];
const emptyWords: {[view:string]:string} = {'':'No class is planned now.' , past:'No class has ended yet.' , cancelled:'No class was cancelled.'};

export function LiveTab({course , addLook} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , deleted , loading , error} = useSelector((state:RootState)=>state.lesson);
    const {readPlace , setPlace} = useListPlace(places);
    const view = readPlace('show');
    const classes = items.filter((lesson)=>lesson.type==='live').sort((a , b)=>String(a.startsAt).localeCompare(String(b.startsAt)));
    const upcoming = classes.filter((lesson)=>!lesson.cancelledAt && !isPast(classEnd(lesson)));
    const past = classes.filter((lesson)=>!lesson.cancelledAt && isPast(classEnd(lesson))).reverse();
    const cancelled = classes.filter((lesson)=>!!lesson.cancelledAt);
    const shown = view==='past' ? past : view==='cancelled' ? cancelled : upcoming;
    const isReady = !loading && error==='';
    const isEmpty = classes.length + deleted.length===0;
    const listClass = useStillList(shown.length);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>headAsks.includes(name) || name==='new-class' || (['edit-class' , 'cancel-class' , 'delete-class'].includes(name) && classes.some((lesson)=>lesson.id===id)));

    useEffect(()=>{
        const request = dispatch(fetchDeletedLiveClasses({id:course.id , token}));
        return ()=>{
            request.abort();
        };
    },[course.id , token])

    return(
        <section id="live-classes" className="flex flex-col gap-[20px] max-sm:gap-[14px]">
            <ListHead isTab={true} title="Live Classes" count={isReady && classes.length > 0 ? countWord(classes.length , 'class') : undefined} text="A meeting link and a time. Students get a message, and changes are live at once."><Button label="Add live class" icon="fa-solid fa-plus" variant={addLook} onClick={()=>openAsk('new-class')}></Button></ListHead>
            {!isEmpty && <ListTools filterLabel="Show" filters={[{id:'' , label:'Upcoming' , count:upcoming.length} , {id:'past' , label:'Past' , count:past.length} , {id:'cancelled' , label:'Cancelled' , count:cancelled.length} , {id:'deleted' , label:'Deleted' , count:deleted.length}]} filter={view} onFilter={(id)=>setPlace('show' , id)}></ListTools>}
            {loading && <Loader kind="list" count={3}></Loader>}
            {!loading && error!=='' && <FailNote message="The live classes did not load." onRetry={()=>dispatch(fetchLessons({id:course.id , token}))}></FailNote>}
            {isReady && isEmpty && <EmptyState icon="fa-solid fa-video" title="No Live Classes Yet" text="Press Add live class and give it a time and a Meet or Zoom link."></EmptyState>}
            {isReady && !isEmpty && view!=='deleted' && shown.length===0 && <p>{emptyWords[view]}{view==='' && ' Press Add live class to plan the next one.'}</p>}
            {isReady && view==='deleted' && <LiveDeleted courseId={course.id} items={deleted}></LiveDeleted>}
            {isReady && view!=='deleted' && shown.length > 0 && <div className={listClass}>{shown.map((lesson)=><LiveClassRow key={lesson.id} lesson={lesson} view={view} onAsk={openAsk}></LiveClassRow>)}</div>}
            <LiveAsk ask={ask} courseId={course.id} lesson={classes.find((lesson)=>lesson.id===askItem) ?? null} nextOrder={Math.max(0 , ...items.map((lesson)=>lesson.order)) + 1} onClose={closeAsk}></LiveAsk>
        </section>
    )
}
