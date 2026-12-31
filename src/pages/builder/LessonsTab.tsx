import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteLesson , fetchLessons} from '../../store/asyncThunk/lessonThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useListPlace from '../../hooks/UseListPlace.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord , formatLength} from '../../utils/format.ts'
import {lessonRows} from '../../utils/lessonRows.ts'
import {matchesSearch} from '../../utils/searchText.ts'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {ListTools} from '../../components/common/ListTools.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {LessonList} from './LessonList.tsx'
import {SetupCard} from './SetupCard.tsx'
import type {CourseTabProps , LessonRowItem} from '../../interfaces/types.ts'

const filters: {id:string; label:string; keeps:(row:LessonRowItem)=>boolean}[] = [
    {id:'' , label:'All' , keeps:()=>true},
    {id:'video' , label:'Video' , keeps:(row)=>!row.isLive},
    {id:'live' , label:'Live' , keeps:(row)=>row.isLive},
    {id:'preview' , label:'Free preview' , keeps:(row)=>row.isFreePreview},
    {id:'draft' , label:'Draft' , keeps:(row)=>row.isDraft}
];
const places = [{name:'q'} , {name:'show' , values:filters.map((item)=>item.id)}];

export function LessonsTab({course , addLook} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error} = useSelector((state:RootState)=>state.lesson);
    const open = useSelector((state:RootState)=>state.revision.open);
    const {readPlace , setPlace} = useListPlace(places);
    const search = readPlace('q');
    const filter = readPlace('show');
    const rows = lessonRows(items , open?.courseId===course.id ? open.lessons : []);
    const keeps = filters.find((item)=>item.id===filter)?.keeps ?? filters[0].keeps;
    const shown = rows.filter((row)=>keeps(row) && matchesSearch(search , [row.title , row.section]));
    const isReady = !loading && error==='';
    const seconds = rows.reduce((total , row)=>total + (row.seconds ?? 0) , 0);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>headAsks.includes(name) || (name==='delete-lesson' && rows.some((row)=>row.id===id)));
    const picked = rows.find((row)=>row.id===askItem);
    const addPath = `/courses/${course.id}/lessons/new`;

    async function handleDelete(){
        try{
            await dispatch(deleteLesson({id:askItem , courseId:course.id , token})).unwrap();
            toast.success('lesson deleted');
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The lesson is not deleted' , err , 'Delete lesson');
        }
    }

    return(
        <section id="lessons" className="flex max-lg:flex-col justify-between items-start gap-y-[40px]">
            <div className="w-[68%] max-lg:w-[100%] flex flex-col gap-[20px] max-sm:gap-[14px]">
                <ListHead isTab={true} title="Lessons" count={isReady && rows.length > 0 ? countWord(rows.length , 'lesson') : undefined} text={seconds > 0 ? `${formatLength(seconds)} of video, in the order students go through it.` : undefined}>
                    {rows.length > 0 && <LinkButton to={addPath} label="Add lesson" icon="fa-solid fa-plus" variant={addLook}></LinkButton>}
                </ListHead>
                {rows.length > 0 && <ListTools search={search} filterLabel="Show" filters={filters.map((item)=>({id:item.id , label:item.label , count:rows.filter(item.keeps).length}))} filter={filter} onSearch={(text)=>setPlace('q' , text , true)} onFilter={(id)=>setPlace('show' , id)}></ListTools>}
                {loading && <Loader kind="list" count={4}></Loader>}
                {!loading && error!=='' && <FailNote message="The lessons did not load." onRetry={()=>dispatch(fetchLessons({id:course.id , token}))}></FailNote>}
                {isReady && rows.length===0 && <EmptyState icon="fa-solid fa-circle-play" title="No Lessons Yet" text="Add the first video. A link to an mp4 file is enough."><LinkButton to={addPath} label="Add lesson" icon="fa-solid fa-plus" variant={addLook}></LinkButton></EmptyState>}
                {isReady && rows.length > 0 && shown.length===0 &&
                    <div className="flex flex-col items-start gap-[8px]">
                        <p className="wrap-anywhere">{search ? `No lesson here matches "${search}".` : 'No lesson is of this kind now.'}</p>
                        <Button label={search ? 'Clear the search' : 'Show all lessons'} icon="fa-solid fa-rotate-left" variant="tap-link" onClick={()=>setPlace(search ? 'q' : 'show' , '')}></Button>
                    </div>
                }
                {isReady && shown.length > 0 && <LessonList courseId={course.id} rows={rows} shown={shown} canMove={filter==='' && search===''} onDelete={(id)=>openAsk('delete-lesson' , id)}></LessonList>}
            </div>
            <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1600} className="w-[27%] max-lg:w-[100%]"><SetupCard course={course}></SetupCard></div>
            {ask==='delete-lesson' && picked && <ConfirmModal icon="fa-trash" title="Delete This Lesson?" text={`"${picked.title}", its quizzes and its questions go away. On a live course an admin approves this first.`} label="Delete lesson" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
