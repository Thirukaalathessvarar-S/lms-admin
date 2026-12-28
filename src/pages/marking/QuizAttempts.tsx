import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchQuizAttempt , fetchQuizAttempts} from '../../store/asyncThunk/quizThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {formatDateTime , studentName} from '../../utils/format.ts'
import {PersonRow} from '../../components/card/PersonRow.tsx'
import {ResultCard} from '../../components/card/ResultCard.tsx'
import {Button} from '../../components/common/Button.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import type {QuizAttempt , QuizAttemptsProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

export function QuizAttempts({quizId} : QuizAttemptsProps){
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {attempts , attemptTotal , attempt , loading , error} = useSelector((state:RootState)=>state.quiz);
    const {page , skip , setPage} = usePager(PAGE_SIZE , attemptTotal , loading);
    const openId = searchParams.get('attempt') ?? '';
    // a wide screen starts with the first student , a phone with the list
    const shownId = openId!=='' ? openId : loading ? '' : attempts[0]?.id ?? '';
    const opened = attempt?.id===shownId ? attempt : null;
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

    function handleOpen(id:string){
        const params = new URLSearchParams(searchParams);
        if(id===''){
            params.delete('attempt');
        }
        else{
            params.set('attempt' , id);
        }
        setSearchParams(params);
    }

    function rowStatus(item:QuizAttempt){
        return item.status==='in_progress' ? 'in_progress' : item.isPassed ? 'passed' : 'failed';
    }

    if(loading){
        return <Loader kind="rows" count={4}></Loader>
    }
    if(error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchQuizAttempts(query))}></ErrorState>
    }
    if(attempts.length===0){
        return <EmptyState icon="fa-solid fa-circle-question" title="No Attempts Yet" text="They show up here as soon as a student starts the quiz."></EmptyState>
    }
    return(
        <section id="quiz-attempts" className="flex justify-between items-start">
            <div className={`w-[38%] max-lg:w-[100%] flex flex-col gap-[10px] ${openId==='' ? '' : 'max-lg:hidden'}`}>
                {attempts.map((item)=><PersonRow key={item.id} name={studentName(names , item.studentId)} text={`${formatDateTime(item.submittedAt ?? item.startedAt)}${item.scorePercent===null ? '' : ` · ${item.scorePercent}%`}`} status={rowStatus(item)} isOpen={item.id===shownId} onOpen={()=>handleOpen(item.id)}></PersonRow>)}
                <Pagination currentPage={page} pageSize={PAGE_SIZE} total={attemptTotal} onPage={setPage}></Pagination>
            </div>
            <div className={`w-[58%] max-lg:w-[100%] flex flex-col gap-[16px] ${openId==='' ? 'max-lg:hidden' : ''}`}>
                {openId!=='' && <div className="lg:hidden"><Button label="All attempts" icon="fa-solid fa-arrow-left" variant="btn-text" onClick={()=>handleOpen('')}></Button></div>}
                {!opened && <Loader kind="rows" count={2}></Loader>}
                {opened && <h3>{studentName(names , opened.studentId)}{opened.scorePercent===null ? '' : `: ${opened.scorePercent}%`}</h3>}
                {opened && !opened.results && <p>This student is still answering.</p>}
                {opened?.results?.map((result , index)=><ResultCard key={result.answerId} result={result} number={index + 1}></ResultCard>)}
            </div>
        </section>
    )
}
