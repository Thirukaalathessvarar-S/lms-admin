import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveExam} from '../../store/asyncThunk/examThunk.ts'
import {examSchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {CheckOption} from '../../components/button/CheckOption.tsx'
import {SwitchOption} from '../../components/button/SwitchOption.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EditorHead} from '../../components/common/EditorHead.tsx'
import {ErrorText} from '../../components/common/ErrorText.tsx'
import {Input} from '../../components/common/Input.tsx'
import {QuestionPool} from '../../components/form/QuestionPool.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {ExamErrors , ExamField , ExamFormProps , ExamValues , QuestionContent} from '../../interfaces/types.ts'

export function ExamForm({courseId , exam , onClose} : ExamFormProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saving = useSelector((state:RootState)=>state.exam.saving);
    const [errors , setErrors] = useState<ExamErrors>({});
    const [mode , setMode] = useState<'self_paced' | 'batch'>(exam?.mode ?? 'self_paced');
    const [questions , setQuestions] = useState<QuestionContent[]>(exam?.questions ?? []);
    const [isChanged , setChanged] = useState<boolean>(false);
    const [isLeaving , setLeaving] = useState<boolean>(false);
    const numbers: {name:'timeLimitMinutes' | 'passPercent' | 'questionCount' | 'maxAttempts' | 'retryWaitHours'; label:string; help:string; value:number}[] = [
        {name:'timeLimitMinutes' , label:'Time limit' , help:'In minutes' , value:exam ? Math.round(exam.timeLimitSeconds / 60) : 60},
        {name:'passPercent' , label:'Pass percent' , help:'Of all marks' , value:exam?.passPercent ?? 60},
        {name:'questionCount' , label:'Questions per student' , help:'Picked from the list' , value:exam?.questionCount ?? 1},
        {name:'maxAttempts' , label:'Attempts' , help:'Per student' , value:exam?.maxAttempts ?? 1},
        {name:'retryWaitHours' , label:'Wait between attempts' , help:'In hours' , value:exam?.retryWaitHours ?? 24}
    ];

    function clearError(field:ExamField){
        setChanged(true);
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const stateErrors: ExamErrors = {};
        if(questions.length===0 || questions.length < Number(data.questionCount)){
            stateErrors.questions = questions.length===0 ? 'Add at least one question' : `Each student gets ${data.questionCount} questions, but the list has only ${questions.length}`;
        }
        if(mode==='self_paced' && !data.windowDays){
            stateErrors.windowDays = 'Open days is required';
        }
        try{
            const values: ExamValues = await examSchema.validate(data , {abortEarly:false});
            if(Object.keys(stateErrors).length > 0){
                setErrors(stateErrors);
                return;
            }
            const body = {title:values.title , instructions:values.instructions ?? '' , isPublished:data.isPublished==='true' , isMandatory:data.isMandatory==='true' , mode , windowDays:mode==='self_paced' ? values.windowDays ?? null : null , timeLimitSeconds:values.timeLimitMinutes * 60 , questionCount:values.questionCount , passPercent:values.passPercent , maxAttempts:values.maxAttempts , retryWaitHours:values.retryWaitHours , questions};
            const saved = await dispatch(saveExam({courseId , id:exam?.id , saved:exam ?? undefined , body , token})).unwrap();
            toast.success(saved.revisionId ? 'change saved, send it for approval when ready' : 'exam saved');
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...stateErrors});
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not save the exam');
        }
    }

    return(
        <section id="exam-form" className="flex flex-col gap-[24px]">
            <EditorHead title={exam ? 'Edit Exam' : 'New Exam'}>
                <Button label="Back" icon="fa-solid fa-arrow-left" variant="btn-quiet" onClick={()=>isChanged ? setLeaving(true) : onClose()}></Button>
                <Button label="Save exam" isLoading={saving} onClick={()=>(document.getElementById('exam-settings') as HTMLFormElement).requestSubmit()}></Button>
            </EditorHead>
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[28px]">
                <form id="exam-settings" noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="w-[40%] max-lg:w-[100%] flex flex-col gap-[18px]">
                    <Input label="Exam title" name="title" defaultValue={exam?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
                    <Input label="Instructions" name="instructions" help="Students read this before they start." defaultValue={exam?.instructions} isTextarea={true} error={errors.instructions} onChange={()=>clearError('instructions')}></Input>
                    <div className="flex flex-col gap-[10px]">
                        <span className="label">When does it open?</span>
                        <CheckOption label="As soon as a student finishes the course" type="radio" name="examMode" isChecked={mode==='self_paced'} onChange={()=>{setMode('self_paced');clearError('windowDays')}}></CheckOption>
                        <CheckOption label="At a set time for each batch" type="radio" name="examMode" isChecked={mode==='batch'} onChange={()=>{setMode('batch');clearError('windowDays')}}></CheckOption>
                        {mode==='batch' && <p className="small-text">Set the times under Manage after you save.</p>}
                    </div>
                    <div className="flex flex-wrap justify-between items-start gap-y-[18px]">
                        {mode==='self_paced' && <div className="w-[47%]"><Input label="Open days" name="windowDays" inputMode="numeric" help="Then it closes" defaultValue={exam?.windowDays ?? 30} isRequired={true} error={errors.windowDays} onChange={()=>clearError('windowDays')}></Input></div>}
                        {numbers.map((field)=><div key={field.name} className="w-[47%]"><Input label={field.label} name={field.name} inputMode="numeric" help={field.help} defaultValue={field.value} isRequired={true} error={errors[field.name]} onChange={()=>clearError(field.name)}></Input></div>)}
                    </div>
                    <SwitchOption label="Students can see it" help="Turn off to keep it hidden while you write it." name="isPublished" defaultChecked={exam?.isPublished ?? true}></SwitchOption>
                    <SwitchOption label="Needed for the certificate" help="Students must pass it to get one." name="isMandatory" defaultChecked={exam?.isMandatory ?? true}></SwitchOption>
                </form>
                <div className="w-[56%] max-lg:w-[100%]">
                    <QuestionPool kind="exam" courseId={courseId} questions={questions} onChange={(changed)=>{setQuestions(changed);clearError('questions')}}></QuestionPool>
                    <ErrorText message={errors.questions}></ErrorText>
                </div>
            </div>
            {isLeaving && <ConfirmModal icon="fa-triangle-exclamation" title="Leave Without Saving?" text="Your changes to this exam are lost." label="Leave" variant="btn-danger" action={onClose} onClose={()=>setLeaving(false)}></ConfirmModal>}
        </section>
    )
}
