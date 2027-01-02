import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {runCode} from '../../store/asyncThunk/codeThunk.ts'
import {fetchPenaltyLogs , flagAnswer , openExamAnswerFile , removePenalty} from '../../store/asyncThunk/markingThunk.ts'
import {examTypeOptions} from '../../constants/menuProps.ts'
import useAction from '../../hooks/UseAction.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {failLine} from '../../utils/failLine.ts'
import {glue} from '../../utils/format.ts'
import {hasRole} from '../../utils/roles.ts'
import {AnswerView} from '../form/AnswerView.tsx'
import {CodeResult} from '../form/CodeResult.tsx'
import {Badge} from '../common/Badge.tsx'
import {Button} from '../common/Button.tsx'
import {FailNote} from '../common/FailNote.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {AnswerNotes} from './AnswerNotes.tsx'
import type {MenuAction , ReviewAnswerCardProps , StoredFile} from '../../interfaces/types.ts'

// one answer as the staff see it : a teacher flags and suggests , an admin applies or removes a penalty
export function ReviewAnswerCard({kind , answer , name , number , pickText , isClosed , onAsk} : ReviewAnswerCardProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {busyId , failId , failText , runAction} = useAction();
    const {runs} = useSelector((state:RootState)=>state.code);
    const token = accessToken ?? '';
    const isAdmin = hasRole(user?.role , 'admin');
    const isCode = answer.questionType==='code';
    const isByHand = answer.questionType==='essay' || answer.questionType==='file_upload';
    const settings = answer.questionSettings;
    const isCsv = isCode && !!settings.csvFile;
    const run = runs[answer.id];
    const typeLabel = examTypeOptions.find((option)=>option.value===answer.questionType)?.label;
    const who = number ? `answer ${number}` : shortTitle(name ?? 'this answer');
    const points = answer.points ?? 0;
    const pointsText = glue(answer.maxMarks===undefined ? `${points} ${points===1 ? 'point' : 'points'}` : `${points} of ${answer.maxMarks}`);
    const isRight = answer.maxMarks===undefined ? points > 0 : points >= answer.maxMarks;

    async function handleFlag(){
        try{
            await dispatch(flagAnswer({kind , id:answer.id , isFlagged:!answer.isFlagged , token})).unwrap();
            toast.success(answer.isFlagged ? 'flag taken off' : 'answer flagged');
            return '';
        }
        catch(err){
            return failLine('The flag is not saved' , err , `More for ${who}`);
        }
    }

    async function handleRemove(isSuggestion:boolean){
        try{
            await dispatch(removePenalty({kind , id:answer.id , isSuggestion , token})).unwrap();
            toast.success(isSuggestion ? 'suggestion turned down' : 'penalty removed');
            return '';
        }
        catch(err){
            return failLine('The penalty is not changed' , err , `More for ${who}`);
        }
    }

    async function handleHistory(){
        try{
            await dispatch(fetchPenaltyLogs({kind , id:answer.id , token})).unwrap();
            return '';
        }
        catch(err){
            return failLine('The penalty history did not load' , err , `More for ${who}`);
        }
    }

    async function handleRun(){
        try{
            await dispatch(runCode({key:answer.id , language:settings.language ?? 'python' , code:answer.answer?.code ?? '' , testCases:settings.testCases , sampleDatabase:settings.sampleDatabase , expectedRows:settings.expectedRows , isOrderImportant:settings.isOrderImportant})).unwrap();
            return '';
        }
        catch(err){
            return failLine('The code did not run' , err , `Run ${who}`);
        }
    }

    async function handleFile(file:StoredFile){
        try{
            await dispatch(openExamAnswerFile({id:answer.id , file , token})).unwrap();
            return '';
        }
        catch(err){
            return failLine('The file did not open' , err , `Open ${shortTitle(file.name)}`);
        }
    }

    const actions: MenuAction[] = [];
    if(kind==='exam' && !isByHand && !isClosed){
        actions.push({label:'Write feedback' , icon:'fa-solid fa-comment-dots' , onPick:()=>onAsk('mark' , answer.id)});
    }
    if(isCode && !isClosed){
        actions.push({label:answer.isFlagged ? 'Take the flag off' : 'Flag this answer' , icon:'fa-solid fa-flag' , onPick:()=>runAction('save' , handleFlag)});
    }
    if(answer.isFlagged && !isAdmin){
        actions.push({label:'Suggest a penalty' , icon:'fa-solid fa-scale-balanced' , onPick:()=>onAsk('suggest' , answer.id)});
    }
    if(isAdmin && answer.isFlagged){
        actions.push({label:answer.penaltyPoints===null ? 'Apply a penalty' : 'Change the penalty' , icon:'fa-solid fa-scale-balanced' , onPick:()=>onAsk('apply' , answer.id)});
    }
    if(isAdmin && answer.suggestedById!==null){
        actions.push({label:'Turn the suggestion down' , icon:'fa-solid fa-circle-xmark' , onPick:()=>runAction('save' , ()=>handleRemove(true))});
    }
    if(isAdmin && answer.penaltyPoints!==null){
        actions.push({label:'Remove the penalty' , icon:'fa-solid fa-rotate-left' , onPick:()=>runAction('save' , ()=>handleRemove(false))});
    }
    if(isCode){
        actions.push({label:'Penalty history' , icon:'fa-solid fa-clock-rotate-left' , onPick:()=>runAction('save' , handleHistory)});
    }

    const hasActions = (isByHand && !isClosed) || (isCode && !isCsv) || actions.length > 0;

    return(
        <div className={number ? 'card' : 'card card-listed'}>
            <div className="card-head">
                <div><p className="card-title wrap-anywhere">{name ?? `Answer ${number}`}</p><p className="small-text">{typeLabel}</p></div>
                {answer.points===null ? <Badge label="To mark" icon="fa-solid fa-hourglass-half" variant="badge-mustard"></Badge> : <Badge label={pointsText} icon={isRight ? 'fa-solid fa-circle-check' : points > 0 ? 'fa-solid fa-circle-half-stroke' : 'fa-solid fa-circle-xmark'} variant={isRight ? 'badge-green' : points > 0 ? 'badge-slate' : 'badge-dark badge-bad'}></Badge>}
            </div>
            <div className="card-body">
                <p className="card-title whitespace-pre-line wrap-anywhere">{answer.questionBody}</p>
                <div className="flex flex-col gap-[4px]"><p className="label">Student's answer</p><AnswerView type={answer.questionType} answer={answer.answer} pickText={pickText} onFile={kind==='exam' ? (file)=>runAction('file' , ()=>handleFile(file)) : undefined}></AnswerView></div>
                <AnswerNotes answer={answer}></AnswerNotes>
                {run && <div className="card-first"><CodeResult run={run} isSql={settings.language==='sql'}></CodeResult></div>}
                {isCsv && <p className="small-text">This one runs on the question's own CSV file, so it cannot run here.</p>}
                {failId!=='' && <div className="card-first"><FailNote message={failText}></FailNote></div>}
                {hasActions && <div className="card-first flex flex-wrap items-center gap-x-[20px] gap-y-[6px]">
                    {isByHand && !isClosed && <Button label={answer.points===null ? `Mark ${who}` : `Change marks of ${who}`} icon="fa-solid fa-pen" variant={answer.points===null ? 'btn' : 'btn-line'} onClick={()=>onAsk('mark' , answer.id)}></Button>}
                    {isCode && !isCsv && <Button label={`Run ${who}`} icon="fa-solid fa-play" variant="btn-line" isLoading={busyId==='run'} onClick={()=>runAction('run' , handleRun)}></Button>}
                    <RowMenu title={`More for ${name ?? who}`} label={`More for ${who}`} actions={actions}></RowMenu>
                </div>}
            </div>
        </div>
    )
}
