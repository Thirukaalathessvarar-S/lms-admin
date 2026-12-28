import {useEffect} from 'react'
import {Link} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchPendingCourses} from '../../store/asyncThunk/courseThunk.ts'
import {fetchPendingReviews , fetchPendingRevisions} from '../../store/asyncThunk/reviewThunk.ts'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'

const SHOWN = 5;

export function WaitingForYou(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const course = useSelector((state:RootState)=>state.course);
    const revision = useSelector((state:RootState)=>state.revision);
    const review = useSelector((state:RootState)=>state.review);
    const loading = course.loading || revision.loading || review.loading;
    const error = course.error || revision.error || review.error;
    const groups = [
        {id:'courses' , title:'New courses' , icon:'fa-solid fa-book-open' , total:course.pendingTotal , rows:course.pending.map((item)=>({id:item.id , title:item.title , to:`/courses/${item.id}`}))},
        {id:'changes' , title:'Changes to live courses' , icon:'fa-solid fa-code-compare' , total:revision.pendingTotal , rows:revision.pending.map((item)=>({id:item.id , title:item.courseTitle , to:`/courses/${item.courseId}?tab=changes`}))},
        {id:'reviews' , title:'Student reviews' , icon:'fa-solid fa-star' , total:review.pendingTotal , rows:review.pending.map((item)=>({id:item.id , title:`${item.rating} of 5 from ${item.studentName}` , to:'/approvals?tab=reviews'}))}
    ];

    function loadAll(){
        const query = {skip:0 , limit:SHOWN , token};
        return [dispatch(fetchPendingCourses(query)) , dispatch(fetchPendingRevisions(query)) , dispatch(fetchPendingReviews(query))];
    }

    useEffect(()=>{
        const requests = loadAll();
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[token])

    return(
        <section id="waiting">
            <SectionHead title="Waiting for You"></SectionHead>
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={loadAll}></ErrorState>}
            {!loading && error==='' &&
                <div className="flex max-lg:flex-col justify-between items-start gap-y-[16px]">
                    {groups.map((group)=>(
                        <div key={group.id} className="fact-panel w-[32%] max-lg:w-[100%]">
                            <div className="flex items-center gap-[14px]"><span className="icon-box"><i className={group.icon}></i></span><div><p className="stat-number">{group.total}</p><p className="small-text">{group.title}</p></div></div>
                            {group.rows.length===0 && <p>All done, nothing waits.</p>}
                            {group.rows.slice(0 , SHOWN).map((row)=><Link key={row.id} to={row.to} className="link">{row.title}</Link>)}
                            {group.total > 0 && <Link to={`/approvals?tab=${group.id}`} className="btn-quiet btn-small self-start">Decide</Link>}
                        </div>
                    ))}
                </div>
            }
        </section>
    )
}
