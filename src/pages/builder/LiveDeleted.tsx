import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {restoreLiveClass} from '../../store/asyncThunk/lessonThunk.ts'
import {failLine} from '../../utils/failLine.ts'
import {DeletedList} from '../../components/card/DeletedList.tsx'
import type {LiveDeletedProps} from '../../interfaces/types.ts'

export function LiveDeleted({courseId , items} : LiveDeletedProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';

    async function handleRestore(id:string){
        try{
            await dispatch(restoreLiveClass({id , courseId , token})).unwrap();
            toast.success('class restored');
            return '';
        }
        catch(err){
            return failLine('The class is not restored' , err , 'Restore');
        }
    }

    return <DeletedList items={items} waitingIds={[]} onRestore={handleRestore}></DeletedList>
}
