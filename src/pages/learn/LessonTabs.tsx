import {useState} from 'react'
import {Tabs} from '../../components/common/Tabs.tsx'
import {LessonQuizzes} from './LessonQuizzes.tsx'
import {LessonQuestions} from './LessonQuestions.tsx'
import type {StudentLessonProps} from '../../interfaces/types.ts'

export function LessonTabs({lesson} : StudentLessonProps){
    const [tab , setTab] = useState<string>('notes');

    return(
        <div className="flex flex-col gap-[20px]">
            <Tabs items={[{id:'notes' , label:'Notes' , icon:'fa-solid fa-note-sticky'} , ...(lesson.transcript ? [{id:'transcript' , label:'Transcript' , icon:'fa-solid fa-align-left'}] : []) , {id:'quizzes' , label:'Quizzes' , icon:'fa-solid fa-list-check'} , {id:'questions' , label:'Questions' , icon:'fa-solid fa-comments'}]} activeId={tab} onPick={setTab}></Tabs>
            {tab==='notes' && <p className="whitespace-pre-line wrap-anywhere body-text">{lesson.notes || 'No notes for this lesson.'}</p>}
            {tab==='transcript' && <p className="whitespace-pre-line wrap-anywhere body-text">{lesson.transcript}</p>}
            {tab==='quizzes' && <LessonQuizzes lesson={lesson}></LessonQuizzes>}
            {tab==='questions' && <LessonQuestions lesson={lesson}></LessonQuestions>}
        </div>
    )
}
