import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {openExamFile} from '../../store/asyncThunk/examThunk.ts'
import {fetchMyCertificates} from '../../store/asyncThunk/certificateThunk.ts'
import {examExit , examStep} from '../../utils/examState.ts'
import {formatDay} from '../../utils/format.ts'
import {roundPercent} from '../../utils/workState.ts'
import {StudentResultCard} from '../../components/card/StudentResultCard.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {StatTile} from '../../components/common/StatTile.tsx'
import {ExamStart} from './ExamStart.tsx'
import {ExamTries} from './ExamTries.tsx'
import type {AnswerResult , ExamResultProps , StoredFile} from '../../interfaces/types.ts'

export function ExamResult({exam , attempt , courseId , openError , onOpen} : ExamResultProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const attempts = useSelector((state:RootState)=>state.studentExam.attempts);
    const certificate = useSelector((state:RootState)=>state.studentCertificate.items.find((item)=>item.courseId===courseId && !item.revokedAt));
    const [fileError , setFileError] = useState<{id:string; text:string}>({id:'' , text:''});
    const isOut = attempt.status==='published';
    const isPassed = attempt.isPassed===true;
    const results = attempt.results ?? [];
    const exit = examExit(courseId);
    const isTimeUp = !!attempt.submittedAt && new Date(attempt.deadlineAt).getTime() - new Date(attempt.submittedAt).getTime() < 5000;

    // a passed exam can be the last step before the certificate
    useEffect(()=>{
        if(!isPassed){
            return;
        }
        const request = dispatch(fetchMyCertificates({skip:0 , limit:50 , token}));
        return ()=>{
            request.abort();
        };
    },[isPassed , token])

    async function handleFile(id:string , file:StoredFile){
        setFileError({id:'' , text:''});
        try{
            await dispatch(openExamFile({id , file , token})).unwrap();
        }
        catch(err){
            setFileError({id , text:`The file did not open: ${typeof err==='string' ? err : 'check your connection'}.`});
        }
    }

    function pointsOf(result:AnswerResult){
        return result.points ?? 0;
    }

    function isRight(result:AnswerResult){
        return result.maxMarks ? pointsOf(result) >= result.maxMarks : pointsOf(result) > 0;
    }

    function renderNext(){
        if(isPassed && certificate){
            return <LinkButton to="/certificates" label="Get your certificate" icon="fa-solid fa-award" variant="btn btn-main"></LinkButton>
        }
        if(isOut && !isPassed && examStep(exam , attempts)==='open'){
            return <ExamStart exam={exam} courseId={courseId} onOpen={onOpen}></ExamStart>
        }
        return <LinkButton to={exit.to} label={exit.label} variant="btn btn-main"></LinkButton>
    }

    if(!isOut){
        return(
            <div className="student-page">
                <div className="flex flex-col items-start gap-[14px]">
                    <h1>Your Exam Is Handed In</h1>
                    {isTimeUp && <p className="label"><i className="fa-solid fa-clock"></i> The time was over, so your saved answers were handed in.</p>}
                    <p>{attempt.submittedAt && `Handed in on ${formatDay(attempt.submittedAt , true)}. `}Your teacher checks it now. You get a notification when the result is out.</p>
                    {renderNext()}
                </div>
                <ExamTries shownId={attempt.id} openError={openError} onOpen={onOpen}></ExamTries>
            </div>
        )
    }

    const rightCount = results.filter(isRight).length;
    const partCount = results.filter((result)=>!isRight(result) && pointsOf(result) > 0).length;
    const maxPoints = results.reduce((sum , result)=>sum + (result.maxMarks ?? 1) , 0);
    const tiles = [
        {icon:'fa-solid fa-bullseye' , value:`${roundPercent(attempt.scorePercent)}%` , label:`Score, ${attempt.passPercent}% to pass`},
        {icon:'fa-solid fa-check' , value:rightCount , label:'Correct'},
        ...(partCount > 0 ? [{icon:'fa-solid fa-circle-half-stroke' , value:partCount , label:'Partly right'}] : []),
        {icon:'fa-solid fa-xmark' , value:results.length - rightCount - partCount , label:'Incorrect'}
    ];

    return(
        <div className="student-page">
            <div className="flex flex-col gap-[20px]">
                <div>
                    <h1>{isPassed ? 'You Passed' : 'Not Passed This Time'}</h1>
                    <p className="mt-[6px]">{isPassed ? 'Well done. This exam is behind you.' : 'Look at the answers marked Incorrect below before your next step.'}{results.length > 0 && ` You got ${Math.round(results.reduce((sum , result)=>sum + pointsOf(result) , 0) * 10) / 10}\u00a0of\u00a0${maxPoints}\u00a0points.`}</p>
                </div>
                {renderNext()}
                <div className="tile-row lg:justify-start lg:gap-x-[2%]">{tiles.map((tile)=><div key={tile.label} className="w-[23%] max-lg:w-[48%] flex"><StatTile icon={tile.icon} value={tile.value} label={tile.label}></StatTile></div>)}</div>
            </div>
            {results.length > 0 &&
                <section id="exam-answers" className="flex flex-col gap-[14px]">
                    <ListHead title="Your Answers" count={`${results.length}\u00a0questions`} text="Correct ones are closed, tap one to open it."></ListHead>
                    {results.map((result , index)=><StudentResultCard key={result.answerId} result={result} number={index + 1} fileError={fileError.id===result.answerId ? fileError.text : ''} onFile={handleFile}></StudentResultCard>)}
                </section>
            }
            <ExamTries shownId={attempt.id} openError={openError} onOpen={onOpen}></ExamTries>
        </div>
    )
}
