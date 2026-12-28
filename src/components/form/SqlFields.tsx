import {useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {uploadQuestionFile} from '../../store/asyncThunk/codeThunk.ts'
import {checkFiles} from '../../utils/fileCheck.ts'
import {CheckOption} from '../button/CheckOption.tsx'
import {CodeEditor} from '../common/CodeEditor.tsx'
import {FileInput} from '../common/FileInput.tsx'
import {Select} from '../common/Select.tsx'
import type {SqlFieldsProps} from '../../interfaces/types.ts'

const MAX_CSV_BYTES = 1024 * 1024;

export function SqlFields({courseId , settings , onChange , onCsv} : SqlFieldsProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const samples = useSelector((state:RootState)=>state.code.samples);
    const [error , setError] = useState<string>('');
    const [isUploading , setUploading] = useState<boolean>(false);
    const [isCsv , setCsv] = useState<boolean>(!!settings.csvFile);
    const sample = samples.find((item)=>item.name===settings.sampleDatabase);

    function handleTable(value:string){
        setCsv(value==='csv');
        onChange(value==='csv' ? {sampleDatabase:undefined , expectedRows:[]} : {sampleDatabase:value , csvFile:undefined , expectedRows:[]});
    }

    async function handleFile(files:File[]){
        const problem = files.length===0 ? '' : checkFiles(files , ['csv'] , MAX_CSV_BYTES);
        setError(problem);
        if(files.length===0 || problem!==''){
            return;
        }
        setUploading(true);
        try{
            const csvFile = await dispatch(uploadQuestionFile({courseId , file:files[0] , token})).unwrap();
            onCsv(URL.createObjectURL(files[0]));
            onChange({csvFile , sampleDatabase:undefined , expectedRows:[]});
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not upload the file');
        }
        setUploading(false);
    }

    return(
        <div className="flex flex-col gap-[16px]">
            <div className="w-[60%] max-sm:w-[100%]"><Select key={samples.length} label="Table" name="dataset" options={[...samples.map((item)=>({value:item.name , label:`Sample: ${item.name}`})) , {value:'csv' , label:'My own CSV file'}]} defaultValue={isCsv ? 'csv' : settings.sampleDatabase} isRequired={true} onChange={handleTable}></Select></div>
            {sample && !isCsv && <p className="small-text">Columns: {sample.columns.join(', ')}</p>}
            {isCsv && <FileInput label={isUploading ? 'Uploading the file...' : settings.csvFile ? `File: ${settings.csvFile.name}. Choose a new file to change it` : 'CSV file, column names in the first row *'} accept=".csv" isDisabled={isUploading} error={error} onChange={handleFile}></FileInput>}
            {isCsv && settings.csvFile && <p className="small-text">In the query the table is called data.</p>}
            <CodeEditor label="Correct query *" name="correctQuery" value={settings.correctQuery ?? ''} onChange={(value)=>onChange({correctQuery:value , expectedRows:[]})}></CodeEditor>
            <CheckOption label="The order of the rows matters" isChecked={settings.isOrderImportant ?? false} onChange={(isChecked)=>onChange({isOrderImportant:isChecked})}></CheckOption>
        </div>
    )
}
