import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteBatch , fetchBatches , fetchBatchStudents , splitBatches} from '../../store/asyncThunk/batchThunk.ts'
import {Button} from '../../components/common/Button.tsx'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {BatchModal} from '../../components/modal/BatchModal.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {BatchStudents} from './BatchStudents.tsx'
import type {Batch , CourseTabProps} from '../../interfaces/types.ts'

export function BatchesTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , openId , loading , error , saving} = useSelector((state:RootState)=>state.batch);
    const [picked , setPicked] = useState<Batch | null>(null);
    const [openModal , setOpenModal] = useState<'edit' | 'delete' | 'split' | ''>('');

    useEffect(()=>{
        const request = dispatch(fetchBatches({id:course.id , token}));
        return ()=>{
            request.abort();
        };
    },[course.id , token])

    function handleOpen(modal:'edit' | 'delete' , batch:Batch | null){
        setPicked(batch);
        setOpenModal(modal);
    }

    async function handleDelete(){
        try{
            await dispatch(deleteBatch({id:picked?.id ?? '' , token})).unwrap();
            toast.success('batch deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the batch');
        }
    }

    async function handleSplit(){
        try{
            await dispatch(splitBatches({id:course.id , openId , token})).unwrap();
            toast.success('every student is in a batch now');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not divide the students');
        }
    }

    return(
        <section id="batches">
            <SectionHead title="Batches" text="Groups of students, for exams that open at a set time.">
                <div className="flex flex-wrap gap-[10px]">
                    {items.length > 0 && <Button label="Divide students" icon="fa-solid fa-shuffle" variant="btn-quiet" isLoading={saving} onClick={()=>setOpenModal('split')}></Button>}
                    <Button label="Add batch" icon="fa-solid fa-plus" onClick={()=>handleOpen('edit' , null)}></Button>
                </div>
            </SectionHead>
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchBatches({id:course.id , token}))}></ErrorState>}
            {!loading && error==='' && items.length===0 && <EmptyState icon="fa-solid fa-people-group" title="No Batches Yet" text="You only need them when groups take an exam at different times."></EmptyState>}
            {!loading && items.length > 0 &&
                <div className="flex max-md:flex-col justify-between items-start gap-y-[20px]">
                    <div className="w-[36%] max-md:w-[100%] flex flex-col gap-[10px]">
                        {items.map((batch)=>(
                            <div key={batch.id} className="flex items-center gap-[6px]">
                                <Button label={batch.name} icon="fa-solid fa-people-group" variant={openId===batch.id ? 'pick-row pick-row-active' : 'pick-row'} onClick={()=>dispatch(fetchBatchStudents({id:batch.id , token}))}></Button>
                                <RowMenu title={`Actions for ${batch.name}`} actions={[{label:'Rename' , icon:'fa-solid fa-pen' , onPick:()=>handleOpen('edit' , batch)} , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>handleOpen('delete' , batch)}]}></RowMenu>
                            </div>
                        ))}
                    </div>
                    <div className="w-[60%] max-md:w-[100%]">{openId==='' ? <p>Pick a batch to see its students.</p> : <BatchStudents course={course}></BatchStudents>}</div>
                </div>
            }
            {openModal==='edit' && <BatchModal courseId={course.id} batch={picked} onClose={()=>setOpenModal('')}></BatchModal>}
            {openModal==='delete' && <ConfirmModal icon="fa-trash" title="Delete This Batch?" text="Its students stay in the course, but without a batch." label="Delete batch" variant="btn-danger" action={handleDelete} onClose={()=>setOpenModal('')}></ConfirmModal>}
            {openModal==='split' && <ConfirmModal icon="fa-shuffle" title="Divide the Students?" text="Students without a batch are spread over the batches, smallest first. Students who have one stay where they are." label="Divide" action={handleSplit} onClose={()=>setOpenModal('')}></ConfirmModal>}
        </section>
    )
}
