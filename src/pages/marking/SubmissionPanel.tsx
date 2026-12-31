import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {gradeSubmission , openSubmissionFile , returnSubmission} from '../../store/asyncThunk/assignmentThunk.ts'
import {gradeSchema} from '../../validation/courseSchema.ts'
import useAction from '../../hooks/UseAction.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {failLine} from '../../utils/failLine.ts'
import {formatDateTime} from '../../utils/format.ts'
import {Badge} from '../../components/common/Badge.tsx'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {FileRow} from '../../components/common/FileRow.tsx'
import {Input} from '../../components/common/Input.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import type {GradeErrors , GradeField , GradeValues , StoredFile , SubmissionPanelProps} from '../../interfaces/types.ts'

export function SubmissionPanel({submission , assignment , name , draft , isUnsaved , onDraft} : SubmissionPanelProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {busyId , failId , failText , runAction} = useAction();
    const [errors , setErrors] = useState<GradeErrors>({});
    const isDraft = submission.status==='draft';
    const isReturned = submission.status==='returned';
    const values = draft ?? {marks:String(submission.marks ?? '') , feedback:submission.feedback ?? ''};
    const canSend = submission.status==='graded' && !isUnsaved;

    function handleType(field:GradeField , text:string){
        onDraft({...values , [field]:text});
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function saveMarks(){
        try{
            const checked: GradeValues = await gradeSchema.validate(values , {abortEarly:false});
            if(checked.marks > assignment.maxMarks){
                setErrors({marks:`Marks must be at most ${assignment.maxMarks}`});
                return '';
            }
            setErrors({});
            await dispatch(gradeSubmission({submissionId:submission.id , marks:checked.marks , feedback:checked.feedback ?? '' , token})).unwrap();
            onDraft(undefined);
            toast.success(isReturned ? `marks of ${name} changed` : 'marks saved, now send them to the student');
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return '';
            }
            return failLine(`The marks of ${name} are not saved` , err , 'Save marks');
        }
    }

    async function sendMarks(){
        try{
            await dispatch(returnSubmission({id:submission.id , token})).unwrap();
            toast.success(`${name} can see the marks now`);
            return '';
        }
        catch(err){
            return failLine(`The marks are not sent to ${name}` , err , 'Send to student');
        }
    }

    async function openFile(file:StoredFile){
        try{
            await dispatch(openSubmissionFile({id:submission.id , file , token})).unwrap();
            return '';
        }
        catch(err){
            return failLine('The file did not open' , err , `Open ${shortTitle(file.name)}`);
        }
    }

    return(
        <div className="card">
            <div className="card-head">
                <div><h3 className="wrap-anywhere">{name}</h3><p className="small-text">{isDraft ? 'Not handed in yet' : `Handed in ${formatDateTime(submission.submittedAt)}`}</p></div>
                <div className="flex flex-wrap gap-[8px]">{submission.isLate && <Badge label="Late" icon="fa-solid fa-clock" variant="badge-mustard"></Badge>}<StatusBadge status={submission.status}></StatusBadge></div>
            </div>
            <div className="card-body">
                <div className="flex flex-col gap-[6px]">
                    <p className="label">Student's work</p>
                    {submission.textAnswer && <p className="whitespace-pre-line wrap-anywhere">{submission.textAnswer}</p>}
                    {submission.files.map((file)=>(
                        <div key={file.key}>
                            <FileRow name={file.name} sizeBytes={file.sizeBytes} onOpen={()=>runAction(file.key , ()=>openFile(file))}></FileRow>
                            {failId===file.key && <FailNote message={failText}></FailNote>}
                        </div>
                    ))}
                    {!submission.textAnswer && submission.files.length===0 && <p>Nothing is in this work.</p>}
                </div>
                {!isDraft &&
                    <form noValidate onSubmit={(event)=>{event.preventDefault();runAction('save' , saveMarks)}} className="flex flex-col gap-[16px]">
                        <div className="w-[34%] max-sm:w-[60%]"><Input label={`Marks, of ${assignment.maxMarks}`} name="marks" inputMode="numeric" defaultValue={values.marks} isRequired={true} isDisabled={busyId==='save'} error={errors.marks} onChange={(text)=>handleType('marks' , text)}></Input></div>
                        <Input label="Feedback" name="feedback" placeholder="What was good, what to try next" defaultValue={values.feedback} isTextarea={true} isDisabled={busyId==='save'} error={errors.feedback} onChange={(text)=>handleType('feedback' , text)}></Input>
                        <p className="small-text">{isReturned ? 'The student sees every change at once.' : canSend ? 'The marks are saved. The student sees them once you send them.' : 'The student sees the marks only after you save and send them.'}</p>
                        {(failId==='save' || failId==='send') && <FailNote message={failText}></FailNote>}
                        <div className="btn-group">
                            <Button label="Save marks" type="submit" variant={canSend || (isReturned && !isUnsaved) ? 'btn-line' : 'btn'} isLoading={busyId==='save'}></Button>
                            {canSend && <Button label="Send to student" icon="fa-solid fa-paper-plane" isLoading={busyId==='send'} onClick={()=>runAction('send' , sendMarks)}></Button>}
                        </div>
                    </form>
                }
            </div>
        </div>
    )
}
