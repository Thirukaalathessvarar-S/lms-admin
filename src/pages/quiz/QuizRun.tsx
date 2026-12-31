import {useRef , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {submitQuiz} from '../../store/asyncThunk/quizThunk.ts'
import {keepAnswer} from '../../store/slice/student/studentQuizSlice.ts'
import {countWord} from '../../utils/format.ts'
import {isAnswered} from '../../utils/isAnswered.ts'
import {FocusHead} from '../../components/navigation/FocusHead.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {ExamSteps} from '../exam/ExamSteps.tsx'
import {QuizQuestion} from './QuizQuestion.tsx'
import type {QuizRunProps} from '../../interfaces/types.ts'

const noAnswers = {};

export function QuizRun({attempt , courseId} : QuizRunProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , saving} = useSelector((state:RootState)=>state.studentQuiz);
    const answers = useSelector((state:RootState)=>state.studentQuiz.drafts[attempt.id]) ?? noAnswers;
    const exitTo = courseId ? `/learn/${courseId}?lesson=${detail?.lessonId}` : '/my-courses';
    const [current , setCurrent] = useState<number>(0);
    const [isAsking , setAsking] = useState<boolean>(false);
    const [sendError , setSendError] = useState<string>('');
    const sentRef = useRef<boolean>(false);
    const questions = attempt.questions ?? [];
    const question = questions[current];
    const doneCount = questions.filter((item)=>isAnswered(answers[item.id])).length;
    const openCount = questions.length - doneCount;
    const limit = detail?.timeLimitSeconds;
    const endsAt = limit ? new Date(new Date(attempt.startedAt).getTime() + limit * 1000).toISOString() : undefined;

    async function handleSubmit(){
        if(sentRef.current){
            return;
        }
        sentRef.current = true;
        setSendError('');
        try{
            await dispatch(submitQuiz({attemptId:attempt.id , courseId , answers:questions.map((item)=>({questionId:item.id , answer:answers[item.id] ?? null})) , token})).unwrap();
            window.scrollTo(0 , 0);
        }
        catch(err){
            sentRef.current = false;
            setSendError(`The quiz is not handed in: ${typeof err==='string' ? err : 'check your connection'}. Your answers are still here.`);
        }
    }

    function handleEnd(){
        toast('time is over, your answers are handed in');
        handleSubmit();
    }

    function handleMove(index:number){
        setCurrent(index);
        window.scrollTo(0 , 0);
    }

    return(
        <>
            <FocusHead title={detail?.title ?? 'Quiz'} exitTo={exitTo} exitLabel="Leave" endsAt={endsAt} onEnd={handleEnd} progress={questions.length > 0 ? `${doneCount}\u00a0of\u00a0${questions.length} answered` : undefined}></FocusHead>
            <main className="container page">
                {questions.length===0 ?
                    <EmptyState icon="fa-solid fa-list-check" title="No Question Yet" text="Your teacher has not added a question to this quiz."><LinkButton to={exitTo} label={courseId ? 'Back to lesson' : 'Back to My Courses'} variant="btn btn-main"></LinkButton></EmptyState>
                    : <div className="exam-run flex flex-row-reverse max-lg:flex-col justify-between items-start gap-y-[14px]">
                        <aside className="w-[29%] max-lg:w-[100%] flex flex-col gap-[12px]">
                            <h2 className="side-title max-lg:hidden">All Questions</h2>
                            <ExamSteps questions={questions} answers={answers} current={current} onPick={handleMove}></ExamSteps>
                            {current < questions.length - 1 && <div className="max-lg:hidden"><Button label="Hand in" icon="fa-solid fa-paper-plane" variant="btn-line" isLoading={saving} onClick={()=>setAsking(true)}></Button></div>}
                        </aside>
                        <div className="w-[66%] max-lg:w-[100%] flex flex-col gap-[12px]">
                            <QuizQuestion title={detail?.title ?? 'Quiz'} question={question} number={current + 1} total={questions.length} answer={answers[question.id] ?? null} isSubmitting={saving} onAnswer={(answer)=>dispatch(keepAnswer({attemptId:attempt.id , questionId:question.id , answer}))} onMove={handleMove} onHandIn={()=>setAsking(true)}></QuizQuestion>
                            <FailNote message={sendError} onRetry={handleSubmit}></FailNote>
                            {current < questions.length - 1 && <div className="hidden max-lg:block"><Button label="Hand in" icon="fa-solid fa-paper-plane" variant="tap-link" isLoading={saving} onClick={()=>setAsking(true)}></Button></div>}
                        </div>
                    </div>
                }
            </main>
            {isAsking && <ConfirmModal icon="fa-paper-plane" title="Hand In Now?" text={openCount > 0 ? `${countWord(openCount , 'question')} ${openCount===1 ? 'has' : 'have'} no answer yet. You can not change anything after this.` : 'Every question has an answer. You can not change anything after this.'} label="Hand in" variant="btn btn-main" action={handleSubmit} onClose={()=>setAsking(false)}></ConfirmModal>}
        </>
    )
}
