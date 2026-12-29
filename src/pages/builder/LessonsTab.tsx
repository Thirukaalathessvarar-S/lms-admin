import {useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteLesson , fetchLessons} from '../../store/asyncThunk/lessonThunk.ts'
import {formatLength} from '../../utils/format.ts'
import {lessonRows} from '../../utils/lessonRows.ts'
import {Button} from '../../components/common/Button.tsx'
import {Input} from '../../components/common/Input.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {StatBlock} from '../../components/common/StatBlock.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {LessonList} from './LessonList.tsx'
import {SetupCard} from './SetupCard.tsx'
import {CourseInfo} from './CourseInfo.tsx'
import type {CourseTabProps , LessonRowItem} from '../../interfaces/types.ts'

const filters: {id:string; label:string; keeps:(row:LessonRowItem)=>boolean}[] = [
    {id:'all' , label:'All' , keeps:()=>true},
    {id:'video' , label:'Video' , keeps:(row)=>!row.isLive},
    {id:'live' , label:'Live' , keeps:(row)=>row.isLive},
    {id:'preview' , label:'Free preview' , keeps:(row)=>row.isFreePreview},
    {id:'draft' , label:'Draft' , keeps:(row)=>row.isDraft}
];

export function LessonsTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error} = useSelector((state:RootState)=>state.lesson);
    const open = useSelector((state:RootState)=>state.revision.open);
    const [deleteId , setDeleteId] = useState<string>('');
    const [search , setSearch] = useState<string>('');
    const [filter , setFilter] = useState<string>('all');
    const rows = lessonRows(items , open?.courseId===course.id ? open.lessons : []);
    const text = search.trim().toLowerCase();
    const keeps = filters.find((item)=>item.id===filter)?.keeps ?? filters[0].keeps;
    const shown = rows.filter((row)=>keeps(row) && `${row.title} ${row.section}`.toLowerCase().includes(text));
    const tiles = [
        {icon:'fa-solid fa-list' , label:'Lessons' , value:rows.length},
        {icon:'fa-solid fa-clock' , label:'Video length' , value:formatLength(rows.reduce((total , row)=>total + (row.seconds ?? 0) , 0))},
        {icon:'fa-solid fa-eye' , label:'Free previews' , value:rows.filter((row)=>row.isFreePreview).length},
        {icon:'fa-solid fa-eye-slash' , label:'Drafts' , value:rows.filter((row)=>row.isDraft).length}
    ];
    const addPath = `/courses/${course.id}/lessons/new`;

    async function handleDelete(){
        try{
            await dispatch(deleteLesson({id:deleteId , courseId:course.id , token})).unwrap();
            toast.success('lesson deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the lesson');
        }
    }

    return(
        <section id="lessons" className="flex flex-col gap-[20px]">
            <div className="flex flex-wrap justify-between gap-y-[12px]">
                {tiles.map((tile)=><div key={tile.label} className="w-[24%] max-md:w-[49%] flex flex-col"><StatBlock icon={tile.icon} value={tile.value} label={tile.label} isCompact={true}></StatBlock></div>)}
            </div>
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                <div className="w-[67%] max-lg:w-[100%] flex flex-col gap-[16px]">
                    <SectionHead title="Lessons" text="Students go through them in this order. Drag a row to move it.">{rows.length > 0 && <LinkButton to={addPath} label="Add lesson" icon="fa-solid fa-plus"></LinkButton>}</SectionHead>
                    {rows.length > 0 &&
                        <>
                            <Input label="Search lessons" name="lessonSearch" placeholder="Title or section" onChange={setSearch}></Input>
                            <div className="flex flex-wrap gap-[8px]">
                                {filters.map((item)=><Button key={item.id} label={item.label} variant={filter===item.id ? 'chip-active' : 'chip'} onClick={()=>setFilter(item.id)}></Button>)}
                            </div>
                        </>
                    }
                    {loading && <Loader kind="rows" count={4}></Loader>}
                    {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchLessons({id:course.id , token}))}></ErrorState>}
                    {!loading && error==='' && rows.length===0 && <EmptyState icon="fa-solid fa-circle-play" title="No Lessons Yet" text="Add the first video. A link to an mp4 file is enough."><LinkButton to={addPath} label="Add lesson" icon="fa-solid fa-plus"></LinkButton></EmptyState>}
                    {!loading && rows.length > 0 && shown.length===0 && <p>No lesson here matches.</p>}
                    {!loading && <LessonList courseId={course.id} rows={rows} shown={shown} canMove={filter==='all' && text===''} onDelete={setDeleteId}></LessonList>}
                </div>
                <div className="w-[30%] max-lg:w-[100%] flex flex-col gap-[20px]">
                    <SetupCard course={course}></SetupCard>
                    <CourseInfo course={course}></CourseInfo>
                </div>
            </div>
            {deleteId!=='' && <ConfirmModal icon="fa-trash" title="Delete This Lesson?" text="Its quizzes and questions go with it. On a live course an admin approves this first." label="Delete lesson" variant="btn-danger" action={handleDelete} onClose={()=>setDeleteId('')}></ConfirmModal>}
        </section>
    )
}
