import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteExam , fetchDeletedExams , fetchExams , restoreExam} from '../../store/asyncThunk/examThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord} from '../../utils/format.ts'
import {newItems} from '../../utils/revisionItems.ts'
import {DeletedList} from '../../components/card/DeletedList.tsx'
import {ExamRow} from '../../components/card/ExamRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {ExamEditor} from './ExamEditor.tsx'
import type {CourseTabProps , Exam} from '../../interfaces/types.ts'

export function ExamsTab({course , addLook} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const open = useSelector((state:RootState)=>state.revision.open);
    const {items , listId , deleted , loading , error} = useSelector((state:RootState)=>state.exam);
    const changes = open?.courseId===course.id ? open.exams : undefined;
    const waiting = newItems(changes).map((item)=>({...item.content , id:item.id , courseId:course.id}) as unknown as Exam);
    const all = [...items , ...waiting];
    const isLoading = loading || listId!==course.id;
    const isReady = !isLoading && error==='';
    const listClass = useStillList(all.length);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>headAsks.includes(name) || name==='new-exam' || (['edit-exam' , 'delete-exam'].includes(name) && all.some((exam)=>exam.id===id)));
    const picked = all.find((exam)=>exam.id===askItem);

    useEffect(()=>{
        const requests = [dispatch(fetchExams({id:course.id , token})) , dispatch(fetchDeletedExams({id:course.id , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[course.id , token])

    async function handleDelete(){
        try{
            await dispatch(deleteExam({id:askItem , courseId:course.id , token})).unwrap();
            toast.success('exam deleted');
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The exam is not deleted' , err , 'Delete exam');
        }
    }

    async function handleRestore(id:string){
        try{
            await dispatch(restoreExam({id , courseId:course.id , token})).unwrap();
            toast.success('exam restored');
            return '';
        }
        catch(err){
            return failLine('The exam is not restored' , err , 'Restore');
        }
    }

    if(ask==='new-exam' || (ask==='edit-exam' && (picked || !isReady))){
        return <ExamEditor course={course} examId={ask==='new-exam' ? '' : askItem} change={changes?.find((item)=>item.id===askItem)} onClose={closeAsk}></ExamEditor>
    }
    return(
        <section id="exams" className="flex flex-col gap-[40px]">
            <div className="flex flex-col gap-[20px]">
                <ListHead isTab={true} title="Exams" count={isReady && all.length > 0 ? countWord(all.length , 'exam') : undefined} text="Passing the needed ones earns the certificate."><Button label="Add exam" icon="fa-solid fa-plus" variant={addLook} onClick={()=>openAsk('new-exam')}></Button></ListHead>
                {isLoading && error==='' && <Loader kind="list" count={2}></Loader>}
                {!loading && error!=='' && <FailNote message="The exams did not load." onRetry={()=>dispatch(fetchExams({id:course.id , token}))}></FailNote>}
                {isReady && all.length===0 && <EmptyState icon="fa-solid fa-graduation-cap" title="No Exams Yet" text="Press Add exam. Students who pass the needed ones get their certificate."></EmptyState>}
                {isReady && all.length > 0 && <div className={listClass}>{all.map((exam)=><ExamRow key={exam.id} exam={exam} changes={changes} onAsk={openAsk}></ExamRow>)}</div>}
            </div>
            {isReady && deleted.length > 0 && <DeletedList items={deleted} waitingIds={(changes ?? []).filter((item)=>item.action==='restore').map((item)=>item.id)} onRestore={handleRestore}></DeletedList>}
            {ask==='delete-exam' && picked && <ConfirmModal icon="fa-trash" title="Delete This Exam?" text={`Students can no longer take "${picked.title}". Results stay, and you can restore it.`} label="Delete exam" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
