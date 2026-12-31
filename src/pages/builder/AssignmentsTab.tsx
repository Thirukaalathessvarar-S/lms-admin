import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteAssignment , fetchAssignments , fetchDeletedAssignments , restoreAssignment} from '../../store/asyncThunk/assignmentThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {sortAssignments} from '../../utils/assignmentTime.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord} from '../../utils/format.ts'
import {newItems , waitingContent} from '../../utils/revisionItems.ts'
import {AssignmentRow} from '../../components/card/AssignmentRow.tsx'
import {DeletedList} from '../../components/card/DeletedList.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {AssignmentModal} from '../../components/modal/AssignmentModal.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {Assignment , CourseTabProps} from '../../interfaces/types.ts'

export function AssignmentsTab({course , addLook} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , listId , deleted , loading , error} = useSelector((state:RootState)=>state.assignment);
    const open = useSelector((state:RootState)=>state.revision.open);
    const changes = open?.courseId===course.id ? open.assignments : undefined;
    const waiting = newItems(changes).map((item)=>({...item.content , id:item.id , courseId:course.id}) as unknown as Assignment);
    const isLoading = loading || listId!==course.id;
    const isReady = !isLoading && error==='';
    const all = sortAssignments([...items , ...waiting]);
    const listClass = useStillList(all.length);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>headAsks.includes(name) || name==='new-assignment' || (['edit-assignment' , 'delete-assignment'].includes(name) && all.some((item)=>item.id===id)));
    const found = all.find((item)=>item.id===askItem);
    // the form starts from the live values with the waiting ones on top
    const picked = found ? {...found , ...waitingContent(changes , found.id)} : null;

    useEffect(()=>{
        const requests = [dispatch(fetchAssignments({id:course.id , token})) , dispatch(fetchDeletedAssignments({id:course.id , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[course.id , token])

    async function handleDelete(){
        try{
            await dispatch(deleteAssignment({id:askItem , courseId:course.id , token})).unwrap();
            toast.success('assignment deleted');
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The assignment is not deleted' , err , 'Delete assignment');
        }
    }

    async function handleRestore(id:string){
        try{
            await dispatch(restoreAssignment({id , courseId:course.id , token})).unwrap();
            toast.success('assignment restored');
            return '';
        }
        catch(err){
            return failLine('The assignment is not restored' , err , 'Restore');
        }
    }

    return(
        <section id="assignments" className="flex flex-col gap-[40px]">
            <div className="flex flex-col gap-[20px]">
                <ListHead isTab={true} title="Assignments" count={isReady && all.length > 0 ? countWord(all.length , 'assignment') : undefined} text={all.length > 1 ? 'Work that students hand in and you mark, nearest due date first.' : 'Work that students hand in and you mark.'}><Button label="Add assignment" icon="fa-solid fa-plus" variant={addLook} onClick={()=>openAsk('new-assignment')}></Button></ListHead>
                {isLoading && error==='' && <Loader kind="list" count={3}></Loader>}
                {!loading && error!=='' && <FailNote message="The assignments did not load." onRetry={()=>dispatch(fetchAssignments({id:course.id , token}))}></FailNote>}
                {isReady && all.length===0 && <EmptyState icon="fa-solid fa-file-pen" title="No Assignments Yet" text="Press Add assignment. A good one asks students to try the lesson on their own chart."></EmptyState>}
                {isReady && all.length > 0 && <div className={listClass}>{all.map((assignment)=><AssignmentRow key={assignment.id} assignment={assignment} changes={changes} onAsk={openAsk}></AssignmentRow>)}</div>}
            </div>
            {isReady && deleted.length > 0 && <DeletedList items={deleted} waitingIds={(changes ?? []).filter((item)=>item.action==='restore').map((item)=>item.id)} onRestore={handleRestore}></DeletedList>}
            {(ask==='new-assignment' || (ask==='edit-assignment' && picked)) && <AssignmentModal key={`${ask}-${askItem}`} courseId={course.id} assignment={ask==='new-assignment' ? null : picked} onClose={closeAsk}></AssignmentModal>}
            {ask==='delete-assignment' && picked && <ConfirmModal icon="fa-trash" title="Delete This Assignment?" text={`Students cannot open "${picked.title}" any more. Their work stays, and you can restore it.`} label="Delete assignment" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
