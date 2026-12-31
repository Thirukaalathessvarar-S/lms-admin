import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchMaterials} from '../../store/asyncThunk/materialThunk.ts'
import {LessonMaterials} from './LessonMaterials.tsx'
import {Tabs} from '../../components/common/Tabs.tsx'
import {Select} from '../../components/common/Select.tsx'
import {LessonQuizzes} from './LessonQuizzes.tsx'
import {LessonQuestions} from './LessonQuestions.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Button} from '../../components/common/Button.tsx'
import type {StudentLessonProps} from '../../interfaces/types.ts'

export function LessonTabs({lesson} : StudentLessonProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const hasFiles = useSelector((state:RootState)=>state.material.items.length > 0);
    const [tab , setTab] = useState<string>('notes');
    const tabs = [{id:'notes' , label:'Notes' , icon:'fa-solid fa-note-sticky'} , ...(lesson.transcript ? [{id:'transcript' , label:'Transcript' , icon:'fa-solid fa-align-left'}] : []) , ...(hasFiles ? [{id:'files' , label:'Files' , icon:'fa-solid fa-folder-open'}] : []) , {id:'quizzes' , label:'Quizzes' , icon:'fa-solid fa-list-check'} , {id:'questions' , label:'Questions' , icon:'fa-solid fa-comments'}];

    useEffect(()=>{
        const request = dispatch(fetchMaterials({id:lesson.id , token}));
        return ()=>{
            request.abort();
        };
    },[lesson.id , token])

    return(
        <div className="flex flex-col gap-[20px]">
            <div className="max-sm:hidden"><Tabs items={tabs} activeId={tab} onPick={setTab}></Tabs></div>
            <div key={tab} className="hidden max-sm:block w-[60%]"><Select label={`Show, ${tabs.length}\u00a0parts`} name="lesson-part" options={tabs.map((item)=>({value:item.id , label:item.label}))} defaultValue={tab} onChange={setTab}></Select></div>
            {tab==='notes' && lesson.notes && <p className="whitespace-pre-line wrap-anywhere body-text">{lesson.notes}</p>}
            {tab==='notes' && !lesson.notes && <EmptyState icon="fa-solid fa-note-sticky" title="No Notes Yet" text="Your teacher's notes for this lesson show here."><Button label="Ask a question" variant="btn-line" onClick={()=>setTab('questions')}></Button></EmptyState>}
            {tab==='transcript' && <p className="whitespace-pre-line wrap-anywhere body-text">{lesson.transcript}</p>}
            {tab==='files' && <LessonMaterials></LessonMaterials>}
            {tab==='quizzes' && <LessonQuizzes lesson={lesson}></LessonQuizzes>}
            {tab==='questions' && <LessonQuestions lesson={lesson}></LessonQuestions>}
        </div>
    )
}
