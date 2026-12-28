import {useEffect} from 'react'
import {useParams , useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchAssignment , fetchSubmission , fetchSubmissions} from '../store/asyncThunk/assignmentThunk.ts'
import {fetchStudentNames} from '../store/asyncThunk/enrollmentThunk.ts'
import usePager from '../hooks/UsePager.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {formatDateTime , studentName} from '../utils/format.ts'
import {PersonRow} from '../components/card/PersonRow.tsx'
import {Button} from '../components/common/Button.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Pagination} from '../components/common/Pagination.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {SubmissionPanel} from './marking/SubmissionPanel.tsx'

const PAGE_SIZE = 20;

export function Submissions(){
    const {assignmentId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {detail , submissions , submissionTotal , loading , error} = useSelector((state:RootState)=>state.assignment);
    const {page , skip , setPage} = usePager(PAGE_SIZE , submissionTotal , loading);
    const assignment = detail?.id===assignmentId ? detail : null;
    const openId = searchParams.get('open') ?? '';
    const opened = submissions.find((item)=>item.id===openId && item.assignmentId===assignmentId);
    // a wide screen starts with the first student , a phone with the list
    const shown = opened ?? submissions[0];
    const courseId = assignment?.courseId ?? '';
    const query = {id:assignmentId , skip , limit:PAGE_SIZE , token};
    usePageTitle('Submissions');

    useEffect(()=>{
        const requests = [dispatch(fetchAssignment({id:assignmentId , token})) , dispatch(fetchSubmissions(query))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[assignmentId , page , token])

    useEffect(()=>{
        if(courseId===''){
            return;
        }
        const request = dispatch(fetchStudentNames({id:courseId , token}));
        return ()=>{
            request.abort();
        };
    },[courseId , token])

    // a link from a notification can point at work on another page of the list
    useEffect(()=>{
        if(loading || openId==='' || opened){
            return;
        }
        const request = dispatch(fetchSubmission({id:openId , token}));
        return ()=>{
            request.abort();
        };
    },[loading , openId , opened , token])

    function handleOpen(id:string){
        const params = new URLSearchParams(searchParams);
        if(id===''){
            params.delete('open');
        }
        else{
            params.set('open' , id);
        }
        setSearchParams(params);
    }

    if(!assignment && error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchAssignment({id:assignmentId , token}))}></ErrorState>
    }
    if(!assignment){
        return <Loader kind="panel"></Loader>
    }
    const next = submissions.find((item)=>item.status==='submitted' && item.id!==shown?.id);
    return(
        <div className="flex flex-col gap-[28px]">
            <PageHead title={assignment.title} text={`Due ${formatDateTime(assignment.dueAt)} · ${assignment.maxMarks} marks, ${assignment.passMarks} to pass`} links={[{to:'/courses' , label:'Courses'} , {to:`/courses/${courseId}?tab=assignments` , label:'Assignments'}]}></PageHead>
            {loading && <Loader kind="rows" count={4}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchSubmissions(query))}></ErrorState>}
            {!loading && error==='' && submissions.length===0 && <EmptyState icon="fa-solid fa-inbox" title="Nobody Has Handed In Work Yet" text="It shows up here as soon as a student sends it."></EmptyState>}
            {!loading && submissions.length > 0 &&
                <div className="flex justify-between items-start">
                    <div className={`w-[38%] max-lg:w-[100%] flex flex-col gap-[10px] ${opened ? 'max-lg:hidden' : ''}`}>
                        {submissions.map((item)=><PersonRow key={item.id} name={studentName(names , item.studentId)} text={`${formatDateTime(item.submittedAt)}${item.isLate ? ', late' : ''}${item.marks===null ? '' : ` · ${item.marks} of ${assignment.maxMarks}`}`} status={item.status} isOpen={item.id===shown.id} onOpen={()=>handleOpen(item.id)}></PersonRow>)}
                        <Pagination currentPage={page} pageSize={PAGE_SIZE} total={submissionTotal} onPage={setPage}></Pagination>
                    </div>
                    <div className={`w-[58%] max-lg:w-[100%] flex flex-col gap-[14px] ${opened ? '' : 'max-lg:hidden'}`}>
                        {opened && <div className="lg:hidden"><Button label="All submissions" icon="fa-solid fa-arrow-left" variant="btn-text" onClick={()=>handleOpen('')}></Button></div>}
                        <SubmissionPanel key={shown.id} submission={shown} assignment={assignment} name={studentName(names , shown.studentId)} onNext={next ? ()=>handleOpen(next.id) : undefined}></SubmissionPanel>
                    </div>
                </div>
            }
        </div>
    )
}
