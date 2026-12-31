import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteBatch , splitBatches} from '../../store/asyncThunk/batchThunk.ts'
import {failLine} from '../../utils/failLine.ts'
import {BatchModal} from '../../components/modal/BatchModal.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {BatchAskProps} from '../../interfaces/types.ts'

// the dialogs of the batches , one at a time
export function BatchAsk({ask , courseId , batch , openId , onClose} : BatchAskProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';

    async function handleDelete(){
        try{
            await dispatch(deleteBatch({id:batch?.id ?? '' , token})).unwrap();
            toast.success('batch deleted');
            onClose();
            return '';
        }
        catch(err){
            return failLine('The batch is not deleted' , err , 'Delete batch');
        }
    }

    async function handleSplit(){
        try{
            await dispatch(splitBatches({id:courseId , openId , token})).unwrap();
            toast.success('every student is in a batch now');
            onClose();
            return '';
        }
        catch(err){
            return failLine('The students are not divided' , err , 'Divide students');
        }
    }

    if(ask==='new-batch'){
        return <BatchModal courseId={courseId} batch={null} onClose={onClose}></BatchModal>
    }
    if(ask==='divide'){
        return <ConfirmModal key="divide" icon="fa-shuffle" title="Divide the Students?" text="Students without a batch are spread over the batches, smallest first. Students who have one stay where they are." label="Divide students" run={handleSplit} onClose={onClose}></ConfirmModal>
    }
    if(ask==='rename-batch' && batch){
        return <BatchModal key={batch.id} courseId={courseId} batch={batch} onClose={onClose}></BatchModal>
    }
    if(ask==='delete-batch' && batch){
        return <ConfirmModal key="delete" icon="fa-trash" title="Delete This Batch?" text={`The students of "${batch.name}" stay in the course, but without a batch.`} label="Delete batch" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={onClose}></ConfirmModal>
    }
    return null;
}
