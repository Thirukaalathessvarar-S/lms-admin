import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {courseStatusOptions} from '../../constants/menuProps.ts'
import {hasRole} from '../../utils/roles.ts'
import {Panel} from '../../components/common/Panel.tsx'
import {CountLink} from '../../components/common/CountLink.tsx'
import {InfoRows} from '../../components/common/InfoRows.tsx'
import {Rating} from '../../components/common/Rating.tsx'
import type {CourseAsideProps} from '../../interfaces/types.ts'

const TOP_SHOWN = 3;

export function CourseAside({courses} : CourseAsideProps){
    const user = useSelector((state:RootState)=>state.auth.user);
    const waiting = useSelector((state:RootState)=>state.course.waiting);
    const isAdmin = hasRole(user?.role , 'admin');
    const counts = courseStatusOptions.map((option)=>({label:option.label , value:courses.filter((course)=>course.status===option.value).length})).filter((row)=>row.value > 0);
    const top = courses.filter((course)=>course.ratingCount > 0).sort((first , second)=>second.ratingAverage - first.ratingAverage).slice(0 , TOP_SHOWN);

    return(
        <aside className="w-[28%] max-lg:w-[100%] flex flex-col gap-[20px]">
            {isAdmin &&
                <Panel title="Waiting for You">
                    <CountLink to="/approvals?tab=courses" label="New courses" count={waiting.courses}></CountLink>
                    <CountLink to="/approvals?tab=changes" label="Changes" count={waiting.changes}></CountLink>
                    <CountLink to="/approvals?tab=reviews" label="Reviews" count={waiting.reviews}></CountLink>
                </Panel>
            }
            {!isAdmin && counts.length > 0 && <Panel title="By Status"><InfoRows rows={counts}></InfoRows></Panel>}
            {top.length > 0 &&
                <Panel title="Top Rated" text="From the courses on this page">
                    {top.map((course)=>(
                        <div key={course.id} className="flex flex-col gap-[2px]">
                            <Link to={`/courses/${course.id}`} className="label link">{course.title}</Link>
                            <Rating average={course.ratingAverage} count={course.ratingCount}></Rating>
                        </div>
                    ))}
                </Panel>
            }
        </aside>
    )
}
