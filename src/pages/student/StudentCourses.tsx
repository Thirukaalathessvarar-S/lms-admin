import {Link} from 'react-router'
import {formatDate} from '../../utils/format.ts'
import {ProgressBar} from '../../components/common/ProgressBar.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {RecordList} from './RecordList.tsx'
import type {StudentCourseRow , StudentPartProps , StudentRecordRow} from '../../interfaces/types.ts'

const columns = [{label:'Course' , width:'w-[34%]'} , {label:'Progress' , width:'w-[24%]'} , {label:'Status' , width:'w-[16%]'} , {label:'Joined' , width:'w-[12%]'} , {label:'Last opened' , width:'w-[12%]'}];

export function StudentCourses({studentId} : StudentPartProps){
    function renderRow(record:StudentRecordRow){
        const row = record as StudentCourseRow;
        return(
            <div key={row.enrollmentId} className="data-row">
                <div className="data-cell w-[34%]"><Link to={`/courses/${row.courseId}`} className="card-title hover:underline">{row.courseTitle}</Link>{row.isInactive && row.status==='active' && <p className="caption">Not opened lately</p>}</div>
                <div className="data-cell data-cell-wide w-[24%]"><ProgressBar percent={row.progressPercent}></ProgressBar></div>
                <div className="data-cell w-[16%]"><StatusBadge status={row.status} isDot></StatusBadge></div>
                <div className="data-cell w-[12%]"><p className="small-text"><span className="lg:hidden">Joined </span>{formatDate(row.enrolledAt)}</p></div>
                <div className="data-cell w-[12%]"><p className="small-text"><span className="lg:hidden">Last opened </span>{formatDate(row.lastAccessedAt)}</p></div>
            </div>
        )
    }

    return(
        <section id="student-courses">
            <SectionHead title="Courses"></SectionHead>
            <RecordList studentId={studentId} part="courses" columns={columns} icon="fa-solid fa-book-open" emptyTitle="No Courses Yet">{renderRow}</RecordList>
        </section>
    )
}
