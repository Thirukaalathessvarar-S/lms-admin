import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {cancelEnrollment , fetchEnrolledCourses , fetchMyEnrollments} from '../store/asyncThunk/enrollmentThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {EnrolledCard} from '../components/card/EnrolledCard.tsx'
import {ConfirmModal} from '../components/modal/ConfirmModal.tsx'
import {FilterSelect} from '../components/common/FilterSelect.tsx'
import {Tabs} from '../components/common/Tabs.tsx'
import {countWord} from '../utils/format.ts'
import {Pagination} from '../components/common/Pagination.tsx'
import {Button} from '../components/common/Button.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import type {StudentEnrollment} from '../interfaces/types.ts'

const PAGE_SIZE = 12;

export function MyCourses(){
    usePageTitle('My Courses');
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , courses , loading , error} = useSelector((state:RootState)=>state.studentEnrollment);
    const [tab , setTab] = useState<string>('all');
    const [leaving , setLeaving] = useState<StudentEnrollment | null>(null);
    const page = Math.max(1 , Number(searchParams.get('page')) || 1);
    const query = {skip:(page - 1) * PAGE_SIZE , limit:PAGE_SIZE , token};
    const idList = items.map((item)=>item.courseId).join(',');

    // the api has no status filter , the filter sorts what is on this page
    const groups: {[id:string]:StudentEnrollment[]} = {
        all:items,
        active:items.filter((item)=>item.status==='active'),
        completed:items.filter((item)=>item.status==='completed'),
        ended:items.filter((item)=>item.status==='cancelled' || item.status==='expired')
    };
    const shown = groups[tab];

    useEffect(()=>{
        const request = dispatch(fetchMyEnrollments(query));
        return ()=>{
            request.abort();
        };
    },[page , token])

    useEffect(()=>{
        if(loading || idList===''){
            return;
        }
        const request = dispatch(fetchEnrolledCourses({ids:idList.split(',') , token}));
        return ()=>{
            request.abort();
        };
    },[idList , loading , token])

    // counts the same courses as the list under it
    function friendlyLine(){
        if(loading || error!=='' || total===0){
            return 'Every course you join, with your progress.';
        }
        if(groups.active.length===0){
            return 'Nothing open right now. Find your next course when you are ready.';
        }
        return `${groups.active.length} active, ${groups.completed.length} completed. Pick up where you left off.`;
    }

    async function handleLeave(enrollment:StudentEnrollment){
        try{
            await dispatch(cancelEnrollment({id:enrollment.id , token})).unwrap();
            toast.success('you have left the course');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not leave the course');
        }
    }

    const filters = [{id:'all' , label:'All' , count:groups.all.length} , {id:'active' , label:'Active' , count:groups.active.length} , {id:'completed' , label:'Completed' , count:groups.completed.length} , {id:'ended' , label:'Ended' , count:groups.ended.length}];
    const mainId = shown.find((item)=>item.status==='active')?.id ?? '';

    return(
        <section id="my-courses" className="flex flex-col gap-[28px] max-sm:gap-[20px]">
            <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600}>
                <div className="flex flex-wrap items-center gap-[10px]"><h1>My Courses</h1>{!loading && error==='' && total > 0 && <span className="count-pill">{countWord(total , 'course')}</span>}</div>
                <p className="mt-[4px]">{friendlyLine()}</p>
            </div>
            {(loading || error!=='') && <div><LinkButton to="/courses" label="Browse courses" icon="fa-solid fa-compass" variant="btn-line"></LinkButton></div>}
            {loading && <Loader kind="cards" count={6}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchMyEnrollments(query))}></ErrorState>}
            {!loading && error==='' && total===0 && <EmptyState icon="fa-solid fa-book-open" title="No Course Yet" text="The courses you join show up here with your progress."><LinkButton to="/courses" label="Browse courses" variant="btn btn-main"></LinkButton></EmptyState>}
            {!loading && error==='' && total > 0 &&
                <>
                    <div className="flex flex-col gap-[8px]">
                        <div className="max-sm:hidden"><Tabs items={filters} activeId={tab} onPick={setTab}><LinkButton to="/courses" label="Browse courses" icon="fa-solid fa-compass" variant="btn-line"></LinkButton></Tabs></div>
                        <div className="hidden max-sm:flex flex-wrap justify-between items-end gap-[12px]"><div className="w-[44%]"><FilterSelect items={filters} activeId={tab} onPick={setTab}></FilterSelect></div><LinkButton to="/courses" label="Browse courses" icon="fa-solid fa-compass" variant="btn-line whitespace-nowrap"></LinkButton></div>
                        {total > PAGE_SIZE && <p className="small-text">The counts are for the courses on this page.</p>}
                    </div>
                    {shown.length===0 && <EmptyState icon="fa-solid fa-book-open" title={`No ${levelTitle(tab)} Course Here`} text="Courses show up here when their state changes."><Button label="Show all my courses" variant="btn-line" onClick={()=>setTab('all')}></Button></EmptyState>}
                    <div className="card-row">{shown.map((enrollment)=><EnrolledCard key={enrollment.id} enrollment={enrollment} course={courses[enrollment.courseId]} isMain={enrollment.id===mainId} onLeave={()=>setLeaving(enrollment)}></EnrolledCard>)}</div>
                    <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={(next)=>setSearchParams({page:String(next)})}></Pagination>
                </>
            }
            {leaving && <ConfirmModal icon="fa-right-from-bracket" title="Leave This Course?" text="Your lessons close at once. You can join again later." label="Leave course" variant="btn btn-error" action={()=>handleLeave(leaving)} onClose={()=>setLeaving(null)}></ConfirmModal>}
        </section>
    )
}

function levelTitle(tab:string){
    return tab.charAt(0).toUpperCase() + tab.slice(1);
}
