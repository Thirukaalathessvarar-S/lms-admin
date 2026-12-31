import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchOverrides , removeOverride} from '../../store/asyncThunk/examAccessThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import usePager from '../../hooks/UsePager.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord , formatDateTime , glue , studentName} from '../../utils/format.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {OverrideModal} from '../../components/modal/OverrideModal.tsx'
import type {ExamOverride , ExamProps , RowFact} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

export function ExamOverrides({examId} : ExamProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {overrides , overrideTotal , loading , error} = useSelector((state:RootState)=>state.examAccess);
    const {page , skip , setPage} = usePager(PAGE_SIZE , overrideTotal , loading , 'exam-overrides');
    const isReady = !loading && error==='';
    const listClass = useStillList(overrides.length);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>name==='give-time' || (['edit-time' , 'take-back'].includes(name) && overrides.some((item)=>item.id===id)));
    const picked = overrides.find((item)=>item.id===askItem);
    const query = {id:examId , skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchOverrides(query));
        return ()=>{
            request.abort();
        };
    },[examId , page , token])

    async function handleRemove(){
        try{
            await dispatch(removeOverride({id:askItem , token})).unwrap();
            toast.success('extra time taken back');
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The extra time is not taken back' , err , 'Take back');
        }
    }

    function factsOf(override:ExamOverride): RowFact[]{
        return [
            {icon:'fa-solid fa-clock' , text:override.extraSeconds > 0 ? glue(countWord(Math.round(override.extraSeconds / 60) , 'more minute')) : ''},
            {icon:'fa-solid fa-rotate-right' , text:override.extraAttempts > 0 ? glue(countWord(override.extraAttempts , 'more attempt')) : ''},
            {icon:'fa-solid fa-calendar' , text:override.extendedUntil ? `Open until ${formatDateTime(override.extendedUntil)}` : ''},
            {icon:'fa-solid fa-comment-dots' , text:override.reason}
        ].filter((fact)=>fact.text!=='');
    }

    return(
        <section id="exam-overrides" className="flex flex-col gap-[20px]">
            <ListHead title="Extra Time" count={isReady && overrideTotal > 0 ? countWord(overrideTotal , 'student') : undefined}><Button label="Give extra time" icon="fa-solid fa-plus" onClick={()=>openAsk('give-time')}></Button></ListHead>
            {loading && <Loader kind="list" count={2}></Loader>}
            {!loading && error!=='' && <FailNote message="The extra time list did not load." onRetry={()=>dispatch(fetchOverrides(query))}></FailNote>}
            {isReady && overrides.length===0 && <EmptyState icon="fa-solid fa-clock" title="Everyone Has the Same Time" text="Press Give extra time when a student was ill or needs longer."></EmptyState>}
            {isReady && overrides.length > 0 &&
                <div className={listClass}>
                    {overrides.map((override)=>{
                        const name = studentName(names , override.studentId);
                        return <ContentRow key={override.id} icon="fa-solid fa-user-clock" title={name} facts={factsOf(override)} statuses={[]} action={<Button label={`Edit time: ${shortTitle(name)}`} variant="btn-line" onClick={()=>openAsk('edit-time' , override.id)}></Button>} actions={[{label:'Take back' , icon:'fa-solid fa-trash' , onPick:()=>openAsk('take-back' , override.id)}]}></ContentRow>
                    })}
                </div>
            }
            {isReady && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={overrideTotal} onPage={setPage}></Pagination>}
            {(ask==='give-time' || (ask==='edit-time' && picked)) && <OverrideModal key={askItem} examId={examId} override={ask==='give-time' ? null : picked ?? null} onClose={closeAsk}></OverrideModal>}
            {ask==='take-back' && picked && <ConfirmModal icon="fa-trash" title="Take This Back?" text={`${studentName(names , picked.studentId)} has the normal time and attempts again.`} label="Take back" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleRemove} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
