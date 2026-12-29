import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveAssignment} from '../../store/asyncThunk/assignmentThunk.ts'
import {assignmentSchema} from '../../validation/courseSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {fileTypeOptions} from '../../constants/menuProps.ts'
import {CheckOption} from '../button/CheckOption.tsx'
import {SwitchOption} from '../button/SwitchOption.tsx'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {DateInput} from '../common/DateInput.tsx'
import {SearchSelect} from '../common/SearchSelect.tsx'
import {Button} from '../common/Button.tsx'
import {ErrorText} from '../common/ErrorText.tsx'
import type {AssignmentErrors , AssignmentField , AssignmentModalProps , AssignmentValues , FileType} from '../../interfaces/types.ts'

export function AssignmentModal({courseId , assignment , onClose} : AssignmentModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saving = useSelector((state:RootState)=>state.assignment.saving);
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const [errors , setErrors] = useState<AssignmentErrors>({});
    const [dueAt , setDueAt] = useState<string>(assignment?.dueAt ?? '');
    const [cutOffAt , setCutOffAt] = useState<string>(assignment?.cutOffAt ?? '');
    const [allowsText , setAllowsText] = useState<boolean>(assignment?.allowsText ?? true);
    const [allowsFiles , setAllowsFiles] = useState<boolean>(assignment?.allowsFiles ?? false);
    const [fileTypes , setFileTypes] = useState<FileType[]>(assignment?.allowedFileTypes?.length ? assignment.allowedFileTypes : ['pdf']);
    const lessonOptions = lessons.map((lesson)=>({value:lesson.id , label:`${lesson.order}. ${lesson.title}`}));

    function clearError(field:AssignmentField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    // the parts that are not plain fields of the form
    function findStateErrors(){
        const found: AssignmentErrors = {};
        if(dueAt===''){
            found.dueAt = 'Due is required';
        }
        else if(cutOffAt!=='' && cutOffAt < dueAt){
            found.cutOffAt = 'Last moment must be after the due date';
        }
        if(!allowsText && !allowsFiles){
            found.answers = 'Pick a text answer, files or both';
        }
        else if(allowsFiles && fileTypes.length===0){
            found.answers = 'Pick at least one file type';
        }
        return found;
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const stateErrors = findStateErrors();
        try{
            const values: AssignmentValues = await assignmentSchema.validate(data , {abortEarly:false});
            if(Object.keys(stateErrors).length > 0){
                setErrors(stateErrors);
                return;
            }
            setErrors({});
            const body = {title:values.title , instructions:values.instructions , maxMarks:values.maxMarks , passMarks:values.passMarks , maxFileSizeBytes:values.maxMb * 1024 * 1024 , lessonId:String(data.lessonId ?? '') || null , unlockLessonId:String(data.unlockLessonId ?? '') || null , dueAt , cutOffAt:cutOffAt || null , isPublished:data.isPublished==='true' , isRequired:data.isRequired==='true' , allowsText , allowsFiles , allowedFileTypes:fileTypes};
            const saved = await dispatch(saveAssignment({courseId , id:assignment?.id , saved:assignment ?? undefined , body , token})).unwrap();
            toast.success(saved.revisionId ? 'change saved, send it for approval when ready' : 'assignment saved');
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , ...stateErrors});
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not save the assignment');
        }
    }

    return(
        <Modal title={assignment ? 'Edit Assignment' : 'New Assignment'} isWide={true} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[24px]">
                <div className="flex max-md:flex-col justify-between items-start gap-y-[20px]">
                    <div className="w-[56%] max-md:w-[100%] flex flex-col gap-[18px]">
                        <Input label="Title" name="title" defaultValue={assignment?.title} isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input>
                        <Input label="Instructions" name="instructions" defaultValue={assignment?.instructions} isTextarea={true} isRequired={true} error={errors.instructions} onChange={()=>clearError('instructions')}></Input>
                        <div className="flex justify-between items-start">
                            <div className="w-[30%]"><Input label="Most marks" name="maxMarks" inputMode="numeric" defaultValue={assignment?.maxMarks ?? 20} isRequired={true} error={errors.maxMarks} onChange={()=>clearError('maxMarks')}></Input></div>
                            <div className="w-[32%]"><Input label="Marks to pass" name="passMarks" inputMode="numeric" defaultValue={assignment?.passMarks ?? 10} isRequired={true} error={errors.passMarks} onChange={()=>clearError('passMarks')}></Input></div>
                            <div className="w-[32%]"><Input label="Largest file, MB" name="maxMb" inputMode="numeric" defaultValue={assignment ? Math.round(assignment.maxFileSizeBytes / 1024 / 1024) : 10} isRequired={true} error={errors.maxMb} onChange={()=>clearError('maxMb')}></Input></div>
                        </div>
                        <SearchSelect label="Belongs to lesson" name="lessonId" options={lessonOptions} defaultValue={assignment?.lessonId ?? ''} placeholder="The whole course"></SearchSelect>
                        <SearchSelect label="Opens after lesson" name="unlockLessonId" options={lessonOptions} defaultValue={assignment?.unlockLessonId ?? ''} placeholder="Open from the start"></SearchSelect>
                    </div>
                    <div className="w-[40%] max-md:w-[100%] flex flex-col gap-[18px]">
                        <DateInput label="Due" value={dueAt} hasTime={true} isRequired={true} error={errors.dueAt} onChange={(value)=>{setDueAt(value);clearError('dueAt')}}></DateInput>
                        <DateInput label="Last moment for late work" value={cutOffAt} hasTime={true} error={errors.cutOffAt} onChange={(value)=>{setCutOffAt(value);clearError('cutOffAt')}}></DateInput>
                        <div className="flex flex-col gap-[10px]">
                            <span className="label">Students answer with</span>
                            <CheckOption label="A text" isChecked={allowsText} onChange={(isChecked)=>{setAllowsText(isChecked);clearError('answers')}}></CheckOption>
                            <CheckOption label="Files" isChecked={allowsFiles} onChange={(isChecked)=>{setAllowsFiles(isChecked);clearError('answers')}}></CheckOption>
                            {allowsFiles && <div className="flex flex-wrap gap-x-[18px] gap-y-[8px]">{fileTypeOptions.map((option)=><CheckOption key={option.value} label={option.label} isChecked={fileTypes.includes(option.value as FileType)} onChange={(isChecked)=>setFileTypes(isChecked ? [...fileTypes , option.value as FileType] : fileTypes.filter((type)=>type!==option.value))}></CheckOption>)}</div>}
                            <ErrorText message={errors.answers}></ErrorText>
                        </div>
                        <SwitchOption label="Students can see it" help="Turn off to keep it hidden." name="isPublished" defaultChecked={assignment?.isPublished ?? true}></SwitchOption>
                        <SwitchOption label="Needed to complete the course" help="Students must pass it to finish." name="isRequired" defaultChecked={assignment?.isRequired ?? false}></SwitchOption>
                    </div>
                </div>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label="Save assignment" type="submit" isLoading={saving}></Button>
                </div>
            </form>
        </Modal>
    )
}
