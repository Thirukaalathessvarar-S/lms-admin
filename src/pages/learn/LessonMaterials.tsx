import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {downloadMaterial} from '../../store/asyncThunk/materialThunk.ts'
import {formatBytes} from '../../utils/fileCheck.ts'
import {countWord} from '../../utils/format.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {Button} from '../../components/common/Button.tsx'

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
        <div className="flex flex-col gap-[20px]">
            <p className="small-text">{countWord(items.length , 'file')} from your teacher for this lesson.</p>
            {items.map((item)=>(
                <div key={item.id} className="list-row">
                    <span className="icon-box"><i className="fa-solid fa-file-lines"></i></span>
                    <div className="list-body">
                        <div className="list-text"><p title={item.name} className="card-title wrap-anywhere">{item.name}</p><p className="small-text whitespace-nowrap">{formatBytes(item.sizeBytes)}</p></div>
                        <Button label={`Download ${shortTitle(item.name)}`} icon="fa-solid fa-download" variant="btn-line btn-named" onClick={()=>handleDownload(item.id)}></Button>
                    </div>
                </div>
            ))}
        </div>
    )
}
