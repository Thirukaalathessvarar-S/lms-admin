import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteQuiz , fetchQuizzes} from '../../store/asyncThunk/quizThunk.ts'
import {formatLength} from '../../utils/format.ts'
import {changeStatus , newItems} from '../../utils/revisionItems.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {SideTabs} from '../../components/common/SideTabs.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {QuizEditor} from './QuizEditor.tsx'
import type {CourseTabProps , Quiz} from '../../interfaces/types.ts'

export function QuizzesTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const open = useSelector((state:RootState)=>state.revision.open);
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const {items , loading , error} = useSelector((state:RootState)=>state.quiz);
    const [pickedId , setPickedId] = useState<string>('');
    const [editId , setEditId] = useState<string | null>(null);      // '' = a new quiz
    const [deleteId , setDeleteId] = useState<string>('');
    const newLessons = newItems(open?.lessons).map((item)=>({id:item.id , title:String(item.content.title) , order:Number(item.content.order)}));
    const videoLessons = [...lessons.filter((lesson)=>lesson.type==='video').map((lesson)=>({id:lesson.id , title:lesson.title , order:lesson.order})) , ...newLessons].sort((a , b)=>a.order - b.order);
    const lesson = videoLessons.find((item)=>item.id===pickedId) ?? videoLessons[0];
    const lessonId = lesson?.id ?? '';
    const isNewLesson = newLessons.some((item)=>item.id===lessonId);
    const live = items.filter((quiz)=>quiz.lessonId===lessonId);
    const waiting = newItems(open?.quizzes).filter((item)=>item.content.lessonId===lessonId).map((item)=>({...item.content , id:item.id}) as unknown as Quiz);

    // a lesson that is not live yet has only waiting quizzes
    useEffect(()=>{
        if(lessonId==='' || isNewLesson){
            return;
        }
        const request = dispatch(fetchQuizzes({id:lessonId , token}));
        return ()=>{
            request.abort();
        };
    },[lessonId , isNewLesson , token])

    async function handleDelete(){
        try{
            await dispatch(deleteQuiz({id:deleteId , lessonId , token})).unwrap();
            toast.success('quiz deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the quiz');
        }
    }

    function rowText(quiz:Quiz){
        const kind = quiz.type==='practice' ? `Practice · ${formatLength(quiz.timeLimitSeconds)}` : quiz.isRequired ? 'Must be passed' : 'Not required';
        return `${kind} · pass at ${quiz.passPercent}%`;
    }

    if(lesson && editId!==null){
        return <QuizEditor courseId={course.id} lesson={lesson} quizId={editId} change={open?.quizzes.find((item)=>item.id===editId)} onClose={()=>setEditId(null)}></QuizEditor>
    }
    return(
        <section id="quizzes">
            <SectionHead title="Quizzes" text="Each quiz belongs to a video lesson."></SectionHead>
            {!lesson && <EmptyState icon="fa-solid fa-circle-question" title="Add a Video Lesson First" text="A quiz checks what a lesson has taught."></EmptyState>}
            {lesson &&
                <div className="flex max-md:flex-col justify-between items-start gap-y-[24px]">
                    <div className="w-[36%] max-md:w-[100%]">
                        <SideTabs items={videoLessons.map((item)=>({id:item.id , label:`${item.order}. ${item.title}` , icon:'fa-solid fa-circle-play'}))} activeId={lessonId} onPick={setPickedId}></SideTabs>
                    </div>
                    <div className="w-[60%] max-md:w-[100%] flex flex-col gap-[10px]">
                        <h3>{lesson.title}</h3>
                        {loading && !isNewLesson && <Loader kind="rows" count={2}></Loader>}
                        {!loading && error!=='' && !isNewLesson && <ErrorState message={error} onRetry={()=>dispatch(fetchQuizzes({id:lessonId , token}))}></ErrorState>}
                        {(!loading || isNewLesson) && live.length + waiting.length===0 && error==='' && <p>No quiz on this lesson yet.</p>}
                        {live.map((quiz)=>{
                            const change = changeStatus(open?.quizzes , quiz.id);
                            const path = `/quizzes/${quiz.id}/review`;
                            const seeAttempts = {label:'Attempts and code' , icon:'fa-solid fa-chart-simple' , onPick:()=>{navigate(path)}};
                            return <ContentRow key={quiz.id} icon="fa-solid fa-circle-question" title={quiz.title} to={path} text={rowText(quiz)} statuses={change==='' ? [] : [change]} actions={change==='will_delete' ? [seeAttempts] : [seeAttempts , {label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>setEditId(quiz.id)} , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>setDeleteId(quiz.id)}]}></ContentRow>
                        })}
                        {waiting.map((quiz)=><ContentRow key={quiz.id} icon="fa-solid fa-circle-question" title={quiz.title} text={rowText(quiz)} statuses={['new_waiting']} actions={[{label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>setEditId(quiz.id)} , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>setDeleteId(quiz.id)}]}></ContentRow>)}
                        <div className="flex justify-center mt-[14px]"><Button label="Add quiz" icon="fa-solid fa-plus" variant="btn-add" onClick={()=>setEditId('')}></Button></div>
                    </div>
                </div>
            }
            {deleteId!=='' && <ConfirmModal icon="fa-trash" title="Delete This Quiz?" text="Students can no longer take it. On a live course an admin approves this first." label="Delete quiz" variant="btn-danger" action={handleDelete} onClose={()=>setDeleteId('')}></ConfirmModal>}
        </section>
    )
}
