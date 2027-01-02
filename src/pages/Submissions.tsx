import {useEffect , useRef , useState} from 'react'
import {useParams , useSearchParams} from 'react-router'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchAssignment , fetchSubmission , fetchSubmissions} from '../store/asyncThunk/assignmentThunk.ts'
import {fetchStudentNames} from '../store/asyncThunk/enrollmentThunk.ts'
import useLeaveGuard from '../hooks/UseLeaveGuard.ts'
import usePager from '../hooks/UsePager.ts'
import useWorkTools from '../hooks/UseWorkTools.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {shortTitle} from '../utils/actionLabel.ts'
import {countWord , formatDateTime , glue , studentName} from '../utils/format.ts'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {FailNote} from '../components/common/FailNote.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {ListHead} from '../components/common/ListHead.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ConfirmModal} from '../components/modal/ConfirmModal.tsx'
import {MarkingHead} from './marking/MarkingHead.tsx'
import {PageFail} from './marking/PageFail.tsx'
import {SubmissionPanel} from './marking/SubmissionPanel.tsx'
import {WorkDesk} from './marking/WorkDesk.tsx'
import type {GradeDraft , Submission} from '../interfaces/types.ts'

const PAGE_SIZE = 20;
const statuses = ['submitted' , 'graded' , 'returned'];

export function Submissions(){
    const {assignmentId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {detail , submissions , submissionTotal , mark , missingId , loading , error , savingId} = useSelector((state:RootState)=>state.assignment);
    const tools = useWorkTools(statuses);
    const {page , skip , setPage} = usePager(PAGE_SIZE , submissionTotal , loading , 'submissions');
    const [drafts , setDrafts] = useState<{[id:string]:GradeDraft | undefined}>({});      // marks that are typed and not saved
    const seenRef = useRef<{[id:string]:Submission | undefined}>({});                     // work with typed marks can be on another page of the list
    const [leave , setLeave] = useState<(()=>void) | null>(null);
    const assignment = detail?.id===assignmentId ? detail : null;
    const items = submissions.filter((item)=>item.assignmentId===assignmentId);
    const openId = searchParams.get('open') ?? '';
    const opened = items.find((item)=>item.id===openId);
    // a wide screen starts with the first work to mark , a phone with the list
    const shown = openId==='' ? items.find((item)=>item.status==='submitted') ?? items[0] : opened;
    const next = shown && shown.status!=='submitted' ? items.find((item)=>item.status==='submitted') : undefined;
    const courseId = assignment?.courseId ?? '';
    const query = {id:assignmentId , skip , limit:PAGE_SIZE , search:tools.find || undefined , status:tools.view || undefined , token};
    const isReady = !loading && error==='';
    const counts = mark.id===assignmentId ? mark.counts : {};
    const isEmpty = isReady && tools.find==='' && counts.all===0;
    usePageTitle(`${assignment?.title ?? 'Assignment'} | Submissions`);
    useLeaveGuard({isDialog:false , isPage:true , mustHold:()=>savingId===null && Object.keys(drafts).some((id)=>isUnsaved(seenRef.current[id])) , onHeld:(go)=>setLeave(()=>go)});

    useEffect(()=>{
        const requests = [dispatch(fetchAssignment({id:assignmentId , token})) , dispatch(fetchSubmissions(query))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[assignmentId , page , tools.find , tools.view , mark.edits , token])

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
    },[loading , openId , opened?.id , token])

    useEffect(()=>{
        if(openId==='' || missingId!==openId){
            return;
        }
        const params = new URLSearchParams(searchParams);
        params.delete('open');
        setSearchParams(params , {replace:true});
        toast('that work is not here any more, so the list is shown');
    },[missingId , openId])

    useEffect(()=>{
        submissions.forEach((item)=>{
            seenRef.current[item.id] = item;
        });
    },[submissions])

    function isUnsaved(item:Submission | undefined){
        const draft = item && drafts[item.id];
        return draft!==undefined && item!==undefined && (draft.marks!==String(item.marks ?? '') || draft.feedback!==(item.feedback ?? ''));
    }

    function handleRetry(){
        dispatch(fetchAssignment({id:assignmentId , token}));
        dispatch(fetchSubmissions(query));
    }

    if(!assignment && error!==''){
        return <PageFail title="Assignment" reason={error} onRetry={handleRetry}></PageFail>
    }
    if(!assignment){
        return <div className="staff-page"><Loader kind="record"></Loader></div>
    }
    return(
        <div className="staff-page lesson-page">
            <MarkingHead title={assignment.title} links={[{to:`/courses/${courseId}?tab=assignments` , label:'Assignments'}]} facts={[{icon:'fa-solid fa-calendar' , text:`Due ${formatDateTime(assignment.dueAt)}`} , {icon:'fa-solid fa-award' , text:glue(`${assignment.maxMarks} marks, ${assignment.passMarks} to pass`)}]}></MarkingHead>
            <section id="submissions" className="flex flex-col gap-[20px]">
                <div className={openId==='' ? '' : 'max-lg:hidden'}><ListHead title="Submissions" count={isReady && submissionTotal > 0 ? countWord(submissionTotal , 'student') : undefined} text="Who handed in first stands first."></ListHead></div>
                {loading && counts.all===undefined && <Loader kind="list" count={4}></Loader>}
                {!loading && error!=='' && counts.all===undefined && <FailNote message="The submissions did not load." onRetry={handleRetry}></FailNote>}
                {isEmpty && <EmptyState icon="fa-solid fa-inbox" title="Nobody Has Handed In Work Yet" text="Work shows here as soon as a student sends it, and you get a message."><LinkButton to={`/courses/${courseId}?tab=assignments`} label="See the assignments"></LinkButton></EmptyState>}
                {counts.all!==undefined && !isEmpty &&
                    <WorkDesk id="submission-desk" param="open" tools={tools} counts={counts} statuses={statuses} loading={loading} error={error} onRetry={handleRetry} shownId={shown?.id ?? ''} backLabel="All submissions" page={page} total={submissionTotal} onPage={setPage} next={next && {id:next.id , label:`Mark next: ${shortTitle(studentName(names , next.studentId))}` , isMain:shown?.status==='returned' && !isUnsaved(shown)}}
                        rows={items.map((item)=>({id:item.id , name:studentName(names , item.studentId) , status:item.status , isUnsaved:isUnsaved(item) , facts:[{icon:item.isLate ? 'fa-solid fa-clock' : 'fa-solid fa-calendar' , text:`${formatDateTime(item.submittedAt)}${item.isLate ? ', late' : ''}`} , ...(item.marks===null ? [] : [{icon:'fa-solid fa-award' , text:glue(`${item.marks} of ${assignment.maxMarks}`)}])]}))}>
                        {!shown && openId!=='' && <Loader kind="form" count={3}></Loader>}
                        {shown && <SubmissionPanel key={shown.id} submission={shown} assignment={assignment} name={studentName(names , shown.studentId)} draft={drafts[shown.id]} isUnsaved={isUnsaved(shown)} onDraft={(draft)=>setDrafts((prev)=>({...prev , [shown.id]:draft}))}></SubmissionPanel>}
                    </WorkDesk>
                }
            </section>
            {leave && <ConfirmModal icon="fa-pen" title="Discard Your Marks?" text="Marks or feedback you typed here are not saved yet." label="Discard" actionIcon="fa-solid fa-trash" variant="btn btn-error" action={leave} onClose={()=>setLeave(null)}></ConfirmModal>}
        </div>
    )
}
