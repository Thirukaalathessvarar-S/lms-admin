import {useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {startQuiz} from '../../store/asyncThunk/quizThunk.ts'
import {formatLength} from '../../utils/format.ts'
import {roundPercent} from '../../utils/workState.ts'
import {Badge} from '../../components/common/Badge.tsx'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {KeyFacts} from '../../components/common/KeyFacts.tsx'
import {QuizTries} from './QuizTries.tsx'
import type {QuizIntroProps} from '../../interfaces/types.ts'

export function QuizIntro({quiz , lessonTitle , onOpen} : QuizIntroProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {attempts , saving} = useSelector((state:RootState)=>state.studentQuiz);
    const [startError , setStartError] = useState<string>('');
    const isOpen = attempts.some((attempt)=>attempt.status==='in_progress');
    const passed = attempts.find((attempt)=>attempt.isPassed);

    async function handleStart(){
        setStartError('');
        try{
            await dispatch(startQuiz({id:quiz.id , token})).unwrap();
            window.scrollTo(0 , 0);
        }
        catch(err){
            setStartError(`The quiz did not start: ${typeof err==='string' ? err : 'check your connection'}.`);
        }
    }

    // where the student stands , in one line over the button
    function stateText(){
        if(isOpen){
            return 'Your try is still open. Go on where you stopped.';
        }
        if(passed){
            return 'You can try again to practise.';
        }
        if(attempts.length > 0){
            return 'Not passed yet. Look at your last try below, then try again.';
        }
        return 'Start when you are ready. The right answers show at the end.';
    }

    return(
        <div className="student-page">
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600} className="w-[60%] max-lg:w-[100%] flex flex-col gap-[16px]">
                    <div>{lessonTitle!=='' && <p className="eyebrow">{lessonTitle}</p>}<h1>{quiz.title}</h1></div>
                    <div className="flex flex-wrap items-center gap-[8px]">
                        <Badge label={quiz.type==='practice' ? 'Practice quiz' : 'Quiz'} icon={quiz.type==='practice' ? 'fa-solid fa-dumbbell' : 'fa-solid fa-circle-question'} variant="badge-slate"></Badge>
                        {quiz.isRequired && <Badge label="Required for the course" icon="fa-solid fa-flag" variant="badge-mustard"></Badge>}
                    </div>
                    {quiz.isRequired && <p className="body-text">You need to pass this quiz to finish the course.</p>}
                </div>
                <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1600} className="w-[36%] max-lg:w-[100%] buy-card">
                    {passed && !isOpen && <p className="good-text"><i className="fa-solid fa-circle-check mt-[4px]"></i>Passed, {roundPercent(passed.scorePercent)}%</p>}
                    <p>{stateText()}</p>
                    <div><Button label={isOpen ? 'Continue' : attempts.length > 0 ? 'Try again' : 'Start the quiz'} icon={isOpen ? 'fa-solid fa-play' : attempts.length > 0 ? 'fa-solid fa-rotate-right' : 'fa-solid fa-play'} variant="btn btn-main" isLoading={saving} onClick={handleStart}></Button></div>
                    <FailNote message={startError} onRetry={handleStart}></FailNote>
                    <KeyFacts facts={[
                        {icon:'fa-solid fa-bullseye' , label:'To pass' , value:`${quiz.passPercent}%`},
                        {icon:'fa-solid fa-clock' , label:'Time' , value:quiz.timeLimitSeconds ? formatLength(quiz.timeLimitSeconds) : 'No limit'},
                        {icon:'fa-solid fa-repeat' , label:'Tries' , value:'As many as you like'}
                    ]}></KeyFacts>
                </div>
            </div>
            <QuizTries shownId="" onOpen={onOpen}></QuizTries>
        </div>
    )
}
