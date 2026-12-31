import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchMaterials , addMaterial , downloadMaterial , removeMaterial} from '../../store/asyncThunk/materialThunk.ts'
import useAction from '../../hooks/UseAction.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {failLine} from '../../utils/failLine.ts'
import {acceptOf , checkFiles , formatBytes , MAX_FILE_BYTES} from '../../utils/fileCheck.ts'
import {countWord} from '../../utils/format.ts'
import {materialTypes} from '../../constants/menuProps.ts'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {FileInput} from '../../components/common/FileInput.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {LessonFilesProps} from '../../interfaces/types.ts'

const MAX_FILES = 10;

export function LessonFiles({lessonId} : LessonFilesProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error} = useSelector((state:RootState)=>state.material);
    const {busyId , failId , failText , runAction} = useAction();
    const [fileError , setFileError] = useState<string>('');
    const [picked , setPicked] = useState<File | null>(null);      // the last one picked , for its name and Try again
    const isReady = !loading && error==='';
    const listClass = useStillList(items.length);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>name!=='delete-file' || items.some((item)=>item.id===id));
    const asked = items.find((item)=>item.id===askItem);

    useEffect(()=>{
        const request = dispatch(fetchMaterials({id:lessonId , token}));
        return ()=>{
            request.abort();
        };
    },[lessonId , token])

    async function sendFile(file:File){
        try{
            await dispatch(addMaterial({id:lessonId , file , token})).unwrap();
            toast.success('file added');
            return '';
        }
        catch(err){
            return failLine(`${file.name} is not added` , err , 'Try again').replace(' Press Try again to try again.' , '');
        }
    }

    function handleFiles(files:File[]){
        const problem = checkFiles(files , materialTypes , MAX_FILE_BYTES);
        const file = files[0];
        setFileError(problem);
        if(problem || !file){
            return;
        }
        setPicked(file);
        runAction('add' , ()=>sendFile(file));
    }

    async function handleDownload(id:string , name:string){
        try{
            await dispatch(downloadMaterial({id , token})).unwrap();
            return '';
        }
        catch(err){
            return failLine('The file did not download' , err , `Download ${shortTitle(name)}`);
        }
    }

    async function handleDelete(){
        try{
            await dispatch(removeMaterial({id:askItem , token})).unwrap();
            toast.success('file deleted');
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The file is not deleted' , err , 'Delete file');
        }
    }

    return(
        <section id="lesson-files" className="flex flex-col gap-[20px]">
            <ListHead title="Files" count={isReady && items.length > 0 ? countWord(items.length , 'file') : undefined} text="Students download them under the video. They are live at once, no admin checks them."></ListHead>
            {isReady && items.length < MAX_FILES &&
                <div className="w-[52%] max-lg:w-[100%] flex flex-col gap-[6px]">
                    <FileInput label="Add a file" accept={acceptOf(materialTypes)} isDisabled={busyId==='add'} error={fileError} onChange={handleFiles}></FileInput>
                    <p className="small-text">PDF, Word, PowerPoint, Excel, CSV or ZIP, up to {formatBytes(MAX_FILE_BYTES).replace('.0' , '')}. {MAX_FILES - items.length} more {items.length===MAX_FILES - 1 ? 'fits' : 'fit'}.</p>
                    {busyId==='add' && <p className="label wrap-anywhere"><i className="fa-solid fa-spinner fa-spin"></i> Uploading {picked?.name}…</p>}
                    {failId==='add' && <FailNote message={failText} onRetry={()=>{if(picked){runAction('add' , ()=>sendFile(picked))}}}></FailNote>}
                </div>
            }
            {isReady && items.length >= MAX_FILES && <p>This lesson has all the {MAX_FILES} files it can have. Delete one to add another.</p>}
            {loading && <Loader kind="list" count={3}></Loader>}
            {!loading && error!=='' && <FailNote message="The files did not load." onRetry={()=>dispatch(fetchMaterials({id:lessonId , token}))}></FailNote>}
            {isReady && items.length===0 && <EmptyState icon="fa-solid fa-folder-open" title="No Files Yet" text="Add the chart, the sheet or the reading that goes with this lesson, from the field above."></EmptyState>}
            {isReady && items.length > 0 &&
                <div className={listClass}>
                    {items.map((item)=>(
                        <div key={item.id} className="list-row">
                            <span className="icon-box"><i className="fa-solid fa-file"></i></span>
                            <div className="list-body">
                                <div className="list-text">
                                    <p className="card-title wrap-anywhere">{item.name}</p>
                                    <p className="meta-line"><span><i className="fa-solid fa-weight-hanging meta-icon"></i> {formatBytes(item.sizeBytes)}</span></p>
                                    {failId===item.id && <FailNote message={failText}></FailNote>}
                                </div>
                                <div className="list-action list-action-stack">
                                    <Button label={`Download ${shortTitle(item.name)}`} icon="fa-solid fa-download" variant="btn-line" isLoading={busyId===item.id} onClick={()=>runAction(item.id , ()=>handleDownload(item.id , item.name))}></Button>
                                    <Button label={`Delete ${shortTitle(item.name)}`} icon="fa-solid fa-trash" variant="tap-link tap-link-error" onClick={()=>openAsk('delete-file' , item.id)}></Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            }
            {ask==='delete-file' && asked && <ConfirmModal icon="fa-trash" title="Delete This File?" text={`"${asked.name}" is gone for every student at once. This cannot be undone.`} label="Delete file" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
