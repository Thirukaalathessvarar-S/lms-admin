import {useEffect , useRef , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchExamAttempt , fetchMyExamAttempts , submitExam} from '../../store/asyncThunk/examThunk.ts'
import useCountdown from '../../hooks/UseCountdown.ts'
import useExamAnswers from '../../hooks/UseExamAnswers.ts'
import {handInTime} from '../../utils/examState.ts'
import {ExamQuestion} from './ExamQuestion.tsx'
import {ExamSteps} from './ExamSteps.tsx'
import {ExamSummary} from './ExamSummary.tsx'
import {ExamTimeUp} from './ExamTimeUp.tsx'
import type {ExamRunProps} from '../../interfaces/types.ts'

const RETRY_WAIT = 5000;
const SAVE_WAIT = 2500;      // the server closes the try soon after , a hanging save must not hold the hand in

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
    const [isTimeOver , setTimeOver] = useState<boolean>(false);
    const [hasEndFailed , setEndFailed] = useState<boolean>(false);
    const sentRef = useRef<boolean>(false);
    const questions = attempt.questions ?? [];
    const question = questions[current];
    useCountdown(handInTime(attempt) , ()=>setTimeOver(true));

    // a lost connection comes back : what failed goes out again
    useEffect(()=>{
        window.addEventListener('online' , saveAll);
        return ()=>{
            window.removeEventListener('online' , saveAll);
        };
    },[])

    // after the time it keeps trying until the server has the exam
    useEffect(()=>{
        if(!isTimeOver){
            return;
        }
        handleEnd();
        const timer = setInterval(handleEnd , RETRY_WAIT);
        window.addEventListener('online' , handleEnd);
        return ()=>{
            clearInterval(timer);
            window.removeEventListener('online' , handleEnd);
        };
    },[isTimeOver])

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

    // nothing is handed in while an answer is not on the server
    async function handleSubmit(){
        if(sentRef.current){
            return;
        }
        sentRef.current = true;
        setSending(true);
        setSendError('');
        const isSaved = await saveAll();
        if(!isSaved){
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
            sentRef.current = false;
            setSending(false);
            setSendError(`The exam is not handed in: ${typeof err==='string' ? err : 'check your connection'}.`);
        }
    }

    async function handleEnd(){
        if(sentRef.current){
            return;
        }
        sentRef.current = true;
        setSending(true);
        await Promise.race([saveAll() , new Promise((resolve)=>setTimeout(resolve , SAVE_WAIT))]);
        try{
            await dispatch(submitExam({id:attempt.id , token})).unwrap();
            window.scrollTo(0 , 0);
        }
        catch{
            // the server may have closed the try already , reading it shows the handed in page
            const result = await dispatch(fetchExamAttempt({id:attempt.id , token}));
            if(fetchExamAttempt.fulfilled.match(result) && result.payload.status!=='in_progress'){
                dispatch(fetchMyExamAttempts({id:attempt.examId , token}));
                return;
            }
            sentRef.current = false;
            setSending(false);
            setEndFailed(true);
        }
    }

    if(isTimeOver){
        const lostNumbers = questions.map((item , index)=>failedIds.includes(item.id) || (hasEndFailed && savingIds.includes(item.id)) ? index + 1 : 0).filter((number)=>number > 0);
        return <ExamTimeUp lostNumbers={lostNumbers} hasFailed={hasEndFailed} onRetry={()=>{setEndFailed(false);handleEnd()}}></ExamTimeUp>
    }
    if(isChecking){
        return <ExamSummary questions={questions} answers={answers} failedIds={failedIds} isSending={isSending} sendError={sendError} onPick={handleMove} onSubmit={handleSubmit}></ExamSummary>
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
