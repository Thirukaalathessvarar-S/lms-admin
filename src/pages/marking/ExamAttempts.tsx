import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchExamAttempt , fetchExamAttempts , publishResults} from '../../store/asyncThunk/examThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {countWord , formatDateTime , studentName} from '../../utils/format.ts'
import {PersonRow} from '../../components/card/PersonRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {AttemptPanel} from './AttemptPanel.tsx'
import type {ExamProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

export function ExamAttempts({examId} : ExamProps){
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {attempts , attemptTotal , attempt , loading , error , saving} = useSelector((state:RootState)=>state.exam);
    const {page , skip , setPage} = usePager(PAGE_SIZE , attemptTotal , loading);
    const [isConfirming , setConfirming] = useState<boolean>(false);
    const openId = searchParams.get('attempt') ?? '';
    // a wide screen starts with the first student , a phone with the list
    const shownId = openId!=='' ? openId : loading ? '' : attempts[0]?.id ?? '';
    const opened = attempt?.id===shownId ? attempt : null;
    const query = {id:examId , skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchExamAttempts(query));
        return ()=>{
            request.abort();
        };
    },[examId , page , token])

    useEffect(()=>{
        if(shownId===''){
            return;
        }
        const request = dispatch(fetchExamAttempt({id:shownId , token}));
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

    async function handlePublish(){
        try{
            const {publishedCount , waitingCount} = await dispatch(publishResults({id:examId , token})).unwrap();
            toast.success(`${countWord(publishedCount , 'result')} sent${waitingCount > 0 ? `, ${waitingCount} still open` : ''}`);
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not send the results');
        }
        dispatch(fetchExamAttempts(query));
        if(shownId!==''){
            dispatch(fetchExamAttempt({id:shownId , token}));
        }
    }

    if(loading && attempts.length===0){
        return <Loader kind="rows" count={4}></Loader>
    }
    if(!loading && error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchExamAttempts(query))}></ErrorState>
    }
    if(!loading && attempts.length===0){
        return <EmptyState icon="fa-solid fa-graduation-cap" title="No Attempts Yet" text="They show up here as soon as a student starts the exam."></EmptyState>
    }
    return(
        <section id="exam-attempts">
            <SectionHead title="Attempts" text="Students see their result only after you send it."><Button label="Send all ready results" icon="fa-solid fa-paper-plane" variant="btn-secondary" isLoading={saving} onClick={()=>setConfirming(true)}></Button></SectionHead>
            <div className="flex justify-between items-start">
                <div className={`w-[38%] max-lg:w-[100%] flex flex-col gap-[10px] ${openId==='' ? '' : 'max-lg:hidden'}`}>
                    {attempts.map((item)=><PersonRow key={item.id} name={studentName(names , item.studentId)} text={`${formatDateTime(item.submittedAt ?? item.startedAt)}${item.scorePercent===null ? '' : ` · ${item.scorePercent}%`}`} status={item.status} isOpen={item.id===shownId} onOpen={()=>handleOpen(item.id)}></PersonRow>)}
                    <Pagination currentPage={page} pageSize={PAGE_SIZE} total={attemptTotal} onPage={setPage}></Pagination>
                </div>
                <div className={`w-[58%] max-lg:w-[100%] flex flex-col gap-[16px] ${openId==='' ? 'max-lg:hidden' : ''}`}>
                    {openId!=='' && <div className="lg:hidden"><Button label="All attempts" icon="fa-solid fa-arrow-left" variant="btn-text" onClick={()=>handleOpen('')}></Button></div>}
                    {!opened && <Loader kind="rows" count={2}></Loader>}
                    {opened && <AttemptPanel attempt={opened} name={studentName(names , opened.studentId)}></AttemptPanel>}
                </div>
            </div>
            {isConfirming && <ConfirmModal icon="fa-paper-plane" title="Send All Ready Results?" text="Every student whose exam is fully marked gets the result now. This cannot be undone." label="Send results" action={handlePublish} onClose={()=>setConfirming(false)}></ConfirmModal>}
        </section>
    )
}
