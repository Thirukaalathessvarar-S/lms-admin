import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchBatches} from '../../store/asyncThunk/batchThunk.ts'
import {fetchExamBatches , removeExamBatch} from '../../store/asyncThunk/examAccessThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord , formatDateTime} from '../../utils/format.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {Badge} from '../../components/common/Badge.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {BatchTimeModal} from '../../components/modal/BatchTimeModal.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {ExamTimesProps} from '../../interfaces/types.ts'

export function ExamTimes({examId , courseId} : ExamTimesProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items:groups , listId , loading:isGroupsLoading , error:groupsError} = useSelector((state:RootState)=>state.batch);
    const {batches:times , loading , error} = useSelector((state:RootState)=>state.examAccess);
    const hasFailed = error!=='' || groupsError!=='';
    const isReady = !loading && !isGroupsLoading && !hasFailed && listId===courseId;
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>(name==='edit-times' && groups.some((batch)=>batch.id===id)) || (name==='remove-times' && times.some((time)=>time.batchId===id)));
    const picked = groups.find((batch)=>batch.id===askItem);

    useEffect(()=>{
        const requests = [dispatch(fetchExamBatches({id:examId , token})) , dispatch(fetchBatches({id:courseId , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[examId , courseId , token])

    function handleRetry(){
        dispatch(fetchExamBatches({id:examId , token}));
        dispatch(fetchBatches({id:courseId , token}));
    }

    async function handleRemove(){
        try{
            await dispatch(removeExamBatch({examId , batchId:askItem , token})).unwrap();
            toast.success('times removed');
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The times are not removed' , err , 'Remove times');
        }
    }

    return(
        <section id="exam-times" className="flex flex-col gap-[20px]">
            <ListHead title="Batch Times" count={isReady && groups.length > 0 ? countWord(groups.length , 'batch') : undefined} text="Each batch can start only between these two times."></ListHead>
            {!isReady && !hasFailed && <Loader kind="list" count={2}></Loader>}
            {hasFailed && <FailNote message="The batch times did not load." onRetry={handleRetry}></FailNote>}
            {isReady && groups.length===0 && <EmptyState icon="fa-solid fa-people-group" title="No Batches Yet" text="Make a batch first, then set its exam times here."><LinkButton to={`/courses/${courseId}?tab=batches`} label="Go to Batches"></LinkButton></EmptyState>}
            {isReady && groups.length > 0 &&
                <div className="work-list">
                    {groups.map((batch)=>{
                        const time = times.find((item)=>item.batchId===batch.id);
                        return <ContentRow key={batch.id} icon="fa-solid fa-people-group" title={batch.name} facts={[{icon:'fa-solid fa-clock' , text:time ? `${formatDateTime(time.opensAt)} to ${formatDateTime(time.closesAt)}` : 'This batch cannot take the exam until its times are set'}]} statuses={[]} action={<Button label={`${time ? 'Change' : 'Set'} times: ${shortTitle(batch.name)}`} variant={time ? 'btn-line' : 'btn'} onClick={()=>openAsk('edit-times' , batch.id)}></Button>} actions={time ? [{label:'Remove times' , icon:'fa-solid fa-trash' , onPick:()=>openAsk('remove-times' , batch.id)}] : []}>{!time && <Badge label="No times" icon="fa-solid fa-clock" variant="badge-mustard"></Badge>}</ContentRow>
                    })}
                </div>
            }
            {ask==='edit-times' && picked && isReady && <BatchTimeModal examId={examId} batch={picked} time={times.find((item)=>item.batchId===picked.id) ?? null} onClose={closeAsk}></BatchTimeModal>}
            {ask==='remove-times' && picked && <ConfirmModal icon="fa-trash" title="Remove These Times?" text={`Students of ${picked.name} can no longer start the exam.`} label="Remove times" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleRemove} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
