import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchOverrides , removeOverride} from '../../store/asyncThunk/examAccessThunk.ts'
import {countWord , formatDateTime , studentName} from '../../utils/format.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {OverrideModal} from '../../components/modal/OverrideModal.tsx'
import type {ExamOverride , ExamProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

export function ExamOverrides({examId} : ExamProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {overrides , overrideTotal , error} = useSelector((state:RootState)=>state.examAccess);
    const [page , setPage] = useState<number>(1);
    const [picked , setPicked] = useState<ExamOverride | null>(null);
    const [openModal , setOpenModal] = useState<'edit' | 'delete' | ''>('');
    const query = {id:examId , skip:(page - 1) * PAGE_SIZE , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchOverrides(query));
        return ()=>{
            request.abort();
        };
    },[examId , page , token])

    function handleOpen(modal:'edit' | 'delete' , override:ExamOverride | null){
        setPicked(override);
        setOpenModal(modal);
    }

    async function handleRemove(){
        try{
            await dispatch(removeOverride({id:picked?.id ?? '' , token})).unwrap();
            toast.success('extra time taken back');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not take the extra time back');
        }
    }

    function rowText(override:ExamOverride){
        return [
            override.extraSeconds > 0 ? `${Math.round(override.extraSeconds / 60)} more minutes` : '',
            override.extraAttempts > 0 ? countWord(override.extraAttempts , 'more attempt') : '',
            override.extendedUntil ? `open until ${formatDateTime(override.extendedUntil)}` : '',
            override.reason
        ].filter((part)=>part!=='').join(' · ');
    }

    return(
        <section id="exam-overrides">
            <SectionHead title="Extra Time and Attempts" text="For one student at a time, with a reason."><Button label="Give extra time" icon="fa-solid fa-plus" onClick={()=>handleOpen('edit' , null)}></Button></SectionHead>
            {error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchOverrides(query))}></ErrorState>}
            {error==='' && overrides.length===0 && <EmptyState icon="fa-solid fa-clock" title="Everyone Has the Same Time" text="Use this when a student was ill or needs longer."></EmptyState>}
            <div className="flex flex-col gap-[10px]">
                {overrides.map((override)=><ContentRow key={override.id} icon="fa-solid fa-user-clock" title={studentName(names , override.studentId)} facts={[{icon:'fa-solid fa-clock' , text:rowText(override)}]} statuses={[]} actions={[{label:'Edit' , icon:'fa-solid fa-pen' , onPick:()=>handleOpen('edit' , override)} , {label:'Take back' , icon:'fa-solid fa-trash' , onPick:()=>handleOpen('delete' , override)}]}></ContentRow>)}
            </div>
            <Pagination currentPage={page} pageSize={PAGE_SIZE} total={overrideTotal} onPage={setPage}></Pagination>
            {openModal==='edit' && <OverrideModal examId={examId} override={picked} onClose={()=>setOpenModal('')}></OverrideModal>}
            {openModal==='delete' && <ConfirmModal icon="fa-trash" title="Take This Back?" text="The student has the normal time and attempts again." label="Take back" variant="btn-danger" action={handleRemove} onClose={()=>setOpenModal('')}></ConfirmModal>}
        </section>
    )
}
