import {useRef , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchExamAttempt , submitExam} from '../../store/asyncThunk/examThunk.ts'
import useCountdown from '../../hooks/UseCountdown.ts'
import useExamAnswers from '../../hooks/UseExamAnswers.ts'
import {handInTime} from '../../utils/examState.ts'
import {ExamQuestion} from './ExamQuestion.tsx'
import {ExamSteps} from './ExamSteps.tsx'
import {ExamSummary} from './ExamSummary.tsx'
import type {ExamRunProps} from '../../interfaces/types.ts'

export function ExamRun({attempt} : ExamRunProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {savingIds , failedIds} = useSelector((state:RootState)=>state.studentExam);
    const title = useSelector((state:RootState)=>state.studentExam.detail?.title) ?? 'Exam';
    const {answers , savedIds , fileErrors , setAnswer , addFiles , saveAll , retry} = useExamAnswers(attempt);
    const [current , setCurrent] = useState<number>(0);
    const [isChecking , setChecking] = useState<boolean>(false);
    const [isSending , setSending] = useState<boolean>(false);
    const [sendError , setSendError] = useState<string>('');
    const sentRef = useRef<boolean>(false);
    const questions = attempt.questions ?? [];
    const question = questions[current];
    useCountdown(handInTime(attempt) , ()=>handleSubmit(true));

    function stateOf(questionId:string){
        if(savingIds.includes(questionId)){
            return 'saving';
        }
        if(failedIds.includes(questionId)){
            return 'failed';
        }
        return savedIds.includes(questionId) ? 'saved' : '';
    }

    function failText(questionId:string){
        if(stateOf(questionId)!=='failed'){
            return '';
        }
        return fileErrors[questionId] ? `Your file was not uploaded: ${fileErrors[questionId]}.` : 'This answer is not saved yet. It is still here on your screen.';
    }

    function handleMove(index:number){
        setChecking(false);
        setCurrent(index);
        window.scrollTo(0 , 0);
    }

    function handleCheck(){
        setChecking(true);
        window.scrollTo(0 , 0);
    }

    // with time left nothing is handed in while an answer is not on the server
    async function handleSubmit(isTimeOver:boolean){
        if(sentRef.current){
            return;
        }
        sentRef.current = true;
        setSending(true);
        setSendError('');
        const isSaved = await saveAll();
        if(!isSaved && !isTimeOver){
            sentRef.current = false;
            setSending(false);
            setSendError('The exam is not handed in: some answers are not saved yet. Check your connection.');
            return;
        }
        try{
            await dispatch(submitExam({id:attempt.id , token})).unwrap();
            window.scrollTo(0 , 0);
        }
        catch(err){
            if(isTimeOver){
                dispatch(fetchExamAttempt({id:attempt.id , token}));
                return;
            }
            sentRef.current = false;
            setSending(false);
            setSendError(`The exam is not handed in: ${typeof err==='string' ? err : 'check your connection'}.`);
        }
    }

    if(isChecking){
        return <ExamSummary questions={questions} answers={answers} failedIds={failedIds} isSending={isSending} sendError={sendError} onPick={handleMove} onSubmit={()=>handleSubmit(false)}></ExamSummary>
    }
    return(
        <div className="exam-run flex flex-row-reverse max-lg:flex-col justify-between items-start gap-y-[14px]">
            <aside className="w-[29%] max-lg:w-[100%] flex flex-col gap-[12px]">
                <h2 className="side-title max-lg:hidden">All Questions</h2>
                <ExamSteps questions={questions} answers={answers} current={current} onPick={handleMove}></ExamSteps>
            </aside>
            <div className="w-[66%] max-lg:w-[100%]">
                <ExamQuestion title={title} question={question} number={current + 1} total={questions.length} answer={answers[question.id] ?? null} saveState={stateOf(question.id)} failText={failText(question.id)} onAnswer={(answer)=>setAnswer(question.id , answer)} onFiles={(files)=>addFiles(question.id , files)} onRetry={()=>retry(question.id)} onMove={handleMove} onCheck={handleCheck}></ExamQuestion>
            </div>
        </div>
    )
}
