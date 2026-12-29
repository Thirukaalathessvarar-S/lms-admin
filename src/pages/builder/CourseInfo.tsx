import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {formatDate , formatLength , levelWord} from '../../utils/format.ts'
import {Panel} from '../../components/common/Panel.tsx'
import {InfoRows} from '../../components/common/InfoRows.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

export function CourseInfo({course} : CourseTabProps){
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const seconds = lessons.reduce((total , lesson)=>total + (lesson.durationSeconds ?? 0) , 0);
    const links = [{to:'live' , label:'Live classes'} , {to:'quizzes' , label:'Quizzes'} , {to:'assignments' , label:'Assignments'} , {to:'students' , label:'Students'}];

    return(
        <Panel title="Course Information">
            <InfoRows rows={[{label:'Category' , value:course.category} , {label:'Level' , value:levelWord(course.level)} , {label:'Video length' , value:formatLength(seconds)} , {label:'Created' , value:formatDate(course.createdAt)}]}></InfoRows>
            <ul className="flex flex-wrap gap-x-[16px] gap-y-[6px]">
                {links.map((link)=><li key={link.to}><Link to={`/courses/${course.id}?tab=${link.to}`} className="small-text link">{link.label}</Link></li>)}
            </ul>
        </Panel>
    )
}
