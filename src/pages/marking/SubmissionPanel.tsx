import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {gradeSubmission , openSubmissionFile , returnSubmission} from '../../store/asyncThunk/assignmentThunk.ts'
import {gradeSchema} from '../../validation/courseSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {formatDateTime} from '../../utils/format.ts'
import {Badge} from '../../components/common/Badge.tsx'
import {Button} from '../../components/common/Button.tsx'
import {FileRow} from '../../components/common/FileRow.tsx'
import {Input} from '../../components/common/Input.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import type {GradeErrors , GradeField , GradeValues , StoredFile , SubmissionPanelProps} from '../../interfaces/types.ts'

export function SubmissionPanel({submission , assignment , name , onNext} : SubmissionPanelProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const isBusy = useSelector((state:RootState)=>state.assignment.savingId===submission.id);
    const [errors , setErrors] = useState<GradeErrors>({});
    const isDraft = submission.status==='draft';

    function clearError(field:GradeField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleGrade(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: GradeValues = await gradeSchema.validate(data , {abortEarly:false});
            if(values.marks > assignment.maxMarks){
                setErrors({marks:`Marks must be at most ${assignment.maxMarks}`});
                return;
            }
            setErrors({});
            await dispatch(gradeSubmission({submissionId:submission.id , marks:values.marks , feedback:values.feedback ?? '' , token})).unwrap();
            toast.success(submission.status==='returned' ? 'marks changed' : 'marks saved, now send them to the student');
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not save the marks');
        }
    }

    async function handleReturn(){
        try{
            await dispatch(returnSubmission({id:submission.id , token})).unwrap();
            toast.success(`${name} can see the marks now`);
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not send the marks');
        }
    }

    async function handleFile(file:StoredFile){
        try{
            await dispatch(openSubmissionFile({id:submission.id , file , token})).unwrap();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not open the file');
        }
    }

    return(
        <div className="card">
            <div className="card-head">
                <div><p className="card-title">{name}</p><p className="small-text">{isDraft ? 'Not handed in yet' : `Handed in ${formatDateTime(submission.submittedAt)}`}</p></div>
                <div className="flex flex-wrap gap-[8px]">{submission.isLate && <Badge label="Late" icon="fa-solid fa-clock" variant="badge-mustard"></Badge>}<StatusBadge status={submission.status}></StatusBadge></div>
            </div>
            <div className="card-body">
                {submission.textAnswer && <p className="whitespace-pre-line wrap-anywhere">{submission.textAnswer}</p>}
                {submission.files.map((file)=><FileRow key={file.key} name={file.name} sizeBytes={file.sizeBytes} onOpen={()=>handleFile(file)}></FileRow>)}
                {!submission.textAnswer && submission.files.length===0 && <p>Nothing is in this work yet.</p>}
                {!isDraft &&
                    <form noValidate onSubmit={(event)=>{event.preventDefault();handleGrade(event.currentTarget)}} className="flex flex-col gap-[16px]">
                        <div className="w-[34%] max-sm:w-[60%]"><Input label={`Marks, of ${assignment.maxMarks}`} name="marks" inputMode="numeric" defaultValue={submission.marks ?? ''} isRequired={true} error={errors.marks} onChange={()=>clearError('marks')}></Input></div>
                        <Input label="Feedback" name="feedback" placeholder="What was good, what to try next" defaultValue={submission.feedback ?? ''} isTextarea={true} error={errors.feedback} onChange={()=>clearError('feedback')}></Input>
                        <p className="small-text">{submission.status==='returned' ? 'The student sees every change at once.' : 'The student sees the marks only after you send them.'}</p>
                        <div className="flex flex-wrap items-center gap-[12px]">
                            <Button label="Save marks" type="submit" variant={submission.status==='graded' ? 'btn-secondary' : 'btn'} isLoading={isBusy}></Button>
                            {submission.status==='graded' && <Button label="Send to student" icon="fa-solid fa-paper-plane" isDisabled={isBusy} onClick={handleReturn}></Button>}
                            {submission.status!=='submitted' && onNext && <Button label="Next to mark" icon="fa-solid fa-arrow-right" variant="btn-text" onClick={onNext}></Button>}
                        </div>
                    </form>
                }
            </div>
        </div>
    )
}
