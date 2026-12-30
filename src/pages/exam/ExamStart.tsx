import {useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {startExam} from '../../store/asyncThunk/examThunk.ts'
import {examExit , examStep , retryTime} from '../../utils/examState.ts'
import {formatDay , formatLength , readableDates} from '../../utils/format.ts'
import {roundPercent} from '../../utils/workState.ts'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import type {ExamStartProps} from '../../interfaces/types.ts'

// where the student stands with the exam and the one button that goes with it
export function ExamStart({exam , courseId , onOpen} : ExamStartProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {attempts , saving} = useSelector((state:RootState)=>state.studentExam);
    const [isAsking , setAsking] = useState<boolean>(false);
    const [startError , setStartError] = useState<string>('');
    const step = examStep(exam , attempts);
    const exit = examExit(courseId);
    const shown = attempts.find((attempt)=>attempt.isPassed) ?? attempts[0];

    const texts : {[step:string]:string} = {
        running:'Your try is still running, and so is its clock.',
        checking:'Your last try is handed in. Your teacher checks it now, and you get a notification when the result is out.',
        waiting:`Your next try opens on ${formatDay(retryTime(exam , attempts[0]) , true)}.`,
        closed:`This exam closed on ${formatDay(exam.closesAt ?? '' , true)}.`,
        scheduled:`This exam opens on ${formatDay(exam.opensAt ?? '' , true)}.`,
        not_open:exam.mode==='batch' && !exam.opensAt ? 'It opens when all lessons and required work are done and your batch has a time for it.' : 'It opens when all lessons and required work are done. Work you handed in counts once your teacher has marked it.',
        open:exam.closesAt ? `Open until ${formatDay(exam.closesAt , true)}.` : 'Open now. Start when you are ready.'
    };

    async function handleStart(){
        setStartError('');
        try{
            await dispatch(startExam({id:exam.id , token})).unwrap();
            window.scrollTo(0 , 0);
        }
        catch(err){
            setStartError(`The exam did not start: ${readableDates(typeof err==='string' ? err : 'check your connection')}.`);
        }
    }

    function renderButton(){
        if((step==='passed' || step==='used_up') && shown){
            return <Button label="See your result" icon="fa-solid fa-square-poll-vertical" variant="btn btn-main" onClick={()=>onOpen(shown.id)}></Button>
        }
        if(step==='running'){
            return <Button label="Continue" icon="fa-solid fa-play" variant="btn btn-main" onClick={()=>onOpen(attempts[0].id)}></Button>
        }
        if(step==='open'){
            return <Button label={attempts.length > 0 ? 'Retake the exam' : 'Start the exam'} icon={attempts.length > 0 ? 'fa-solid fa-rotate-right' : 'fa-solid fa-play'} variant="btn btn-main" isLoading={saving} onClick={()=>setAsking(true)}></Button>
        }
        return <LinkButton to={exit.to} label={exit.label} variant="btn btn-main"></LinkButton>
    }

    return(
        <div className="flex flex-col items-start gap-[12px]">
            {step==='passed' && <p className="good-text"><i className="fa-solid fa-circle-check mt-[4px]"></i>Passed, {roundPercent(shown.scorePercent)}%</p>}
            {step==='used_up' && <p className="fail-text"><i className="fa-solid fa-xmark mt-[4px]"></i>Not passed, {roundPercent(shown.scorePercent)}%. No tries left.</p>}
            {texts[step] && <p>{texts[step]}</p>}
            {renderButton()}
            <FailNote message={startError} onRetry={handleStart}></FailNote>
            {isAsking && <ConfirmModal icon="fa-stopwatch" title="Start the Exam?" text={`You have ${formatLength(exam.timeLimitSeconds)}. The clock does not stop when you leave the page.`} label="Start" variant="btn btn-main" action={handleStart} onClose={()=>setAsking(false)}></ConfirmModal>}
        </div>
    )
}
