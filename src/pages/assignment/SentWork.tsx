import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {openSubmissionFile} from '../../store/asyncThunk/assignmentThunk.ts'
import {FileRow} from '../../components/common/FileRow.tsx'
import type {StoredFile} from '../../interfaces/types.ts'

// the answer and the files as they were handed in
export function SentWork(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const submission = useSelector((state:RootState)=>state.studentAssignment.submission);

    async function handleOpen(file:StoredFile){
        try{
            await dispatch(openSubmissionFile({id:submission?.id ?? '' , file , token})).unwrap();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not open the file');
        }
    }

    if(!submission){
        return null;
    }
    return(
        <section id="work-sent" className="flex flex-col gap-[12px]">
            <h2 className="side-title">What You Handed In</h2>
            {submission.textAnswer && <p className="whitespace-pre-line wrap-anywhere body-text">{submission.textAnswer}</p>}
            {submission.files.map((file)=><FileRow key={file.key} name={file.name} sizeBytes={file.sizeBytes} onOpen={()=>handleOpen(file)}></FileRow>)}
        </section>
    )
}
