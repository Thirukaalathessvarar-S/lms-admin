import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchMyCourses} from '../../store/asyncThunk/courseThunk.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {glue} from '../../utils/format.ts'
import {openCourses} from '../../utils/openCourses.ts'
import {CourseCover} from '../../components/common/CourseCover.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'

const SHORT_LIST = 5;

// drafts and courses an admin sent back
export function OpenCourses(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {mine , loading , error} = useSelector((state:RootState)=>state.course);
    const marking = useSelector((state:RootState)=>state.dashboard.summary?.marking);
    const hasMarking = marking!==undefined && marking.examAttempts + marking.submissions > 0;
    const open = openCourses(mine);

    if(loading || (error==='' && open.length===0)){
        return null;
    }
    return(
        <section id="open-courses" className="flex flex-col gap-[20px]">
            <ListHead title="Courses to Finish" count={open.length > 0 ? glue(`${open.length} open`) : undefined}></ListHead>
            {error!=='' && <FailNote message="Your open courses did not load." onRetry={()=>dispatch(fetchMyCourses({skip:0 , limit:50 , token}))}></FailNote>}
            {error==='' &&
                <div className="work-list">
                    {open.slice(0 , SHORT_LIST).map((course , index)=>(
                        <div key={course.id} className="list-row">
                            <div className="thumb w-[14%] max-md:w-[24%]"><CourseCover title={course.title} category={course.category} url={course.thumbnailUrl} isPlain={true}></CourseCover></div>
                            <div className="list-body">
                                <div className="list-text">
                                    <p title={course.title} className="card-title line-clamp-2 wrap-anywhere">{course.title}</p>
                                    <StatusBadge status={course.status}></StatusBadge>
                                    {course.reviewNote && <p className="small-text line-clamp-2 wrap-anywhere">An admin wrote: {course.reviewNote}</p>}
                                </div>
                                <div className="list-action"><LinkButton to={`/courses/${course.id}`} label={`${course.status==='draft' ? 'Continue' : 'Fix'}: ${shortTitle(course.title)}`} variant={index===0 && !hasMarking ? 'btn' : 'btn-line'}></LinkButton></div>
                            </div>
                        </div>
                    ))}
                    {open.length > SHORT_LIST && <div><LinkButton to="/courses" label={`See all ${open.length} on the Courses page`} variant="tap-link"></LinkButton></div>}
                </div>
            }
        </section>
    )
}
