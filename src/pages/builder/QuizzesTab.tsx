import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteQuiz , fetchQuizzes} from '../../store/asyncThunk/quizThunk.ts'
import {fetchLessons} from '../../store/asyncThunk/lessonThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useListPlace from '../../hooks/UseListPlace.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord} from '../../utils/format.ts'
import {newItems} from '../../utils/revisionItems.ts'
import {QuizRow} from '../../components/card/QuizRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {PartPicker} from '../../components/common/PartPicker.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {QuizEditor} from './QuizEditor.tsx'
import type {CourseTabProps , Quiz} from '../../interfaces/types.ts'

export function QuizzesTab({course , addLook} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const open = useSelector((state:RootState)=>state.revision.open);
    const {items:lessons , loading:lessonsLoading , error:lessonsError} = useSelector((state:RootState)=>state.lesson);
    const {items , listId , loading , error} = useSelector((state:RootState)=>state.quiz);
    const changes = open?.courseId===course.id ? open : null;
    const newLessons = newItems(changes?.lessons).map((item)=>({id:item.id , title:String(item.content.title) , order:Number(item.content.order)}));
    const videoLessons = [...lessons.filter((lesson)=>lesson.type==='video').map((lesson)=>({id:lesson.id , title:lesson.title , order:lesson.order})) , ...newLessons].sort((a , b)=>a.order - b.order);
    const {setPlace} = useListPlace([]);
    const lesson = videoLessons.find((item)=>item.id===searchParams.get('lesson')) ?? videoLessons[0];
    const lessonId = lesson?.id ?? '';
    const isNewLesson = newLessons.some((item)=>item.id===lessonId);
    const live = listId===lessonId ? items : [];
    const waiting = newItems(changes?.quizzes).filter((item)=>item.content.lessonId===lessonId).map((item)=>({...item.content , id:item.id}) as unknown as Quiz);
    const quizzes = [...live , ...waiting];
    const isLoading = lessonsLoading || (lessonId!=='' && !isNewLesson && (loading || listId!==lessonId));
    const hasFailed = !isLoading && !isNewLesson && error!=='';
    const isReady = !isLoading && !hasFailed && lessonsError==='';
    const listClass = useStillList(quizzes.length);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>headAsks.includes(name) || (name==='new-quiz' && lessonId!=='') || (['edit-quiz' , 'delete-quiz'].includes(name) && quizzes.some((quiz)=>quiz.id===id)));
    const picked = quizzes.find((quiz)=>quiz.id===askItem);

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
            await dispatch(deleteQuiz({id:askItem , lessonId , token})).unwrap();
            toast.success('quiz deleted');
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The quiz is not deleted' , err , 'Delete quiz');
        }
    }

    if(lesson && (ask==='new-quiz' || (ask==='edit-quiz' && (picked || !isReady)))){
        return <QuizEditor course={course} lesson={lesson} quizId={ask==='new-quiz' ? '' : askItem} change={changes?.quizzes.find((item)=>item.id===askItem)} onClose={closeAsk}></QuizEditor>
    }
    return(
        <section id="quizzes" className="flex flex-col gap-[20px] max-sm:gap-[14px]">
            <ListHead isTab={true} title="Quizzes" text="Each quiz belongs to a video lesson.">{lesson && <Button label="Add quiz" icon="fa-solid fa-plus" variant={addLook} onClick={()=>openAsk('new-quiz')}></Button>}</ListHead>
            {lessonsError!=='' && <FailNote message="The lessons did not load, so their quizzes cannot show." onRetry={()=>dispatch(fetchLessons({id:course.id , token}))}></FailNote>}
            {!lesson && lessonsLoading && <Loader kind="list" count={3}></Loader>}
            {!lesson && !lessonsLoading && lessonsError==='' && <EmptyState icon="fa-solid fa-circle-question" title="Add a Video Lesson First" text="A quiz checks what a lesson has taught."><LinkButton to={`/courses/${course.id}/lessons/new`} label="Add lesson" icon="fa-solid fa-plus" variant={addLook}></LinkButton></EmptyState>}
            {lesson &&
                <div className="flex max-lg:flex-col justify-between items-start gap-y-[20px]">
                    <div className="w-[32%] max-lg:w-[100%]"><PartPicker label="Lesson" items={videoLessons.map((item)=>({id:item.id , label:`${item.order}. ${item.title}` , icon:'fa-solid fa-circle-play'}))} activeId={lessonId} onPick={(id)=>setPlace('lesson' , id)}></PartPicker></div>
                    <div className="w-[64%] max-lg:w-[100%] flex flex-col gap-[20px]">
                        <div className="flex flex-wrap items-center gap-[10px] max-lg:hidden"><h3>{lesson.title}</h3>{isReady && quizzes.length > 0 && <span className="count-pill">{countWord(quizzes.length , 'quiz')}</span>}</div>
                        {isLoading && <Loader kind="list" count={2}></Loader>}
                        {hasFailed && <FailNote message="The quizzes of this lesson did not load." onRetry={()=>dispatch(fetchQuizzes({id:lessonId , token}))}></FailNote>}
                        {isReady && quizzes.length===0 && <p>No quiz on this lesson yet. Press Add quiz to write the first one.</p>}
                        {isReady && quizzes.length > 0 && <div className={listClass}>{quizzes.map((quiz)=><QuizRow key={quiz.id} quiz={quiz} changes={changes?.quizzes} onAsk={openAsk}></QuizRow>)}</div>}
                    </div>
                </div>
            }
            {ask==='delete-quiz' && picked && <ConfirmModal icon="fa-trash" title="Delete This Quiz?" text={`Students can no longer take "${picked.title}". On a live course an admin approves this first.`} label="Delete quiz" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
