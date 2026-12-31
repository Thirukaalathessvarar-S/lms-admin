import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchCourses , fetchMyCourses , fetchPendingCourses} from '../store/asyncThunk/courseThunk.ts'
import useAsk from '../hooks/UseAsk.ts'
import useListPlace from '../hooks/UseListPlace.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import usePager from '../hooks/UsePager.ts'
import useStillList from '../hooks/UseStillList.ts'
import {courseStatusOptions} from '../constants/menuProps.ts'
import {countWord} from '../utils/format.ts'
import {hasRole} from '../utils/roles.ts'
import {matchesSearch} from '../utils/searchText.ts'
import {sortCourses} from '../utils/sortCourses.ts'
import {CourseLine} from '../components/card/CourseLine.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Pagination} from '../components/common/Pagination.tsx'
import {Button} from '../components/common/Button.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {FailNote} from '../components/common/FailNote.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {CourseAsk} from './courses/CourseAsk.tsx'
import {CourseTools} from './courses/CourseTools.tsx'

const PAGE_SIZE = 20;
const openStatuses = ['draft' , 'changes_requested' , 'rejected'];
const places = [{name:'q'} , {name:'tab' , values:['live' , 'waiting' , 'mine']} , {name:'status' , values:courseStatusOptions.map((option)=>option.value)} , {name:'sort' , values:['title' , 'rating']}];

export function Courses(){
    usePageTitle('Courses');
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {items , total , mine , mineTotal , pending , pendingTotal , loading , error} = useSelector((state:RootState)=>state.course);
    const {readPlace , setPlace} = useListPlace(places);
    const isAdmin = hasRole(user?.role , 'admin');
    const tab = isAdmin ? readPlace('tab') || 'live' : 'mine';
    const search = readPlace('q');
    const status = tab==='mine' ? readPlace('status') : '';
    const sort = readPlace('sort') || 'newest';
    const list = tab==='mine' ? mine : tab==='waiting' ? pending : items;
    const count = tab==='mine' ? mineTotal : tab==='waiting' ? pendingTotal : total;
    const {page , skip , setPage} = usePager(PAGE_SIZE , count , loading , 'courses');
    const isReady = !loading && error==='';
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>name==='new-course' || (['edit' , 'unpublish' , 'delete'].includes(name) && list.some((course)=>course.id===id)));
    const shown = sortCourses(list.filter((course)=>(status==='' || course.status===status) && matchesSearch(search , [course.title , course.category])) , sort);
    const mainId = shown.find((course)=>openStatuses.includes(course.status) && course.teacherId===user?.id)?.id;
    const listClass = useStillList(list.length);
    const isFirst = isReady && tab==='mine' && list.length===0;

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

    function handleClear(){
        const params = new URLSearchParams(searchParams);
        params.delete('q');
        params.delete('status');
        setSearchParams(params);
    }

    return(
        <section id="courses" className="staff-page">
            <PageHead title="Courses" count={isReady && count > 0 ? countWord(count , 'course') : undefined} text={isAdmin ? 'Every live course, what waits, and your own.' : 'Everything you teach.'}><Button label="Create course" icon="fa-solid fa-plus" variant={mainId ? 'btn-line' : 'btn'} onClick={()=>openAsk('new-course')}></Button></PageHead>
            {(isAdmin || list.length > 0) && <CourseTools courses={isReady ? list : []} tab={tab} search={search} status={status} sort={sort} isPaged={count > PAGE_SIZE} onPlace={setPlace} onTab={(id)=>setSearchParams({tab:id})}></CourseTools>}
            {loading && <Loader kind="list" count={4}></Loader>}
            {!loading && error!=='' && <FailNote message="The courses did not load." onRetry={loadList}></FailNote>}
            {isReady && list.length===0 && tab!=='mine' && <EmptyState icon="fa-solid fa-mug-hot" title={tab==='waiting' ? 'Nothing Waits Here' : 'No Live Courses Yet'} text={tab==='waiting' ? 'Courses that teachers send for approval show up here.' : 'A course goes live after an admin approves it.'}></EmptyState>}
            {isFirst && <EmptyState icon="fa-solid fa-seedling" title="Create Your First Course" text="Press Create course and start with a title. Lessons, quizzes and exams come after."></EmptyState>}
            {isReady && list.length > 0 && shown.length===0 &&
                <div className="flex flex-col items-start gap-[8px]">
                    <p className="wrap-anywhere">{search ? `No course here matches "${search}".` : 'No course here has this status now.'}</p>
                    <Button label={search ? 'Clear the search' : 'Show all courses'} icon="fa-solid fa-rotate-left" variant="tap-link" onClick={handleClear}></Button>
                </div>
            }
            {isReady && shown.length > 0 && <div className={listClass}>{shown.map((course)=><CourseLine key={course.id} course={course} isMain={course.id===mainId} onAsk={openAsk}></CourseLine>)}</div>}
            {isReady && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={count} onPage={setPage}></Pagination>}
            <CourseAsk ask={ask} course={list.find((course)=>course.id===askItem) ?? null} onAsk={openAsk} onClose={closeAsk}></CourseAsk>
        </section>
    )
}
