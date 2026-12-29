import {useEffect , useState} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchCourses , fetchMyCourses , fetchPendingCourses} from '../store/asyncThunk/courseThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import usePager from '../hooks/UsePager.ts'
import {courseStatusOptions} from '../constants/menuProps.ts'
import {hasRole} from '../utils/roles.ts'
import {ManageCard} from '../components/card/ManageCard.tsx'
import {CourseAside} from './courses/CourseAside.tsx'
import {CourseModal} from '../components/modal/CourseModal.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Pagination} from '../components/common/Pagination.tsx'
import {Input} from '../components/common/Input.tsx'
import {Select} from '../components/common/Select.tsx'
import {FilterSelect} from '../components/common/FilterSelect.tsx'
import {Button} from '../components/common/Button.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'

const PAGE_SIZE = 20;
const listOptions = [{id:'live' , label:'Live'} , {id:'waiting' , label:'Waiting'} , {id:'mine' , label:'Mine'}];

export function Courses(){
    usePageTitle('Courses');
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {items , total , mine , mineTotal , pending , pendingTotal , loading , error} = useSelector((state:RootState)=>state.course);
    const [isCreating , setCreating] = useState<boolean>(false);
    const [search , setSearch] = useState<string>('');
    const [status , setStatus] = useState<string>('');
    const isAdmin = hasRole(user?.role , 'admin');
    const picked = searchParams.get('tab') ?? 'live';
    const tab = !isAdmin ? 'mine' : ['live' , 'waiting' , 'mine'].includes(picked) ? picked : 'live';
    const list = tab==='mine' ? mine : tab==='waiting' ? pending : items;
    const count = tab==='mine' ? mineTotal : tab==='waiting' ? pendingTotal : total;
    const {page , skip , setPage} = usePager(PAGE_SIZE , count , loading);
    const text = search.trim().toLowerCase();
    const shown = list.filter((course)=>(status==='' || course.status===status) && `${course.title} ${course.category}`.toLowerCase().includes(text));

    function loadList(){
        const query = {skip , limit:PAGE_SIZE , token:accessToken ?? ''};
        if(tab==='mine'){
            return dispatch(fetchMyCourses(query));
        }
        return tab==='waiting' ? dispatch(fetchPendingCourses(query)) : dispatch(fetchCourses(query));
    }

    useEffect(()=>{
        const request = loadList();
        return ()=>{
            request.abort();
        };
    },[tab , page , accessToken])

    function handleTab(id:string){
        setStatus('');
        setSearchParams({tab:id});
    }

    return(
        <section id="courses" className="flex flex-col gap-[24px]">
            <PageHead title="Courses" text={isAdmin ? 'Every live course, what waits, and your own.' : 'Everything you teach.'}><Button label="New course" icon="fa-solid fa-plus" onClick={()=>setCreating(true)}></Button></PageHead>
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                <div className="course-main w-[70%] max-lg:w-[100%] flex flex-col gap-[24px]">
                    {(isAdmin || list.length > 0) &&
                        <div className="flex flex-wrap items-end gap-[16px]">
                            {list.length > 0 && <div className="w-[34%] max-md:w-[100%]"><Input label={count > PAGE_SIZE ? 'Search on this page' : 'Search'} name="search" placeholder="Title or category" defaultValue={search} onChange={setSearch}></Input></div>}
                            {tab==='mine' && list.length > 0 && <div className="w-[24%] max-md:w-[100%]"><Select label="Status" name="status" options={courseStatusOptions} defaultValue={status} placeholder="All" isAnyAllowed={true} onChange={setStatus}></Select></div>}
                            {isAdmin && <div className="ml-auto w-[24%] max-md:w-[100%]"><FilterSelect items={listOptions} activeId={tab} onPick={handleTab}></FilterSelect></div>}
                        </div>
                    }
                    {loading && <Loader kind="cards" count={4}></Loader>}
                    {!loading && error!=='' && <ErrorState message={error} onRetry={loadList}></ErrorState>}
                    {!loading && error==='' && list.length===0 && tab!=='mine' && <EmptyState icon="fa-solid fa-mug-hot" title={tab==='waiting' ? 'Nothing Waits Here' : 'No Live Courses Yet'} text={tab==='waiting' ? 'Courses that teachers send for approval show up here.' : 'A course goes live after an admin approves it.'}></EmptyState>}
                    {!loading && error==='' && list.length===0 && tab==='mine' && <EmptyState icon="fa-solid fa-seedling" title="Create Your First Course" text="Start with a title. Lessons, quizzes and exams come after."><Button label="New course" icon="fa-solid fa-plus" onClick={()=>setCreating(true)}></Button></EmptyState>}
                    {!loading && list.length > 0 && shown.length===0 && <p>No course here matches.</p>}
                    {!loading && error==='' && shown.length > 0 && <div className="flex flex-wrap gap-x-[2%] gap-y-[20px]">{shown.map((course)=><ManageCard key={course.id} course={course}></ManageCard>)}</div>}
                    {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={count} onPage={setPage}></Pagination>}
                </div>
                <CourseAside courses={loading ? [] : list}></CourseAside>
            </div>
            {isCreating && <CourseModal course={null} onClose={()=>setCreating(false)}></CourseModal>}
        </section>
    )
}
