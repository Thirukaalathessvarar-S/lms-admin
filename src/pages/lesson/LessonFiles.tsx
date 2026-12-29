import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchMaterials , addMaterial , downloadMaterial , removeMaterial} from '../../store/asyncThunk/materialThunk.ts'
import {acceptOf , checkFiles , MAX_FILE_BYTES} from '../../utils/fileCheck.ts'
import {materialTypes} from '../../constants/menuProps.ts'
import {FileInput} from '../../components/common/FileInput.tsx'
import {FileRow} from '../../components/common/FileRow.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {LessonFilesProps , LessonMaterial} from '../../interfaces/types.ts'

const MAX_FILES = 10;

export function LessonFiles({lessonId} : LessonFilesProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error , saving} = useSelector((state:RootState)=>state.material);
    const [fileError , setFileError] = useState<string>('');
    const [deleting , setDeleting] = useState<LessonMaterial | null>(null);

    useEffect(()=>{
        const request = dispatch(fetchMaterials({id:lessonId , token}));
        return ()=>{
            request.abort();
        };
    },[lessonId , token])

    async function handleFiles(files:File[]){
        const problem = checkFiles(files , materialTypes , MAX_FILE_BYTES);
        setFileError(problem);
        if(problem || files.length===0){
            return;
        }
        try{
            await dispatch(addMaterial({id:lessonId , file:files[0] , token})).unwrap();
            toast.success('file added');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not add the file');
        }
    }

    async function handleDownload(id:string){
        try{
            await dispatch(downloadMaterial({id , token})).unwrap();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not download the file');
        }
    }

    async function handleRemove(id:string){
        try{
            await dispatch(removeMaterial({id , token})).unwrap();
            toast.success('file deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the file');
        }
    }

    if(loading){
        return <Loader kind="rows" count={3}></Loader>
    }
    if(error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchMaterials({id:lessonId , token}))}></ErrorState>
    }
    return(
        <section id="lesson-files" className="flex flex-col gap-[16px]">
            <p>Files are live at once, without approval.</p>
            {items.map((item)=><FileRow key={item.id} name={item.name} sizeBytes={item.sizeBytes} openLabel="Download" onOpen={()=>handleDownload(item.id)} onRemove={()=>setDeleting(item)}></FileRow>)}
            {items.length < MAX_FILES ?
                <FileInput label={saving ? 'Uploading ...' : 'Add a file , up to 20 MB'} accept={acceptOf(materialTypes)} isDisabled={saving} error={fileError} onChange={handleFiles}></FileInput>
                : <p className="small-text">A lesson can have at most {MAX_FILES} files.</p>}
            {deleting && <ConfirmModal icon="fa-trash" title="Delete This File?" text={`${deleting.name} is removed for every student at once.`} label="Delete" variant="btn-danger" action={()=>handleRemove(deleting.id)} onClose={()=>setDeleting(null)}></ConfirmModal>}
        </section>
    )
}
