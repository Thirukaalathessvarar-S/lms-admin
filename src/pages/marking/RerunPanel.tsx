import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchRerunList , rerunAnswers} from '../../store/asyncThunk/markingThunk.ts'
import useAction from '../../hooks/UseAction.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord} from '../../utils/format.ts'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {FileInput} from '../../components/common/FileInput.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import type {RerunPanelProps} from '../../interfaces/types.ts'

// the second run of an exam's code answers , before results go out
export function RerunPanel({examId , onDone} : RerunPanelProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {toRerun , rerunLoading , rerunError} = useSelector((state:RootState)=>state.marking);
    const {busyId , failText , failId , runAction} = useAction();
    const [csvFiles , setCsvFiles] = useState<{[questionId:string]:File}>({});
    const csvAnswers = toRerun.filter((answer , index)=>answer.questionSettings.csvFile && toRerun.findIndex((item)=>item.questionId===answer.questionId)===index);
    const readyCount = toRerun.filter((answer)=>!answer.questionSettings.csvFile || csvFiles[answer.questionId]).length;

    useEffect(()=>{
        const request = dispatch(fetchRerunList({examId , token}));
        return ()=>{
            request.abort();
        };
    },[examId , token])

    async function handleRerun(){
        try{
            const {count , waiting} = await dispatch(rerunAnswers({examId , csvFiles , token})).unwrap();
            toast.success(`${countWord(count , 'answer')} checked${waiting > 0 ? `, ${waiting} still wait for a CSV file` : ''}`);
            onDone();
            return '';
        }
        catch(err){
            return failLine('The answers did not run' , err , 'Run again');
        }
    }

    if(rerunLoading && toRerun.length===0){
        return <Loader kind="list" count={1}></Loader>
    }
    if(rerunError!==''){
        return <FailNote message="The code answers to run again did not load." onRetry={()=>dispatch(fetchRerunList({examId , token}))}></FailNote>
    }
    return(
        <div className="fact-panel">
            <div className="flex flex-wrap justify-between items-center gap-[14px]">
                <div className="w-[66%] max-md:w-[100%]"><p className="card-title">{toRerun.length===0 ? 'No code answer waits for a second run' : `${countWord(toRerun.length , 'code answer')} to run again`}</p><p>Students run code in their own browser. A second run here, with the hidden tests, comes before results go out.</p></div>
                {readyCount > 0 && <Button label="Run again" icon="fa-solid fa-play" isLoading={busyId==='rerun'} onClick={()=>runAction('rerun' , handleRerun)}></Button>}
            </div>
            {busyId==='rerun' && <p className="small-text">Running. Keep this page open until it is done.</p>}
            {failId==='rerun' && <FailNote message={failText}></FailNote>}
            {toRerun.length > 0 && readyCount===0 && <p className="small-text">Choose the CSV file first, then the answers can run.</p>}
            {csvAnswers.map((answer)=><FileInput key={answer.questionId} label={`${answer.questionSettings.csvFile?.name} for "${answer.questionBody.slice(0 , 60)}"${csvFiles[answer.questionId] ? ': chosen' : ': choose the same file again'}`} accept=".csv" isDisabled={busyId==='rerun'} onChange={(files)=>{if(files[0]){setCsvFiles({...csvFiles , [answer.questionId]:files[0]})}}}></FileInput>)}
        </div>
    )
}
