import {Link , useSearchParams} from 'react-router'
import {formatDate} from '../../utils/format.ts'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {FilterSelect} from '../../components/common/FilterSelect.tsx'
import {RecordList} from './RecordList.tsx'
import type {StudentExamRow , StudentPartProps , StudentQuizRow , StudentRecordRow , StudentSubmissionRow} from '../../interfaces/types.ts'

const tabs = [{id:'quizzes' , label:'Quizzes'} , {id:'exams' , label:'Exams'} , {id:'assignments' , label:'Assignments'}];
const columns = [{label:'Work' , width:'w-[48%]'} , {label:'Score' , width:'w-[14%]'} , {label:'Result' , width:'w-[20%]'} , {label:'Sent' , width:'w-[14%]'}];

export function StudentMarks({studentId} : StudentPartProps){
    const [searchParams , setSearchParams] = useSearchParams();
    const picked = searchParams.get('tab') ?? 'quizzes';
    const tab = tabs.some((item)=>item.id===picked) ? picked : 'quizzes';

    function renderQuiz(record:StudentRecordRow){
        const row = record as StudentQuizRow;
        return(
            <div key={row.attemptId} className="data-row">
                <div className="data-cell data-cell-wide w-[48%]"><Link to={`/quiz-attempts/${row.attemptId}`} className="card-title hover:underline">{row.quizTitle}</Link><p className="small-text">{row.courseTitle}</p></div>
                <div className="data-cell w-[14%]"><p className="label">{row.scorePercent===null ? '-' : `${row.scorePercent}%`}</p></div>
                <div className="data-cell w-[20%]"><StatusBadge status={row.isPassed ? 'passed' : 'failed'} isDot></StatusBadge></div>
                <div className="data-cell w-[14%]"><p className="small-text">{formatDate(row.submittedAt)}</p></div>
            </div>
        )
    }

    function renderExam(record:StudentRecordRow){
        const row = record as StudentExamRow;
        const isOut = row.status==='published';
        return(
            <div key={row.attemptId} className="data-row">
                <div className="data-cell data-cell-wide w-[48%]"><Link to={`/exam-attempts/${row.attemptId}`} className="card-title hover:underline">{row.examTitle}</Link><p className="small-text">{row.courseTitle}</p>{row.feedback.map((text , index)=><p key={index} className="caption wrap-anywhere">{text}</p>)}</div>
                <div className="data-cell w-[14%]"><p className="label">{row.scorePercent===null ? '-' : `${row.scorePercent}%`}</p></div>
                <div className="data-cell w-[20%]"><StatusBadge status={isOut ? (row.isPassed ? 'passed' : 'failed') : row.status} isDot></StatusBadge></div>
                <div className="data-cell w-[14%]"><p className="small-text">{formatDate(row.submittedAt)}</p></div>
            </div>
        )
    }

    function renderSubmission(record:StudentRecordRow){
        const row = record as StudentSubmissionRow;
        return(
            <div key={row.submissionId} className="data-row">
                <div className="data-cell data-cell-wide w-[48%]"><Link to={`/submissions/${row.submissionId}`} className="card-title hover:underline">{row.assignmentTitle}</Link><p className="small-text">{row.courseTitle}{row.isLate ? ' · sent late' : ''}</p>{row.feedback && <p className="caption wrap-anywhere">{row.feedback}</p>}</div>
                <div className="data-cell w-[14%]"><p className="label">{row.marks===null ? '-' : `${row.marks} / ${row.maxMarks}`}</p></div>
                <div className="data-cell w-[20%]"><StatusBadge status={row.status} isDot></StatusBadge></div>
                <div className="data-cell w-[14%]"><p className="small-text">{formatDate(row.submittedAt)}</p></div>
            </div>
        )
    }

    return(
        <section id="student-marks" className="flex flex-col gap-[16px]">
            <SectionHead title="Marks"><FilterSelect items={tabs} activeId={tab} onPick={(id)=>setSearchParams({tab:id})}></FilterSelect></SectionHead>
            {tab==='quizzes' && <RecordList key="quizzes" studentId={studentId} part="quiz-attempts" columns={columns} icon="fa-solid fa-list-check" emptyTitle="No Quiz Taken Yet">{renderQuiz}</RecordList>}
            {tab==='exams' && <RecordList key="exams" studentId={studentId} part="exam-attempts" columns={columns} icon="fa-solid fa-file-pen" emptyTitle="No Exam Taken Yet">{renderExam}</RecordList>}
            {tab==='assignments' && <RecordList key="assignments" studentId={studentId} part="submissions" columns={columns} icon="fa-solid fa-paperclip" emptyTitle="No Work Sent Yet">{renderSubmission}</RecordList>}
        </section>
    )
}
