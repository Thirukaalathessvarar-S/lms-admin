import {useState} from 'react'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteLesson , fetchLessons} from '../../store/asyncThunk/lessonThunk.ts'
import {formatLength} from '../../utils/format.ts'
import {changeStatus , newItems} from '../../utils/revisionItems.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {Badge} from '../../components/common/Badge.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {SetupCard} from './SetupCard.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

export function LessonsTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error} = useSelector((state:RootState)=>state.lesson);
    const open = useSelector((state:RootState)=>state.revision.open);
    const [deleteId , setDeleteId] = useState<string>('');
    const waiting = newItems(open?.lessons);
    const editorPath = `/courses/${course.id}/lessons`;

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
        <section id="lessons" className="flex max-lg:flex-col justify-between items-start gap-y-[28px]">
            <div className="w-[67%] max-lg:w-[100%]">
                <SectionHead title="Lessons" text="Students go through them in this order.">{items.length + waiting.length > 0 && <LinkButton to={`${editorPath}/new`} label="Add lesson" icon="fa-solid fa-plus"></LinkButton>}</SectionHead>
                {loading && <Loader kind="rows" count={4}></Loader>}
                {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchLessons({id:course.id , token}))}></ErrorState>}
                {!loading && error==='' && items.length + waiting.length===0 && <EmptyState icon="fa-solid fa-circle-play" title="No Lessons Yet" text="Add the first video. A link to an mp4 file is enough."><LinkButton to={`${editorPath}/new`} label="Add lesson" icon="fa-solid fa-plus"></LinkButton></EmptyState>}
                <div className="flex flex-col gap-[10px]">
                    {!loading && items.map((lesson)=>{
                        const isLive = lesson.type==='live';
                        const change = changeStatus(open?.lessons , lesson.id);
                        const path = isLive ? `/courses/${course.id}?tab=live` : `${editorPath}/${lesson.id}`;
                        const editActions = [{label:isLive ? 'Open live classes' : 'Edit' , icon:'fa-solid fa-pen' , onPick:()=>{navigate(path)}} , {label:'Student questions' , icon:'fa-solid fa-comments' , onPick:()=>{navigate(`${editorPath}/${lesson.id}?tab=questions`)}}];
                        return(
                            <ContentRow key={lesson.id} icon={isLive ? 'fa-solid fa-video' : 'fa-solid fa-circle-play'} title={`${lesson.order}. ${lesson.title}`} to={path} text={isLive ? `Live class · ${lesson.durationMinutes} min` : `Video · ${formatLength(lesson.durationSeconds)}`} statuses={[lesson.cancelledAt ? 'cancelled' : '' , change].filter((status)=>status!=='')} actions={isLive || change==='will_delete' ? editActions : [...editActions , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>setDeleteId(lesson.id)}]}>
                                {lesson.isFreePreview && <Badge label="Free preview" icon="fa-solid fa-eye" variant="badge-slate"></Badge>}
                            </ContentRow>
                        )
                    })}
                    {!loading && waiting.map((item)=><ContentRow key={item.id} icon="fa-solid fa-circle-play" title={`${item.content.order}. ${item.content.title}`} to={`${editorPath}/${item.id}`} text={`Video · ${formatLength(Number(item.content.durationSeconds))}`} statuses={['new_waiting']} actions={[{label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>navigate(`${editorPath}/${item.id}`)} , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>setDeleteId(item.id)}]}></ContentRow>)}
                </div>
            </div>
            <SetupCard course={course}></SetupCard>
            {deleteId!=='' && <ConfirmModal icon="fa-trash" title="Delete This Lesson?" text="Its quizzes and questions go with it. On a live course an admin approves this first." label="Delete lesson" variant="btn-danger" action={handleDelete} onClose={()=>setDeleteId('')}></ConfirmModal>}
        </section>
    )
}
