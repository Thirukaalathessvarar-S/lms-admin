import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchSampleDatabases} from '../../store/asyncThunk/codeThunk.ts'
import {fetchCodeAnswers , fetchRerunList , rerunAnswers} from '../../store/asyncThunk/markingThunk.ts'
import {codeSelectionOptions} from '../../constants/menuProps.ts'
import {countWord , studentName} from '../../utils/format.ts'
import {ReviewAnswerCard} from '../../components/card/ReviewAnswerCard.tsx'
import {Button} from '../../components/common/Button.tsx'
import {FileInput} from '../../components/common/FileInput.tsx'
import {Select} from '../../components/common/Select.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import type {CodeCheckProps , CodeSelection} from '../../interfaces/types.ts'

// code answers to read , flag and penalise , and for exams the second run before results go out
export function CodeCheck({kind , id} : CodeCheckProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {answers , toRerun , loading , error , isRerunning} = useSelector((state:RootState)=>state.marking);
    const [selection , setSelection] = useState<CodeSelection>('random');
    const [csvFiles , setCsvFiles] = useState<{[questionId:string]:File}>({});
    const csvAnswers = toRerun.filter((answer , index)=>answer.questionSettings.csvFile && toRerun.findIndex((item)=>item.questionId===answer.questionId)===index);
    const readyCount = toRerun.filter((answer)=>!answer.questionSettings.csvFile || csvFiles[answer.questionId]).length;

    useEffect(()=>{
        const request = dispatch(fetchCodeAnswers({kind , id , selection , token}));
        return ()=>{
            request.abort();
        };
    },[kind , id , selection , token])

    useEffect(()=>{
        const samples = dispatch(fetchSampleDatabases(token));
        const rerun = kind==='exam' ? dispatch(fetchRerunList({examId:id , token})) : null;
        return ()=>{
            samples.abort();
            rerun?.abort();
        };
    },[kind , id , token])

    async function handleRerun(){
        try{
            const {count , waiting} = await dispatch(rerunAnswers({examId:id , csvFiles , token})).unwrap();
            toast.success(`${countWord(count , 'answer')} checked${waiting > 0 ? `, ${waiting} still wait for a CSV file` : ''}`);
            dispatch(fetchCodeAnswers({kind , id , selection , token}));
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not run the answers again');
        }
    }

    return(
        <section id="code-check" className="flex flex-col gap-[24px]">
            {kind==='exam' &&
                <div className="fact-panel">
                    <div className="flex flex-wrap justify-between items-center gap-[14px]">
                        <div className="w-[66%] max-md:w-[100%]"><p className="card-title">{toRerun.length===0 ? 'Every passed code answer was checked' : `${countWord(toRerun.length , 'code answer')} to run again`}</p><p>Students run code in their own browser. Run it once more here, with the hidden tests, before results go out.</p></div>
                        {toRerun.length > 0 && <Button label="Run again" icon="fa-solid fa-play" isLoading={isRerunning} isDisabled={readyCount===0} onClick={handleRerun}></Button>}
                    </div>
                    {csvAnswers.map((answer)=><FileInput key={answer.questionId} label={`${answer.questionSettings.csvFile?.name} for "${answer.questionBody.slice(0 , 60)}"${csvFiles[answer.questionId] ? ': chosen' : ': choose the same file again'}`} accept=".csv" onChange={(files)=>{if(files[0]){setCsvFiles({...csvFiles , [answer.questionId]:files[0]})}}}></FileInput>)}
                </div>
            }
            <div className="w-[30%] max-md:w-[60%] max-sm:w-[100%]"><Select label="Show" name="codeSelection" options={codeSelectionOptions} defaultValue={selection} onChange={(value)=>setSelection(value as CodeSelection)}></Select></div>
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchCodeAnswers({kind , id , selection , token}))}></ErrorState>}
            {!loading && error==='' && answers.length===0 && <EmptyState icon="fa-solid fa-code" title="No Code Answers Here" text={selection==='flagged' ? 'Nobody flagged an answer.' : 'They show up when students answer code questions.'}></EmptyState>}
            {!loading && error==='' && answers.length > 0 &&
                <div className="flex flex-wrap justify-between items-start gap-y-[20px]">
                    {answers.map((answer)=><div key={answer.id} className="w-[48.5%] max-lg:w-[100%]"><ReviewAnswerCard kind={kind} answer={answer} name={studentName(names , answer.studentId)}></ReviewAnswerCard></div>)}
                </div>
            }
        </section>
    )
}
