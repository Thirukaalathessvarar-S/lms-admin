import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveAssignment} from '../../store/asyncThunk/assignmentThunk.ts'
import {assignmentSchema} from '../../validation/courseSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {failLine} from '../../utils/failLine.ts'
import {dateProblem} from '../../utils/readDate.ts'
import {fileTypeOptions} from '../../constants/menuProps.ts'
import {CheckOption} from '../button/CheckOption.tsx'
import {SwitchOption} from '../button/SwitchOption.tsx'
import {FormModal} from './FormModal.tsx'
import {Input} from '../common/Input.tsx'
import {DateInput} from '../common/DateInput.tsx'
import {SearchSelect} from '../common/SearchSelect.tsx'
import {ErrorText} from '../common/ErrorText.tsx'
import type {AssignmentErrors , AssignmentField , AssignmentModalProps , AssignmentValues , FileType} from '../../interfaces/types.ts'

export function AssignmentModal({courseId , assignment , onClose} : AssignmentModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const [errors , setErrors] = useState<AssignmentErrors>({});
    const [dueAt , setDueAt] = useState<string>(assignment?.dueAt ?? '');
    const [cutOffAt , setCutOffAt] = useState<string>(assignment?.cutOffAt ?? '');
    const [allowsText , setAllowsText] = useState<boolean>(assignment?.allowsText ?? true);
    const [allowsFiles , setAllowsFiles] = useState<boolean>(assignment?.allowsFiles ?? false);
    const [fileTypes , setFileTypes] = useState<FileType[]>(assignment?.allowedFileTypes?.length ? assignment.allowedFileTypes : ['pdf']);
    const [isPicked , setPicked] = useState<boolean>(false);        // a tick is no field of the form , so it counts here
    const lessonOptions = lessons.map((lesson)=>({value:lesson.id , label:`${lesson.order}. ${lesson.title}`}));

    function clearError(field:AssignmentField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    // the parts that are not plain fields of the form
    function findStateErrors(){
        const found: AssignmentErrors = {};
        found.dueAt = dateProblem('Due' , dueAt , true);
        found.cutOffAt = dateProblem('Last moment' , cutOffAt , false);
        if(found.dueAt==='' && found.cutOffAt==='' && cutOffAt!=='' && cutOffAt < dueAt){
            found.cutOffAt = 'Last moment must be after the due date';
        }
        if(!allowsText && !allowsFiles){
            found.answers = 'Pick a text answer, files or both';
        }
        else if(allowsFiles && fileTypes.length===0){
            found.answers = 'Pick at least one file type';
        }
        return Object.fromEntries(Object.entries(found).filter((entry)=>entry[1]!==''));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const stateErrors = findStateErrors();
        try{
            const values: AssignmentValues = await assignmentSchema.validate(data , {abortEarly:false});
            if(Object.keys(stateErrors).length > 0){
                setErrors(stateErrors);
                return '';
            }
            setErrors({});
            const body = {title:values.title , instructions:values.instructions , maxMarks:values.maxMarks , passMarks:values.passMarks , maxFileSizeBytes:values.maxMb * 1024 * 1024 , lessonId:String(data.lessonId ?? '') || null , unlockLessonId:String(data.unlockLessonId ?? '') || null , dueAt , cutOffAt:cutOffAt || null , isPublished:data.isPublished==='true' , isRequired:data.isRequired==='true' , allowsText , allowsFiles , allowedFileTypes:fileTypes};
            const saved = await dispatch(saveAssignment({courseId , id:assignment?.id , saved:assignment ?? undefined , body , token})).unwrap();
            toast.success(saved.revisionId ? 'change saved, send it for approval when ready' : 'assignment saved');
            onClose();
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...stateErrors});
                return '';
            }
            return failLine('The assignment is not saved' , err , 'Save assignment');
        }
    }

    return(
        <FormModal title={assignment ? 'Edit Assignment' : 'New Assignment'} saveLabel="Save assignment" isWide={true} isChanged={isPicked || dueAt!==(assignment?.dueAt ?? '') || cutOffAt!==(assignment?.cutOffAt ?? '')} problems={[errors.title ?? '' , errors.instructions ?? '' , errors.maxMarks ?? '' , errors.passMarks ?? '' , errors.maxMb ?? '' , errors.dueAt ?? '' , errors.cutOffAt ?? '' , errors.answers ?? '']} onSubmit={handleSubmit} onClose={onClose}>
            <div className="flex max-md:flex-col justify-between items-start gap-y-[20px]">
                <div className="w-[56%] max-md:w-[100%] flex flex-col gap-[18px]">
                    <Input label="Title" name="title" defaultValue={assignment?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
                    <Input label="Instructions" name="instructions" defaultValue={assignment?.instructions} isTextarea={true} isRequired={true} error={errors.instructions} onChange={()=>clearError('instructions')}></Input>
                    <div className="flex flex-wrap justify-between items-start gap-y-[18px]">
                        <div className="w-[30%] max-sm:w-[47%]"><Input label="Most marks" name="maxMarks" inputMode="numeric" defaultValue={assignment?.maxMarks ?? 20} isRequired={true} error={errors.maxMarks} onChange={()=>clearError('maxMarks')}></Input></div>
                        <div className="w-[32%] max-sm:w-[47%]"><Input label="Marks to pass" name="passMarks" inputMode="numeric" defaultValue={assignment?.passMarks ?? 10} isRequired={true} error={errors.passMarks} onChange={()=>clearError('passMarks')}></Input></div>
                        <div className="w-[32%] max-sm:w-[47%]"><Input label="Largest file, MB" name="maxMb" inputMode="numeric" defaultValue={assignment ? Math.round(assignment.maxFileSizeBytes / 1024 / 1024) : 10} isRequired={true} error={errors.maxMb} onChange={()=>clearError('maxMb')}></Input></div>
                    </div>
                    <SearchSelect label="Belongs to lesson" name="lessonId" options={lessonOptions} defaultValue={assignment?.lessonId ?? ''} placeholder="The whole course"></SearchSelect>
                    <SearchSelect label="Opens after lesson" name="unlockLessonId" options={lessonOptions} defaultValue={assignment?.unlockLessonId ?? ''} placeholder="Open from the start"></SearchSelect>
                </div>
                <div className="w-[40%] max-md:w-[100%] flex flex-col gap-[18px]">
                    <DateInput label="Due" value={dueAt} hasTime={true} isTyped={true} isRequired={true} error={errors.dueAt} onChange={(value)=>{setDueAt(value);clearError('dueAt')}}></DateInput>
                    <DateInput label="Last moment for late work" value={cutOffAt} hasTime={true} isTyped={true} error={errors.cutOffAt} onChange={(value)=>{setCutOffAt(value);clearError('cutOffAt')}}></DateInput>
                    <div className="flex flex-col">
                        <span className="label">Students answer with</span>
                        <CheckOption label="A text" isChecked={allowsText} onChange={(isChecked)=>{setAllowsText(isChecked);setPicked(true);clearError('answers')}}></CheckOption>
                        <CheckOption label="Files" isChecked={allowsFiles} onChange={(isChecked)=>{setAllowsFiles(isChecked);setPicked(true);clearError('answers')}}></CheckOption>
                        {allowsFiles && <div className="flex flex-wrap gap-x-[18px] gap-y-[8px]">{fileTypeOptions.map((option)=><CheckOption key={option.value} label={option.label} isChecked={fileTypes.includes(option.value as FileType)} onChange={(isChecked)=>{setFileTypes(isChecked ? [...fileTypes , option.value as FileType] : fileTypes.filter((type)=>type!==option.value));setPicked(true);clearError('answers')}}></CheckOption>)}</div>}
                        <ErrorText message={errors.answers}></ErrorText>
                    </div>
                    <SwitchOption label="Students can see it" help="Turn off to keep it hidden." name="isPublished" defaultChecked={assignment?.isPublished ?? true}></SwitchOption>
                    <SwitchOption label="Needed to complete the course" help="Students must pass it to finish." name="isRequired" defaultChecked={assignment?.isRequired ?? false}></SwitchOption>
                </div>
            </div>
        </FormModal>
    )
}
