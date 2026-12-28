import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveQuiz} from '../../store/asyncThunk/quizThunk.ts'
import {quizSchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {CheckOption} from '../../components/button/CheckOption.tsx'
import {Button} from '../../components/common/Button.tsx'
import {ErrorText} from '../../components/common/ErrorText.tsx'
import {Input} from '../../components/common/Input.tsx'
import {QuestionPool} from '../../components/form/QuestionPool.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {QuestionContent , QuizErrors , QuizField , QuizFormProps , QuizValues} from '../../interfaces/types.ts'

export function QuizForm({courseId , lesson , quiz , onClose} : QuizFormProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saving = useSelector((state:RootState)=>state.quiz.saving);
    const [errors , setErrors] = useState<QuizErrors>({});
    const [type , setType] = useState<'normal' | 'practice'>(quiz?.type ?? 'normal');
    const [questions , setQuestions] = useState<QuestionContent[]>(quiz?.questions ?? []);
    const [isChanged , setChanged] = useState<boolean>(false);
    const [isLeaving , setLeaving] = useState<boolean>(false);

    function clearError(field:QuizField){
        setChanged(true);
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const stateErrors: QuizErrors = questions.length===0 ? {questions:'Add at least one question'} : {};
        if(type==='practice' && !data.timeLimitMinutes){
            stateErrors.timeLimitMinutes = 'Time limit is required';
        }
        try{
            const values: QuizValues = await quizSchema.validate(data , {abortEarly:false});
            if(Object.keys(stateErrors).length > 0){
                setErrors(stateErrors);
                return;
            }
            const body = {title:values.title , type , timeLimitSeconds:type==='practice' ? (values.timeLimitMinutes ?? 0) * 60 : null , passPercent:values.passPercent , isRequired:type==='normal' && data.isRequired==='true' , questions};
            const saved = await dispatch(saveQuiz({lessonId:lesson.id , id:quiz?.id , saved:quiz ?? undefined , body , token})).unwrap();
            toast.success(saved.revisionId ? 'change saved, send it for approval when ready' : 'quiz saved');
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...stateErrors});
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not save the quiz');
        }
    }

    return(
        <section id="quiz-form" className="flex flex-col gap-[24px]">
            <div className="flex flex-wrap justify-between items-center gap-[16px]">
                <div><h2>{quiz ? 'Edit Quiz' : 'New Quiz'}</h2><p className="mt-[4px]">{lesson.title}</p></div>
                <div className="flex gap-[12px]">
                    <Button label="Back" icon="fa-solid fa-arrow-left" variant="btn-quiet" onClick={()=>isChanged ? setLeaving(true) : onClose()}></Button>
                    <Button label="Save quiz" isLoading={saving} onClick={()=>(document.getElementById('quiz-settings') as HTMLFormElement).requestSubmit()}></Button>
                </div>
            </div>
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[28px]">
                <form id="quiz-settings" noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="w-[34%] max-lg:w-[100%] flex flex-col gap-[18px]">
                    <Input label="Quiz title" name="title" defaultValue={quiz?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
                    <div className="flex flex-col gap-[10px]">
                        <span className="label">Kind</span>
                        <CheckOption label="Lesson quiz, no time limit" type="radio" name="quizType" isChecked={type==='normal'} onChange={()=>{setType('normal');clearError('timeLimitMinutes')}}></CheckOption>
                        <CheckOption label="Practice against the clock" type="radio" name="quizType" isChecked={type==='practice'} onChange={()=>{setType('practice');clearError('timeLimitMinutes')}}></CheckOption>
                    </div>
                    <div className="flex justify-between items-start">
                        <div className="w-[47%]"><Input label="Pass percent" name="passPercent" inputMode="numeric" defaultValue={quiz?.passPercent ?? 60} isRequired={true} error={errors.passPercent} onChange={()=>clearError('passPercent')}></Input></div>
                        {type==='practice' && <div className="w-[47%]"><Input label="Time limit" name="timeLimitMinutes" inputMode="numeric" help="In minutes" defaultValue={quiz?.timeLimitSeconds ? Math.round(quiz.timeLimitSeconds / 60) : 10} isRequired={true} error={errors.timeLimitMinutes} onChange={()=>clearError('timeLimitMinutes')}></Input></div>}
                    </div>
                    {type==='normal' && <CheckOption label="Students must pass it to go on" name="isRequired" defaultChecked={quiz?.isRequired ?? true}></CheckOption>}
                </form>
                <div className="w-[62%] max-lg:w-[100%]">
                    <QuestionPool kind="quiz" courseId={courseId} questions={questions} onChange={(changed)=>{setQuestions(changed);clearError('questions')}}></QuestionPool>
                    <ErrorText message={errors.questions}></ErrorText>
                </div>
            </div>
            {isLeaving && <ConfirmModal icon="fa-triangle-exclamation" title="Leave Without Saving?" text="Your changes to this quiz are lost." label="Leave" variant="btn-danger" action={onClose} onClose={()=>setLeaving(false)}></ConfirmModal>}
        </section>
    )
}
