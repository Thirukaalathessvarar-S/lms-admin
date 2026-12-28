import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchMyCourses} from '../../store/asyncThunk/courseThunk.ts'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'

export function NeedsAction(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {mine , loading , error} = useSelector((state:RootState)=>state.course);
    const query = {skip:0 , limit:50 , token};
    // sent back ones first , a teacher waits for nobody there
    const open = [...mine.filter((course)=>course.status==='changes_requested' || course.status==='rejected') , ...mine.filter((course)=>course.status==='draft')];

    useEffect(()=>{
        const request = dispatch(fetchMyCourses(query));
        return ()=>{
            request.abort();
        };
    },[token])

    return(
        <section id="needs-action">
            <SectionHead title="Needs Your Action"></SectionHead>
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchMyCourses(query))}></ErrorState>}
            {!loading && error==='' && mine.length===0 && <EmptyState icon="fa-solid fa-seedling" title="Create Your First Course" text="Start with a title. Lessons, quizzes and exams come after."></EmptyState>}
            {!loading && error==='' && mine.length > 0 &&
                <div className="flex flex-col gap-[10px]">
                    {open.length===0 && <div className="row-card"><p>All done, nothing waits. New work to mark shows up in the news.</p></div>}
                    {open.slice(0 , 5).map((course)=>(
                        <div key={course.id} className="row-card">
                            <div className="w-[66%] max-sm:w-[100%] flex flex-col items-start gap-[6px]">
                                <p className="card-title">{course.title}</p>
                                <StatusBadge status={course.status}></StatusBadge>
                                {course.reviewNote && <p className="line-clamp-2 wrap-anywhere">"{course.reviewNote}"</p>}
                            </div>
                            <LinkButton to={`/courses/${course.id}`} label={course.status==='draft' ? 'Continue' : 'Fix it'} variant="btn-secondary btn-small"></LinkButton>
                        </div>
                    ))}
                </div>
            }
        </section>
    )
}
