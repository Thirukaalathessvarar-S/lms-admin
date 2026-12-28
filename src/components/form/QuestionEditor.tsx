import {useState} from 'react'
import * as yup from 'yup'
import {examTypeOptions , quizTypeOptions} from '../../constants/menuProps.ts'
import {questionSchema} from '../../validation/questionSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {filledOptions , questionProblem , settingsOf , startOptions} from '../../utils/questionCheck.ts'
import {CheckOption} from '../button/CheckOption.tsx'
import {Button} from '../common/Button.tsx'
import {ErrorText} from '../common/ErrorText.tsx'
import {Input} from '../common/Input.tsx'
import {Select} from '../common/Select.tsx'
import {ChoiceFields} from './ChoiceFields.tsx'
import {CodeFields} from './CodeFields.tsx'
import {LineFields} from './LineFields.tsx'
import {SpotFields} from './SpotFields.tsx'
import {UploadFields} from './UploadFields.tsx'
import type {OptionContent , QuestionEditorProps , QuestionErrors , QuestionField , QuestionSettings , QuestionType , QuestionValues} from '../../interfaces/types.ts'

const startSettings: QuestionSettings = {language:'python' , sampleDatabase:'trades' , testCases:[{input:'' , expectedOutput:'' , isHidden:false}] , area:{leftPercent:35 , topPercent:35 , widthPercent:30 , heightPercent:30} , allowedFileTypes:['pdf'] , maxFileSizeBytes:5 * 1024 * 1024};

// one question of any type , the type decides which fields show
export function QuestionEditor({kind , courseId , question , onSave , onCancel} : QuestionEditorProps){
    const [type , setType] = useState<QuestionType>(question?.type ?? 'single');
    const [settings , setSettings] = useState<QuestionSettings>(question ? {...startSettings , ...question.settings , sampleDatabase:question.settings.csvFile ? undefined : question.settings.sampleDatabase ?? 'trades'} : startSettings);
    const [options , setOptions] = useState<OptionContent[]>(question && question.options.length > 0 ? question.options : startOptions('single'));
    const [errors , setErrors] = useState<QuestionErrors>({});
    const isTrue = options[0]?.isCorrect ?? true;

    function clearError(field:QuestionField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    function changeSettings(changed:QuestionSettings){
        setSettings((prev)=>({...prev , ...changed}));
        clearError('settings');
    }

    // single and multiple choice share their options , the typed text stays
    function handleType(value:string){
        const isChoice = (item:string)=>item==='single' || item==='multiple';
        if(!(isChoice(value) && isChoice(type))){
            setOptions(startOptions(value as QuestionType));
        }
        setType(value as QuestionType);
        clearError('settings');
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        const problem = questionProblem(type , settings , options);
        try{
            const values: QuestionValues = await questionSchema.validate({...data , marks:kind==='quiz' ? 1 : data.marks} , {abortEarly:false});
            if(problem!==''){
                setErrors({settings:problem});
                return;
            }
            onSave({id:question?.id , body:values.body , type , settings:settingsOf(type , settings) , options:type==='true_false' ? options : filledOptions(options) , explanation:values.explanation || null , marks:values.marks});
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors({...collectErrors(err) , settings:problem});
                return;
            }
            throw err;
        }
    }

    return(
        <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="card">
            <div className="card-head"><p className="card-title">{question ? 'Edit question' : 'New question'}</p></div>
            <div className="card-body">
                <div className="flex justify-between items-start">
                    <div className="w-[62%]"><Select label="Type" name="questionType" options={kind==='quiz' ? quizTypeOptions : examTypeOptions} defaultValue={type} isRequired={true} onChange={handleType}></Select></div>
                    {kind==='exam' && <div className="w-[32%]"><Input label="Marks" name="marks" inputMode="decimal" defaultValue={question?.marks ?? 1} isRequired={true} error={errors.marks} onChange={()=>clearError('marks')}></Input></div>}
                </div>
                <Input label="Question" name="body" placeholder={type==='fill_blank' ? 'When buyers win, the price ___' : ''} help={type==='fill_blank' ? 'Write ___ where a blank goes.' : undefined} defaultValue={question?.body} isRequired={true} isTextarea={true} error={errors.body} onChange={()=>clearError('body')}></Input>
                {(type==='single' || type==='multiple') && <ChoiceFields isSingle={type==='single'} options={options} onChange={(changed)=>{setOptions(changed);clearError('settings')}}></ChoiceFields>}
                {type==='true_false' && <div className="flex flex-col gap-[10px]"><span className="label">The right answer is *</span><div className="flex gap-[24px]">{[true , false].map((value)=><CheckOption key={String(value)} label={value ? 'True' : 'False'} type="radio" name="rightAnswer" isChecked={isTrue===value} onChange={()=>setOptions([{body:'True' , isCorrect:value} , {body:'False' , isCorrect:!value}])}></CheckOption>)}</div></div>}
                {(type==='fill_blank' || type==='matching' || type==='ordering') && <LineFields key={type} type={type} settings={settings} onChange={changeSettings}></LineFields>}
                {type==='hotspot' && <SpotFields courseId={courseId} settings={settings} onChange={changeSettings}></SpotFields>}
                {type==='code' && <CodeFields courseId={courseId} settings={settings} onChange={changeSettings}></CodeFields>}
                {type==='file_upload' && <UploadFields settings={settings} onChange={changeSettings}></UploadFields>}
                {type==='essay' && <p className="small-text">Students write a text. You mark it by hand after the exam.</p>}
                <ErrorText message={errors.settings}></ErrorText>
                <Input label="Why is this right?" name="explanation" help="Students read it after the attempt." defaultValue={question?.explanation ?? ''} isTextarea={true} error={errors.explanation} onChange={()=>clearError('explanation')}></Input>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onCancel}></Button>
                    <Button label={question ? 'Keep changes' : 'Add to the list'} type="submit" variant="btn-secondary"></Button>
                </div>
            </div>
        </form>
    )
}
