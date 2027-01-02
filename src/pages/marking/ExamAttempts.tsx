import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchExamAttempt , fetchExamAttempts , publishAttempt , publishResults} from '../../store/asyncThunk/examThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import usePager from '../../hooks/UsePager.ts'
import useWorkTools from '../../hooks/UseWorkTools.ts'
import {answerAsks} from '../../constants/courseAsks.ts'
import {failLine} from '../../utils/failLine.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {countWord , formatDateTime , studentName} from '../../utils/format.ts'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {AnswerAsk} from './AnswerAsk.tsx'
import {AttemptPanel} from './AttemptPanel.tsx'
import {WorkDesk} from './WorkDesk.tsx'
import type {ExamProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;
const statuses = ['in_progress' , 'submitted' , 'graded' , 'published'];

export function ExamAttempts({examId} : ExamProps){
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {attempts , attemptTotal , mark , attempt , attemptError , loading , error} = useSelector((state:RootState)=>state.exam);
    const tools = useWorkTools(statuses);
    const {page , skip , setPage} = usePager(PAGE_SIZE , attemptTotal , loading , 'exam-attempts');
    const openId = searchParams.get('attempt') ?? '';
    const isReady = !loading && error==='';
    const counts = mark.id===examId ? mark.counts : {};
    const isEmpty = isReady && tools.find==='' && counts.all===0;
    const items = mark.id===examId ? attempts : [];      // never the students of another exam
    const waiting = items.filter((item)=>item.status==='submitted' || item.status==='graded');
    // a wide screen starts with the first student who waits , a phone with the list
    const shownId = openId!=='' ? openId : waiting[0]?.id ?? items[0]?.id ?? '';
    const opened = attempt?.id===shownId ? attempt : null;
    const next = waiting.find((item)=>item.id!==shownId);
    const query = {id:examId , skip , limit:PAGE_SIZE , search:tools.find || undefined , status:tools.view || undefined , token};
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady && (opened!==null || items.length===0) , (name , id)=>name==='send-results' || (name==='send-result' && id===opened?.id) || (answerAsks.includes(name) && Boolean(opened?.answers?.some((answer)=>answer.id===id))));

    useEffect(()=>{
        const request = dispatch(fetchExamAttempts(query));
        return ()=>{
            request.abort();
        };
    },[examId , page , tools.find , tools.view , mark.edits , token])

    useEffect(()=>{
        if(shownId===''){
            return;
        }
        const request = dispatch(fetchExamAttempt({id:shownId , token}));
        return ()=>{
            request.abort();
        };
    },[shownId , token])

    async function handleSend(){
        try{
            await dispatch(publishAttempt({id:askItem , token})).unwrap();
            toast.success(`${studentName(names , opened?.studentId ?? '')} can see the result now`);
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The result is not sent' , err , 'Send result');
        }
    }

    async function handleSendAll(){
        try{
            const {publishedCount , waitingCount} = await dispatch(publishResults({id:examId , token})).unwrap();
            toast.success(`${countWord(publishedCount , 'result')} sent${waitingCount > 0 ? `, ${waitingCount} still open` : ''}`);
            closeAsk();
        }
        catch(err){
            return failLine('The results are not sent' , err , 'Send results');
        }
        dispatch(fetchExamAttempts(query));
        if(shownId!==''){
            dispatch(fetchExamAttempt({id:shownId , token}));
        }
        return '';
    }

    return(
        <section id="exam-attempts" className="flex flex-col gap-[20px]">
            <div className={openId==='' ? '' : 'max-lg:hidden'}><ListHead isTab={true} title="Attempts" count={isReady && attemptTotal > 0 ? countWord(attemptTotal , 'attempt') : undefined}>{isReady && waiting.length > 0 && <Button label="Send all ready results" icon="fa-solid fa-paper-plane" variant="btn-line" onClick={()=>openAsk('send-results')}></Button>}</ListHead></div>
            {loading && counts.all===undefined && <Loader kind="list" count={4}></Loader>}
            {!loading && error!=='' && counts.all===undefined && <FailNote message="The attempts did not load." onRetry={()=>dispatch(fetchExamAttempts(query))}></FailNote>}
            {isEmpty && <EmptyState icon="fa-solid fa-graduation-cap" title="No Attempts Yet" text="They show here as soon as a student starts the exam."></EmptyState>}
            {counts.all!==undefined && !isEmpty &&
                <WorkDesk id="attempt-desk" param="attempt" tools={tools} counts={counts} statuses={statuses} loading={loading} error={error} onRetry={()=>dispatch(fetchExamAttempts(query))} shownId={shownId} backLabel="All attempts" page={page} total={attemptTotal} onPage={setPage} next={next && opened ? {id:next.id , label:`Next to finish: ${shortTitle(studentName(names , next.studentId))}` , isMain:opened.status==='published'} : undefined}
                    rows={items.map((item)=>({id:item.id , name:studentName(names , item.studentId) , status:item.status , facts:[{icon:'fa-solid fa-calendar' , text:formatDateTime(item.submittedAt ?? item.startedAt)} , ...(item.scorePercent===null ? [] : [{icon:'fa-solid fa-award' , text:`${item.scorePercent}%`}])]}))}>
                    {shownId!=='' && !opened && attemptError==='' && <Loader kind="form" count={4}></Loader>}
                    {!opened && attemptError!=='' && <FailNote message="The answers did not load." onRetry={()=>dispatch(fetchExamAttempt({id:shownId , token}))}></FailNote>}
                    {opened && <AttemptPanel key={opened.id} attempt={opened} name={studentName(names , opened.studentId)} onAsk={openAsk}></AttemptPanel>}
                </WorkDesk>
            }
            <AnswerAsk key={`${ask}-${askItem}`} kind="exam" ask={ask} answer={opened?.answers?.find((answer)=>answer.id===askItem)} onClose={closeAsk}></AnswerAsk>
            {ask==='send-result' && opened?.id===askItem && <ConfirmModal icon="fa-paper-plane" title="Send This Result?" text={`${studentName(names , opened.studentId)} sees the score and your feedback now. After that the marks can no longer be changed.`} label="Send result" actionIcon="fa-solid fa-paper-plane" run={handleSend} onClose={closeAsk}></ConfirmModal>}
            {ask==='send-results' && <ConfirmModal icon="fa-paper-plane" title="Send All Ready Results?" text="Every student whose exam is fully marked gets the result now. This cannot be undone." label="Send results" actionIcon="fa-solid fa-paper-plane" run={handleSendAll} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
