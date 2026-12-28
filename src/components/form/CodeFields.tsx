import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchSampleDatabases , runCode} from '../../store/asyncThunk/codeThunk.ts'
import {languageOptions} from '../../constants/menuProps.ts'
import {countWord} from '../../utils/format.ts'
import {Button} from '../common/Button.tsx'
import {CodeEditor} from '../common/CodeEditor.tsx'
import {Select} from '../common/Select.tsx'
import {CodeResult} from './CodeResult.tsx'
import {ProgramFields} from './ProgramFields.tsx'
import {SqlFields} from './SqlFields.tsx'
import type {CodeLanguage , UploadFieldsProps} from '../../interfaces/types.ts'

const RUN_KEY = 'question-editor';

export function CodeFields({courseId , settings , onChange} : UploadFieldsProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {runs , runningKey} = useSelector((state:RootState)=>state.code);
    const [csvUrl , setCsvUrl] = useState<string>('');      // the file picked now , a saved one cannot be read back
    const [hasRun , setRun] = useState<boolean>(false);
    const language = settings.language ?? 'python';
    const isSql = language==='sql';
    const isRunning = runningKey===RUN_KEY;
    const rowCount = settings.expectedRows?.length ?? 0;

    useEffect(()=>{
        const request = dispatch(fetchSampleDatabases(token));
        return ()=>{
            request.abort();
        };
    },[token])

    // for sql the rows of the teacher's query become the right answer
    async function handleRun(){
        const code = isSql ? settings.correctQuery ?? '' : settings.referenceSolution ?? '';
        if(isSql && settings.csvFile && csvUrl===''){
            toast.error('choose the CSV file again to run the query');
            return;
        }
        try{
            const result = await dispatch(runCode({key:RUN_KEY , language , code , testCases:settings.testCases , sampleDatabase:settings.sampleDatabase , csvUrl:csvUrl==='' || !settings.csvFile ? undefined : csvUrl , expectedRows:settings.expectedRows , isOrderImportant:settings.isOrderImportant})).unwrap();
            setRun(true);
            if(isSql && result.error===''){
                onChange({expectedRows:result.rows});
            }
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not run the code');
        }
    }

    return(
        <div className="flex flex-col gap-[16px]">
            <div className="w-[40%] max-sm:w-[100%]"><Select label="Language" name="language" options={languageOptions} defaultValue={language} isRequired={true} onChange={(value)=>{setRun(false);onChange({language:value as CodeLanguage , sampleDatabase:settings.sampleDatabase ?? 'trades'})}}></Select></div>
            <CodeEditor label="Code the student starts with" name="starterCode" value={settings.starterCode ?? ''} onChange={(value)=>onChange({starterCode:value})}></CodeEditor>
            {isSql ? <SqlFields courseId={courseId} settings={settings} onChange={onChange} onCsv={setCsvUrl}></SqlFields> : <ProgramFields settings={settings} onChange={onChange}></ProgramFields>}
            <div className="flex flex-wrap items-center gap-[14px]">
                <Button label={isSql ? 'Run query' : 'Try my solution'} icon="fa-solid fa-play" variant="btn-secondary btn-small" isLoading={isRunning} onClick={handleRun}></Button>
                {isSql && <span className="small-text">{rowCount===0 ? 'Run it once, its rows become the right answer.' : `${countWord(rowCount , 'row')} saved as the right answer`}</span>}
            </div>
            {hasRun && !isRunning && runs[RUN_KEY] && (!isSql || runs[RUN_KEY].error!=='') && <CodeResult run={runs[RUN_KEY]} isSql={isSql}></CodeResult>}
            {hasRun && !isRunning && isSql && rowCount > 0 && <pre className="code-box">{[runs[RUN_KEY]?.columns ?? [] , ...(settings.expectedRows ?? []).slice(0 , 10)].map((row)=>row.join(' | ')).join('\n')}</pre>}
        </div>
    )
}
