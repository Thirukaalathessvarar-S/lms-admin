import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {cancelLiveClass , deleteLiveClass} from '../../store/asyncThunk/lessonThunk.ts'
import {failLine} from '../../utils/failLine.ts'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {LiveClassModal} from '../../components/modal/LiveClassModal.tsx'
import type {LiveAskProps} from '../../interfaces/types.ts'

// the dialogs of the live classes , one at a time
export function LiveAsk({ask , courseId , lesson , nextOrder , onClose} : LiveAskProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';

    async function handleCancel(){
        try{
            await dispatch(cancelLiveClass({id:lesson?.id ?? '' , courseId , token})).unwrap();
            toast.success('class cancelled, students get a message');
            onClose();
            return '';
        }
        catch(err){
            return failLine('The class is not cancelled' , err , 'Cancel class');
        }
    }

    async function handleDelete(){
        try{
            await dispatch(deleteLiveClass({id:lesson?.id ?? '' , courseId , token})).unwrap();
            toast.success('class deleted, you can restore it');
            onClose();
            return '';
        }
        catch(err){
            return failLine('The class is not deleted' , err , 'Delete class');
        }
    }

    if(ask==='new-class'){
        return <LiveClassModal courseId={courseId} lesson={null} nextOrder={nextOrder} onClose={onClose}></LiveClassModal>
    }
    if(!lesson){
        return null;
    }
    if(ask==='edit-class'){
        return <LiveClassModal courseId={courseId} lesson={lesson} nextOrder={nextOrder} onClose={onClose}></LiveClassModal>
    }
    if(ask==='cancel-class'){
        return <ConfirmModal key="cancel" icon="fa-ban" title="Cancel This Class?" text={`Every student of the course gets a message that "${lesson.title}" is off. This cannot be undone.`} label="Cancel class" actionIcon="fa-solid fa-xmark" variant="btn btn-error" run={handleCancel} onClose={onClose}></ConfirmModal>
    }
    if(ask==='delete-class'){
        return <ConfirmModal key="delete" icon="fa-trash" title="Delete This Class?" text={`"${lesson.title}" leaves the course. You can restore it from the Deleted list.`} label="Delete class" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={onClose}></ConfirmModal>
    }
    return null;
}
