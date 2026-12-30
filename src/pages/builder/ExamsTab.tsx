import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteExam , fetchDeletedExams , fetchExams , restoreExam} from '../../store/asyncThunk/examThunk.ts'
import {countWord , formatLength} from '../../utils/format.ts'
import {changeStatus , newItems} from '../../utils/revisionItems.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {DeletedList} from '../../components/card/DeletedList.tsx'
import {Button} from '../../components/common/Button.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {ExamEditor} from './ExamEditor.tsx'
import type {CourseTabProps , Exam} from '../../interfaces/types.ts'

export function ExamsTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const changes = useSelector((state:RootState)=>state.revision.open?.exams);
    const {items , deleted , loading , error , savingId} = useSelector((state:RootState)=>state.exam);
    const [editId , setEditId] = useState<string | null>(null);      // '' = a new exam
    const [deleteId , setDeleteId] = useState<string>('');
    const waiting = newItems(changes).map((item)=>({...item.content , id:item.id}) as unknown as Exam);

    useEffect(()=>{
        const requests = [dispatch(fetchExams({id:course.id , token})) , dispatch(fetchDeletedExams({id:course.id , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[course.id , token])

    async function handleDelete(){
        try{
            await dispatch(deleteExam({id:deleteId , courseId:course.id , token})).unwrap();
            toast.success('exam deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the exam');
        }
    }

    async function handleRestore(id:string){
        try{
            await dispatch(restoreExam({id , courseId:course.id , token})).unwrap();
            toast.success('exam restored');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not restore the exam');
        }
    }

    function rowText(exam:Exam){
        return `${countWord(exam.questionCount , 'question')} · ${formatLength(exam.timeLimitSeconds)} · pass at ${exam.passPercent}% · ${exam.mode==='batch' ? 'by batch' : 'opens after the course'}`;
    }

    if(editId!==null){
        return <ExamEditor courseId={course.id} examId={editId} change={changes?.find((item)=>item.id===editId)} onClose={()=>setEditId(null)}></ExamEditor>
    }
    return(
        <section id="exams" className="flex flex-col gap-[28px]">
            <div>
                <SectionHead title="Exams" text="Passing the needed ones earns the certificate."><Button label="Add exam" icon="fa-solid fa-plus" variant="btn-add" onClick={()=>setEditId('')}></Button></SectionHead>
                {loading && <Loader kind="rows" count={2}></Loader>}
                {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchExams({id:course.id , token}))}></ErrorState>}
                {!loading && error==='' && items.length + waiting.length===0 && <EmptyState icon="fa-solid fa-graduation-cap" title="No Exams Yet" text="Write more questions than each student gets, so no two exams are the same."></EmptyState>}
                <div className="flex flex-col gap-[10px]">
                    {!loading && items.map((exam)=>{
                        const change = changeStatus(changes , exam.id);
                        const path = `/exams/${exam.id}/manage?courseId=${course.id}`;
                        const manage = {label:'Manage' , icon:'fa-solid fa-clipboard-check' , onPick:()=>{navigate(path)}};
                        return <ContentRow key={exam.id} icon="fa-solid fa-graduation-cap" title={exam.title} to={path} text={rowText(exam)} statuses={[exam.isPublished ? '' : 'hidden' , change].filter((status)=>status!=='')} actions={change==='will_delete' ? [manage] : [manage , {label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>setEditId(exam.id)} , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>setDeleteId(exam.id)}]}></ContentRow>
                    })}
                    {!loading && waiting.map((exam)=><ContentRow key={exam.id} icon="fa-solid fa-graduation-cap" title={exam.title} text={rowText(exam)} statuses={['new_waiting']} actions={[{label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>setEditId(exam.id)} , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>setDeleteId(exam.id)}]}></ContentRow>)}
                </div>
            </div>
            {deleted.length > 0 && <DeletedList items={deleted} waitingIds={(changes ?? []).filter((item)=>item.action==='restore').map((item)=>item.id)} savingId={savingId} onRestore={handleRestore}></DeletedList>}
            {deleteId!=='' && <ConfirmModal icon="fa-trash" title="Delete This Exam?" text="Students can no longer take it. Results stay, and you can restore it." label="Delete exam" variant="btn-danger" action={handleDelete} onClose={()=>setDeleteId('')}></ConfirmModal>}
        </section>
    )
}
