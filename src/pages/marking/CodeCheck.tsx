import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchSampleDatabases} from '../../store/asyncThunk/codeThunk.ts'
import {fetchCodeAnswers} from '../../store/asyncThunk/markingThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useListPlace from '../../hooks/UseListPlace.ts'
import {answerAsks} from '../../constants/courseAsks.ts'
import {codeSelectionOptions} from '../../constants/menuProps.ts'
import {countWord , studentName} from '../../utils/format.ts'
import {ReviewAnswerCard} from '../../components/card/ReviewAnswerCard.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Select} from '../../components/common/Select.tsx'
import {AnswerAsk} from './AnswerAsk.tsx'
import {RerunPanel} from './RerunPanel.tsx'
import type {CodeCheckProps , CodeSelection} from '../../interfaces/types.ts'

const places = [{name:'code' , values:codeSelectionOptions.map((option)=>option.value)}];

// code answers to read , flag and penalise , and for exams the second run before results go out
export function CodeCheck({kind , id} : CodeCheckProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {answers , toRerun , loading , error} = useSelector((state:RootState)=>state.marking);
    const {readPlace , setPlace} = useListPlace(places);
    const selection = (readPlace('code') || 'random') as CodeSelection;
    const query = {kind , id , selection , token};
    const isReady = !loading && error==='';
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , item)=>answerAsks.includes(name) && answers.some((answer)=>answer.id===item));

    useEffect(()=>{
        const request = dispatch(fetchCodeAnswers(query));
        return ()=>{
            request.abort();
        };
    },[kind , id , selection , token])

    useEffect(()=>{
        const request = dispatch(fetchSampleDatabases(token));
        return ()=>{
            request.abort();
        };
    },[token])

    return(
        <section id="code-check" className="flex flex-col gap-[24px] max-sm:gap-[14px]">
            <ListHead isTab={true} title="Code Answers" count={isReady && answers.length > 0 ? countWord(answers.length , 'answer') : undefined} text="Read them, run them, and flag one that needs a closer look.">{kind==='exam' && answers.length > 0 && toRerun.length > 0 && <div className="hidden max-sm:block"><Button label={`${toRerun.length} to run again`} icon="fa-solid fa-arrow-down" variant="tap-link" onClick={()=>document.getElementById('second-run')?.scrollIntoView()}></Button></div>}</ListHead>
            {kind==='exam' && <div id="second-run" className="flex flex-col max-sm:order-last"><RerunPanel examId={id} onDone={()=>dispatch(fetchCodeAnswers(query))}></RerunPanel></div>}
            <div className="w-[30%] max-md:w-[60%] max-sm:w-[100%]"><Select key={selection} name="codeSelection" options={codeSelectionOptions.map((option)=>option.value===selection ? {...option , label:`Show: ${option.label.charAt(0).toLowerCase()}${option.label.slice(1)}`} : option)} defaultValue={selection} onChange={(value)=>setPlace('code' , value)}></Select></div>
            {loading && <Loader kind="list" count={3}></Loader>}
            {!loading && error!=='' && <FailNote message="The code answers did not load." onRetry={()=>dispatch(fetchCodeAnswers(query))}></FailNote>}
            {isReady && answers.length===0 && selection!=='random' && <div className="flex flex-col items-start gap-[8px]"><p>{selection==='flagged' ? 'No answer is flagged.' : 'No answer passed every test yet.'}</p><Button label="Show a few at random" icon="fa-solid fa-rotate-left" variant="tap-link" onClick={()=>setPlace('code' , '')}></Button></div>}
            {isReady && answers.length===0 && selection==='random' && <EmptyState icon="fa-solid fa-code" title="No Code Answers Yet" text={`They show here once students answer a code question of this ${kind}.`}></EmptyState>}
            {isReady && answers.length > 0 &&
                <div className="flex flex-wrap justify-between items-start gap-y-[20px]">
                    {answers.map((answer)=><div key={answer.id} className="w-[48.5%] max-lg:w-[100%]"><ReviewAnswerCard kind={kind} answer={answer} name={studentName(names , answer.studentId)} onAsk={openAsk}></ReviewAnswerCard></div>)}
                </div>
            }
            <AnswerAsk key={`${ask}-${askItem}`} kind={kind} ask={ask} answer={answers.find((answer)=>answer.id===askItem)} onClose={closeAsk}></AnswerAsk>
        </section>
    )
}
