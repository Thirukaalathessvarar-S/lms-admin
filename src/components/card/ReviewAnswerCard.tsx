import {useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {runCode} from '../../store/asyncThunk/codeThunk.ts'
import {fetchPenaltyLogs , flagAnswer , openExamAnswerFile , removePenalty} from '../../store/asyncThunk/markingThunk.ts'
import {examTypeOptions} from '../../constants/menuProps.ts'
import {hasRole} from '../../utils/roles.ts'
import {AnswerView} from '../form/AnswerView.tsx'
import {CodeResult} from '../form/CodeResult.tsx'
import {Badge} from '../common/Badge.tsx'
import {Button} from '../common/Button.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {MarkModal} from '../modal/MarkModal.tsx'
import {PenaltyModal} from '../modal/PenaltyModal.tsx'
import {AnswerNotes} from './AnswerNotes.tsx'
import type {MenuAction , ReviewAnswerCardProps , StoredFile} from '../../interfaces/types.ts'

// one answer as the staff see it : a teacher flags and suggests , an admin applies or removes a penalty
export function ReviewAnswerCard({kind , answer , name , pickText , isClosed} : ReviewAnswerCardProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const isBusy = useSelector((state:RootState)=>state.marking.savingId===answer.id);
    const {runs , runningKey} = useSelector((state:RootState)=>state.code);
    const [openModal , setOpenModal] = useState<'mark' | 'suggest' | 'apply' | ''>('');
    const token = accessToken ?? '';
    const isAdmin = hasRole(user?.role , 'admin');
    const isCode = answer.questionType==='code';
    const isByHand = answer.questionType==='essay' || answer.questionType==='file_upload';
    const settings = answer.questionSettings;
    const isCsv = isCode && !!settings.csvFile;
    const run = runs[answer.id];

    async function handleFlag(){
        try{
            await dispatch(flagAnswer({kind , id:answer.id , isFlagged:!answer.isFlagged , token})).unwrap();
            toast.success(answer.isFlagged ? 'flag taken off' : 'answer flagged');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not save the flag');
        }
    }

    async function handleRemove(isSuggestion:boolean){
        try{
            await dispatch(removePenalty({kind , id:answer.id , isSuggestion , token})).unwrap();
            toast.success(isSuggestion ? 'suggestion turned down' : 'penalty removed');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not change the penalty');
        }
    }

    async function handleRun(){
        try{
            await dispatch(runCode({key:answer.id , language:settings.language ?? 'python' , code:answer.answer?.code ?? '' , testCases:settings.testCases , sampleDatabase:settings.sampleDatabase , expectedRows:settings.expectedRows , isOrderImportant:settings.isOrderImportant})).unwrap();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not run the code');
        }
    }

    async function handleFile(file:StoredFile){
        try{
            await dispatch(openExamAnswerFile({id:answer.id , file , token})).unwrap();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not open the file');
        }
    }

    const actions: MenuAction[] = [];
    if(kind==='exam' && !isByHand && !isClosed){
        actions.push({label:'Write feedback' , icon:'fa-solid fa-comment-dots' , onPick:()=>setOpenModal('mark')});
    }
    if(isCode && !isClosed){
        actions.push({label:answer.isFlagged ? 'Take the flag off' : 'Flag this answer' , icon:'fa-solid fa-flag' , onPick:handleFlag});
    }
    if(answer.isFlagged && !isAdmin){
        actions.push({label:'Suggest a penalty' , icon:'fa-solid fa-scale-balanced' , onPick:()=>setOpenModal('suggest')});
    }
    if(isAdmin && answer.isFlagged){
        actions.push({label:answer.penaltyPoints===null ? 'Apply a penalty' : 'Change the penalty' , icon:'fa-solid fa-scale-balanced' , onPick:()=>setOpenModal('apply')});
    }
    if(isAdmin && answer.suggestedById!==null){
        actions.push({label:'Turn the suggestion down' , icon:'fa-solid fa-circle-xmark' , onPick:()=>handleRemove(true)});
    }
    if(isAdmin && answer.penaltyPoints!==null){
        actions.push({label:'Remove the penalty' , icon:'fa-solid fa-rotate-left' , onPick:()=>handleRemove(false)});
    }
    if(isCode){
        actions.push({label:'Penalty history' , icon:'fa-solid fa-clock-rotate-left' , onPick:()=>{dispatch(fetchPenaltyLogs({kind , id:answer.id , token}))}});
    }

    return(
        <div className="card">
            <div className="card-head">
                <div><p className="card-title">{name ?? examTypeOptions.find((option)=>option.value===answer.questionType)?.label}</p>{name && <p className="small-text">{examTypeOptions.find((option)=>option.value===answer.questionType)?.label}</p>}</div>
                <div className="flex items-center gap-[8px]">
                    {answer.points===null ? <Badge label="To mark" icon="fa-solid fa-hourglass-half" variant="badge-mustard"></Badge> : <Badge label={answer.maxMarks===undefined ? `${answer.points} ${answer.points===1 ? 'point' : 'points'}` : `${answer.points} of ${answer.maxMarks}`} icon="fa-solid fa-circle-check" variant="badge-slate"></Badge>}
                    {actions.length > 0 && <RowMenu title="Actions for this answer" actions={actions}></RowMenu>}
                </div>
            </div>
            <div className="card-body">
                <p className="card-title whitespace-pre-line wrap-anywhere">{answer.questionBody}</p>
                <AnswerView type={answer.questionType} answer={answer.answer} pickText={pickText} onFile={kind==='exam' ? handleFile : undefined}></AnswerView>
                <AnswerNotes answer={answer}></AnswerNotes>
                {run && <CodeResult run={run} isSql={settings.language==='sql'}></CodeResult>}
                {isByHand && !isClosed && <div><Button label={answer.points===null ? 'Mark answer' : 'Change marks'} icon="fa-solid fa-pen" variant={answer.points===null ? 'btn btn-small' : 'btn-quiet btn-small'} isDisabled={isBusy} onClick={()=>setOpenModal('mark')}></Button></div>}
                {isCode && !isCsv && <div><Button label="Run it here" icon="fa-solid fa-play" variant="btn-quiet btn-small" isLoading={runningKey===answer.id} onClick={handleRun}></Button></div>}
                {isCsv && <p className="small-text">This one runs on the question's own CSV file, so it cannot run here.</p>}
            </div>
            {openModal==='mark' && <MarkModal answer={answer} onClose={()=>setOpenModal('')}></MarkModal>}
            {(openModal==='suggest' || openModal==='apply') && <PenaltyModal kind={kind} answer={answer} isSuggestion={openModal==='suggest'} onClose={()=>setOpenModal('')}></PenaltyModal>}
        </div>
    )
}
