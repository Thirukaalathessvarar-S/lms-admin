import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {downloadMaterial} from '../../store/asyncThunk/materialThunk.ts'
import {FileRow} from '../../components/common/FileRow.tsx'

export function LessonMaterials(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const items = useSelector((state:RootState)=>state.material.items);

    async function handleDownload(id:string){
        try{
            await dispatch(downloadMaterial({id , token})).unwrap();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not download the file');
        }
    }

    return(
        <div className="flex flex-col gap-[12px]">
            {items.map((item)=><FileRow key={item.id} name={item.name} sizeBytes={item.sizeBytes} openLabel="Download" onOpen={()=>handleDownload(item.id)}></FileRow>)}
        </div>
    )
}
