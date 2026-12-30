import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteAssignment , fetchAssignments , fetchDeletedAssignments , restoreAssignment} from '../../store/asyncThunk/assignmentThunk.ts'
import {formatDateTime} from '../../utils/format.ts'
import {changeStatus , newItems , waitingContent} from '../../utils/revisionItems.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {DeletedList} from '../../components/card/DeletedList.tsx'
import {Button} from '../../components/common/Button.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {AssignmentModal} from '../../components/modal/AssignmentModal.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {Assignment , CourseTabProps} from '../../interfaces/types.ts'

export function AssignmentsTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , deleted , loading , error , savingId} = useSelector((state:RootState)=>state.assignment);
    const changes = useSelector((state:RootState)=>state.revision.open?.assignments);
    const [picked , setPicked] = useState<Assignment | null>(null);
    const [openModal , setOpenModal] = useState<'edit' | 'delete' | ''>('');
    const waiting = newItems(changes).map((item)=>({...item.content , id:item.id , courseId:course.id}) as unknown as Assignment);

    useEffect(()=>{
        const requests = [dispatch(fetchAssignments({id:course.id , token})) , dispatch(fetchDeletedAssignments({id:course.id , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[course.id , token])

    // the form starts from the live values with the waiting ones on top
    function handleOpen(modal:'edit' | 'delete' , assignment:Assignment | null){
        setPicked(assignment ? {...assignment , ...waitingContent(changes , assignment.id)} : null);
        setOpenModal(modal);
    }

    async function handleDelete(){
        try{
            await dispatch(deleteAssignment({id:picked?.id ?? '' , courseId:course.id , token})).unwrap();
            toast.success('assignment deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the assignment');
        }
    }

    async function handleRestore(id:string){
        try{
            await dispatch(restoreAssignment({id , courseId:course.id , token})).unwrap();
            toast.success('assignment restored');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not restore the assignment');
        }
    }

    function rowText(assignment:Assignment){
        return `Due ${formatDateTime(assignment.dueAt)} · ${assignment.maxMarks} marks${assignment.isRequired ? ' · required' : ''}`;
    }

    return(
        <section id="assignments" className="flex flex-col gap-[28px]">
            <div>
                <SectionHead title="Assignments" text="Work that students hand in and you mark."><Button label="Add assignment" icon="fa-solid fa-plus" variant="btn-add" onClick={()=>handleOpen('edit' , null)}></Button></SectionHead>
                {loading && <Loader kind="rows" count={3}></Loader>}
                {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchAssignments({id:course.id , token}))}></ErrorState>}
                {!loading && error==='' && items.length + waiting.length===0 && <EmptyState icon="fa-solid fa-file-pen" title="No Assignments Yet" text="A good one asks students to try the lesson on their own chart."></EmptyState>}
                <div className="flex flex-col gap-[10px]">
                    {!loading && items.map((assignment)=>{
                        const change = changeStatus(changes , assignment.id);
                        const seeWork = {label:'Submissions' , icon:'fa-solid fa-inbox' , onPick:()=>{navigate(`/assignments/${assignment.id}/submissions`)}};
                        return <ContentRow key={assignment.id} icon="fa-solid fa-file-pen" title={assignment.title} to={`/assignments/${assignment.id}/submissions`} text={rowText(assignment)} statuses={[assignment.isPublished ? '' : 'hidden' , change].filter((status)=>status!=='')} actions={change==='will_delete' ? [seeWork] : [seeWork , {label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>handleOpen('edit' , assignment)} , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>handleOpen('delete' , assignment)}]}></ContentRow>
                    })}
                    {!loading && waiting.map((assignment)=><ContentRow key={assignment.id} icon="fa-solid fa-file-pen" title={assignment.title} text={rowText(assignment)} statuses={['new_waiting']} actions={[{label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>handleOpen('edit' , assignment)} , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>handleOpen('delete' , assignment)}]}></ContentRow>)}
                </div>
            </div>
            {deleted.length > 0 && <DeletedList items={deleted} waitingIds={(changes ?? []).filter((item)=>item.action==='restore').map((item)=>item.id)} savingId={savingId} onRestore={handleRestore}></DeletedList>}
            {openModal==='edit' && <AssignmentModal courseId={course.id} assignment={picked} onClose={()=>setOpenModal('')}></AssignmentModal>}
            {openModal==='delete' && <ConfirmModal icon="fa-trash" title="Delete This Assignment?" text="Students cannot open it any more. Their work stays, and you can restore it." label="Delete assignment" variant="btn-danger" action={handleDelete} onClose={()=>setOpenModal('')}></ConfirmModal>}
        </section>
    )
}
