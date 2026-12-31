import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchQuizAttempt , fetchQuizAttempts} from '../../store/asyncThunk/quizThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {countWord , formatDateTime , studentName} from '../../utils/format.ts'
import {ResultCard} from '../../components/card/ResultCard.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {WorkDesk} from './WorkDesk.tsx'
import type {QuizAttempt , QuizAttemptsProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

function rowStatus(item:QuizAttempt){
    return item.status==='in_progress' ? 'in_progress' : item.isPassed ? 'passed' : 'failed';
}

export function QuizAttempts({quizId} : QuizAttemptsProps){
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {attempts , attemptTotal , attempt , attemptError , loading , error} = useSelector((state:RootState)=>state.quiz);
    const {page , skip , setPage} = usePager(PAGE_SIZE , attemptTotal , loading , 'quiz-attempts');
    const isReady = !loading && error==='';
    const openId = searchParams.get('attempt') ?? '';
    // a wide screen starts with the first student , a phone with the list
    const shownId = openId!=='' ? openId : loading ? '' : attempts[0]?.id ?? '';
    const opened = attempt?.id===shownId ? attempt : null;
    const next = attempts[attempts.findIndex((item)=>item.id===shownId) + 1];
    const query = {id:quizId , skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchQuizAttempts(query));
        return ()=>{
            request.abort();
        };
    },[quizId , page , token])

    useEffect(()=>{
        if(shownId===''){
            return;
        }
        const request = dispatch(fetchQuizAttempt({id:shownId , token}));
        return ()=>{
            request.abort();
        };
    },[shownId , token])

    return(
        <section id="quiz-attempts" className="flex flex-col gap-[20px]">
            <div className={openId==='' ? '' : 'max-lg:hidden'}><ListHead title="Attempts" count={isReady && attemptTotal > 0 ? countWord(attemptTotal , 'attempt') : undefined} text="A quiz marks itself, students see the score at once."></ListHead></div>
            {loading && <Loader kind="list" count={4}></Loader>}
            {!loading && error!=='' && <FailNote message="The attempts did not load." onRetry={()=>dispatch(fetchQuizAttempts(query))}></FailNote>}
            {isReady && attempts.length===0 && <EmptyState icon="fa-solid fa-circle-question" title="No Attempts Yet" text="They show here as soon as a student starts the quiz."></EmptyState>}
            {isReady && attempts.length > 0 &&
                <WorkDesk id="attempt-desk" param="attempt" statuses={['in_progress' , 'passed' , 'failed']} shownId={shownId} backLabel="All attempts" page={page} total={attemptTotal} onPage={setPage} next={next && opened ? {id:next.id , label:`Next attempt: ${shortTitle(studentName(names , next.studentId))}`} : undefined}
                    rows={attempts.map((item)=>({id:item.id , name:studentName(names , item.studentId) , status:rowStatus(item) , facts:[{icon:'fa-solid fa-calendar' , text:formatDateTime(item.submittedAt ?? item.startedAt)} , ...(item.scorePercent===null ? [] : [{icon:'fa-solid fa-award' , text:`${item.scorePercent}%`}])]}))}>
                    {!opened && attemptError==='' && <Loader kind="form" count={4}></Loader>}
                    {!opened && attemptError!=='' && <FailNote message="The answers did not load." onRetry={()=>dispatch(fetchQuizAttempt({id:shownId , token}))}></FailNote>}
                    {opened &&
                        <div className="fact-panel">
                            <div className="flex flex-wrap justify-between items-center gap-[12px]"><h3 className="wrap-anywhere">{studentName(names , opened.studentId)}{opened.scorePercent===null ? '' : `: ${opened.scorePercent}%`}</h3><StatusBadge status={rowStatus(opened)}></StatusBadge></div>
                            {!opened.results && <p>This student is still answering.</p>}
                        </div>
                    }
                    {opened?.results?.map((result , index)=><ResultCard key={result.answerId} result={result} number={index + 1}></ResultCard>)}
                </WorkDesk>
            }
        </section>
    )
}
