import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveQuiz} from '../../store/asyncThunk/quizThunk.ts'
import {quizSchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {failLine} from '../../utils/failLine.ts'
import {CheckOption} from '../../components/button/CheckOption.tsx'
import {SwitchOption} from '../../components/button/SwitchOption.tsx'
import {ErrorText} from '../../components/common/ErrorText.tsx'
import {Input} from '../../components/common/Input.tsx'
import {EditForm} from '../../components/form/EditForm.tsx'
import {QuestionPool} from '../../components/form/QuestionPool.tsx'
import type {QuestionContent , QuizErrors , QuizField , QuizFormProps , QuizValues} from '../../interfaces/types.ts'

export function QuizForm({courseId , lesson , quiz , onClose} : QuizFormProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [errors , setErrors] = useState<QuizErrors>({});
    const [type , setType] = useState<'normal' | 'practice'>(quiz?.type ?? 'normal');
    const [questions , setQuestions] = useState<QuestionContent[]>(quiz?.questions ?? []);
    const [isChanged , setChanged] = useState<boolean>(false);
    const [isWriting , setWriting] = useState<boolean>(false);      // a question is open in its editor

    function clearError(field:QuizField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    function handleType(next:'normal' | 'practice'){
        setType(next);
        setChanged(true);
        clearError('timeLimitMinutes');
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const stateErrors: QuizErrors = isWriting ? {questions:'One question is still open. Finish it or press Cancel question first'} : questions.length===0 ? {questions:'Add at least one question'} : {};
        if(type==='practice' && !data.timeLimitMinutes){
            stateErrors.timeLimitMinutes = 'Time limit is required';
        }
        try{
            const values: QuizValues = await quizSchema.validate(data , {abortEarly:false});
            setErrors(stateErrors);
            if(Object.keys(stateErrors).length > 0){
                return '';
            }
            const body = {title:values.title , type , timeLimitSeconds:type==='practice' ? (values.timeLimitMinutes ?? 0) * 60 : null , passPercent:values.passPercent , isRequired:type==='normal' && data.isRequired==='true' , questions};
            const saved = await dispatch(saveQuiz({lessonId:lesson.id , id:quiz?.id , saved:quiz ?? undefined , body , token})).unwrap();
            toast.success(saved.revisionId ? 'change saved, send it for approval when ready' : 'quiz saved');
            onClose();
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...stateErrors});
                return '';
            }
            return failLine('The quiz is not saved' , err , 'Save quiz');
        }
    }

    return(
        <EditForm title={quiz ? 'Edit Quiz' : 'New Quiz'} text={`For the lesson "${lesson.title}"`} saveLabel="Save quiz" isChanged={isChanged || isWriting} problems={[errors.title ?? '' , errors.passPercent ?? '' , errors.timeLimitMinutes ?? '' , errors.questions ?? '']} onSubmit={handleSubmit} onClose={onClose}
            beside={
                <div className="flex flex-col gap-[8px]">
                    <QuestionPool kind="quiz" courseId={courseId} questions={questions} onChange={(changed)=>{setQuestions(changed);setChanged(true);clearError('questions')}} onWriting={(isOpen)=>{setWriting(isOpen);clearError('questions')}}></QuestionPool>
                    <ErrorText message={errors.questions}></ErrorText>
                </div>
            }>
            <Input label="Quiz title" name="title" defaultValue={quiz?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
            <div className="flex flex-col">
                <span className="label">Kind</span>
                <CheckOption label="Lesson quiz, no time limit" type="radio" name="quizType" isChecked={type==='normal'} onChange={()=>handleType('normal')}></CheckOption>
                <CheckOption label="Practice against the clock" type="radio" name="quizType" isChecked={type==='practice'} onChange={()=>handleType('practice')}></CheckOption>
            </div>
            <div className="flex justify-between items-start">
                <div className="w-[47%]"><Input label="Pass percent" name="passPercent" inputMode="numeric" defaultValue={quiz?.passPercent ?? 60} isRequired={true} error={errors.passPercent} onChange={()=>clearError('passPercent')}></Input></div>
                {type==='practice' && <div className="w-[47%]"><Input label="Time limit" name="timeLimitMinutes" inputMode="numeric" help="In minutes" defaultValue={quiz?.timeLimitSeconds ? Math.round(quiz.timeLimitSeconds / 60) : 10} isRequired={true} error={errors.timeLimitMinutes} onChange={()=>clearError('timeLimitMinutes')}></Input></div>}
            </div>
            {type==='normal' && <SwitchOption label="Must pass" help="Students must pass it to go on." name="isRequired" defaultChecked={quiz?.isRequired ?? true}></SwitchOption>}
        </EditForm>
    )
}
