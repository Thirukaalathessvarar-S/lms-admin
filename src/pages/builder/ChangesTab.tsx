import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchAssignments , fetchDeletedAssignments} from '../../store/asyncThunk/assignmentThunk.ts'
import {fetchCourse} from '../../store/asyncThunk/courseThunk.ts'
import {fetchDeletedExams , fetchExams} from '../../store/asyncThunk/examThunk.ts'
import {fetchLessons} from '../../store/asyncThunk/lessonThunk.ts'
import {discardRevision , fetchCourseRevision , setRevisionStatus} from '../../store/asyncThunk/reviewThunk.ts'
import {hasRole} from '../../utils/roles.ts'
import {ChangeCard} from '../../components/card/ChangeCard.tsx'
import {Button} from '../../components/common/Button.tsx'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {NoteModal} from '../../components/modal/NoteModal.tsx'
import type {ChangesTabProps , RevisionItem} from '../../interfaces/types.ts'

export function ChangesTab({course , revision} : ChangesTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const savingId = useSelector((state:RootState)=>state.revision.savingId);
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const assignment = useSelector((state:RootState)=>state.assignment);
    const exam = useSelector((state:RootState)=>state.exam);
    const [openModal , setOpenModal] = useState<'discard' | 'reject' | 'request-changes' | ''>('');
    const token = accessToken ?? '';
    const isAdmin = hasRole(user?.role , 'admin');
    const isPending = revision.status==='pending';
    const isBusy = savingId===revision.id;
    const courseContent = Object.fromEntries(Object.entries(revision.course).filter((entry)=>entry[1]!==null));
    const groups = [
        {icon:'fa-solid fa-circle-play' , word:'Lesson' , items:revision.lessons , live:lessons},
        {icon:'fa-solid fa-circle-question' , word:'Quiz' , items:revision.quizzes , live:[]},
        {icon:'fa-solid fa-file-pen' , word:'Assignment' , items:revision.assignments , live:[...assignment.items , ...assignment.deleted]},
        {icon:'fa-solid fa-graduation-cap' , word:'Exam' , items:revision.exams , live:[...exam.items , ...exam.deleted]}
    ];

    useEffect(()=>{
        const query = {id:course.id , token};
        const requests = [dispatch(fetchAssignments(query)) , dispatch(fetchDeletedAssignments(query)) , dispatch(fetchExams(query)) , dispatch(fetchDeletedExams(query))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[course.id , token])

    function itemStatus(item:RevisionItem){
        if(item.action==='delete'){
            return 'will_delete';
        }
        if(item.action==='restore'){
            return 'will_restore';
        }
        return item.isNew ? 'new_waiting' : 'change_waiting';
    }

    async function handleDecide(action:'submit' | 'approve' | 'reject' | 'request-changes' , reviewNote?:string){
        try{
            await dispatch(setRevisionStatus({id:revision.id , action , reviewNote , token})).unwrap();
            toast.success(action==='submit' ? 'changes sent, an admin looks at them next' : action==='approve' ? 'the changes are live' : 'note sent to the teacher');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not save the decision');
        }
        dispatch(fetchCourse({id:course.id , token}));
        dispatch(fetchLessons({id:course.id , token}));
        dispatch(fetchCourseRevision({id:course.id , token , isMissingFine:true}));
    }

    async function handleDiscard(){
        try{
            await dispatch(discardRevision({id:revision.id , token})).unwrap();
            toast.success('changes thrown away');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not throw the changes away');
        }
    }

    return(
        <section id="changes" className="flex flex-col gap-[24px]">
            <SectionHead title="Changes" text="Students still see the old version until an admin approves this.">
                <div className="flex flex-wrap items-center gap-[10px]">
                    <StatusBadge status={revision.status}></StatusBadge>
                    {isPending && isAdmin && <Button label="Approve changes" icon="fa-solid fa-check" isLoading={isBusy} onClick={()=>handleDecide('approve')}></Button>}
                    {isPending && isAdmin && <RowMenu title="More decisions" actions={[{label:'Ask for changes' , icon:'fa-solid fa-comment-dots' , onPick:()=>setOpenModal('request-changes')} , {label:'Reject' , icon:'fa-solid fa-circle-xmark' , onPick:()=>setOpenModal('reject')}]}></RowMenu>}
                    {!isPending && <Button label="Throw away" icon="fa-solid fa-trash" variant="btn-quiet" isDisabled={isBusy} onClick={()=>setOpenModal('discard')}></Button>}
                    {!isPending && <Button label="Send for approval" icon="fa-solid fa-paper-plane" isLoading={isBusy} onClick={()=>handleDecide('submit')}></Button>}
                </div>
            </SectionHead>
            {revision.reviewNote && !isPending && <div className="fact-panel"><p className="label">Note from the admin</p><p className="wrap-anywhere whitespace-pre-line">{revision.reviewNote}</p></div>}
            {Object.keys(courseContent).length > 0 && <ChangeCard icon="fa-solid fa-book-open" title="Course details" status="change_waiting" live={{...course}} content={courseContent}></ChangeCard>}
            {groups.map((group)=>group.items.map((item)=>{
                const live = group.live.find((row)=>row.id===item.id);
                return <ChangeCard key={item.id} icon={group.icon} title={`${group.word}: ${item.content.title ?? live?.title ?? 'saved item'}`} status={itemStatus(item)} live={item.isNew ? null : {...live}} content={item.content}></ChangeCard>
            }))}
            {openModal==='discard' && <ConfirmModal icon="fa-trash" title="Throw These Changes Away?" text="The live course stays as it is. The changes cannot be brought back." label="Throw away" variant="btn-danger" action={handleDiscard} onClose={()=>setOpenModal('')}></ConfirmModal>}
            {openModal==='reject' && <NoteModal title="Reject These Changes?" text="The teacher reads this note, so say why." label="Reject" action={(note)=>handleDecide('reject' , note)} onClose={()=>setOpenModal('')}></NoteModal>}
            {openModal==='request-changes' && <NoteModal title="Ask for Changes" text="The teacher reads this note, so say what has to change." label="Send note" action={(note)=>handleDecide('request-changes' , note)} onClose={()=>setOpenModal('')}></NoteModal>}
        </section>
    )
}
