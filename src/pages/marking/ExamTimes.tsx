import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchBatches} from '../../store/asyncThunk/batchThunk.ts'
import {fetchExamBatches , removeExamBatch} from '../../store/asyncThunk/examAccessThunk.ts'
import {formatDateTime} from '../../utils/format.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {Badge} from '../../components/common/Badge.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {BatchTimeModal} from '../../components/modal/BatchTimeModal.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {Batch , ExamTimesProps} from '../../interfaces/types.ts'

export function ExamTimes({examId , courseId} : ExamTimesProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const groups = useSelector((state:RootState)=>state.batch.items);
    const {batches:times , loading , error} = useSelector((state:RootState)=>state.examAccess);
    const [picked , setPicked] = useState<Batch | null>(null);
    const [openModal , setOpenModal] = useState<'edit' | 'delete' | ''>('');

    useEffect(()=>{
        const requests = [dispatch(fetchExamBatches({id:examId , token})) , dispatch(fetchBatches({id:courseId , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[examId , courseId , token])

    function handleOpen(modal:'edit' | 'delete' , batch:Batch){
        setPicked(batch);
        setOpenModal(modal);
    }

    async function handleRemove(){
        try{
            await dispatch(removeExamBatch({examId , batchId:picked?.id ?? '' , token})).unwrap();
            toast.success('times removed');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not remove the times');
        }
    }

    return(
        <section id="exam-times">
            <SectionHead title="Batch Times" text="Each batch can start only between these two times."></SectionHead>
            {loading && <Loader kind="rows" count={2}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchExamBatches({id:examId , token}))}></ErrorState>}
            {!loading && error==='' && groups.length===0 && <EmptyState icon="fa-solid fa-people-group" title="No Batches Yet" text="Make a batch first, then set its exam times here."><LinkButton to={`/courses/${courseId}?tab=batches`} label="Go to batches"></LinkButton></EmptyState>}
            {!loading && error==='' &&
                <div className="flex flex-col gap-[10px]">
                    {groups.map((batch)=>{
                        const time = times.find((item)=>item.batchId===batch.id);
                        const edit = {label:time ? 'Change times' : 'Set times' , icon:'fa-solid fa-clock' , onPick:()=>handleOpen('edit' , batch)};
                        return <ContentRow key={batch.id} icon="fa-solid fa-people-group" title={batch.name} facts={[{icon:'fa-solid fa-clock' , text:time ? `${formatDateTime(time.opensAt)} to ${formatDateTime(time.closesAt)}` : 'This batch cannot take the exam yet'}]} statuses={[]} actions={time ? [edit , {label:'Remove times' , icon:'fa-solid fa-trash' , onPick:()=>handleOpen('delete' , batch)}] : [edit]}>{!time && <Badge label="No times" icon="fa-solid fa-clock" variant="badge-mustard"></Badge>}</ContentRow>
                    })}
                </div>
            }
            {openModal==='edit' && picked && <BatchTimeModal examId={examId} batch={picked} time={times.find((item)=>item.batchId===picked.id) ?? null} onClose={()=>setOpenModal('')}></BatchTimeModal>}
            {openModal==='delete' && <ConfirmModal icon="fa-trash" title="Remove These Times?" text="Students of this batch can no longer start the exam." label="Remove times" variant="btn-danger" action={handleRemove} onClose={()=>setOpenModal('')}></ConfirmModal>}
        </section>
    )
}
