import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchCategories , fetchPublicCourses , fetchSuggestedCourses} from '../store/asyncThunk/publicThunk.ts'
import {countWord} from '../utils/format.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {CourseFilter} from '../components/form/CourseFilter.tsx'
import {CourseCard} from '../components/card/CourseCard.tsx'
import {Pagination} from '../components/common/Pagination.tsx'
import {Button} from '../components/common/Button.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'

const PAGE_SIZE = 12;

export function StudentCourses(){
    usePageTitle('All Courses');
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const {courses , total , suggested , loading , error} = useSelector((state:RootState)=>state.public);
    const page = Math.max(1 , Number(searchParams.get('page')) || 1);
    const hasFilter = ['search' , 'category' , 'level' , 'isFree'].some((name)=>searchParams.get(name));
    const query = {
        search:searchParams.get('search') || undefined,
        category:searchParams.get('category') || undefined,
        level:searchParams.get('level') || undefined,
        isFree:searchParams.get('isFree') || undefined,
        sort:searchParams.get('sort') || 'newest',
        skip:(page - 1) * PAGE_SIZE,
        limit:PAGE_SIZE
    };

    // the filters live in the address , so a list can be shared and the back button works
    useEffect(()=>{
        const request = dispatch(fetchPublicCourses(query));
        return ()=>{
            request.abort();
        };
    },[searchParams])

    // the names in the category filter
    useEffect(()=>{
        const request = dispatch(fetchCategories());
        return ()=>{
            request.abort();
        };
    },[])

    const countText = loading || error!=='' ? undefined : countWord(total , 'course');
    const friendlyText = hasFilter ? 'Courses that match what you picked. Take a filter away to see more.' : 'Pick one that fits you. Courses open at once.';
    const isNoMatch = !loading && error==='' && courses.length===0 && hasFilter;

    useEffect(()=>{
        if(!isNoMatch || suggested.length > 0){
            return;
        }
        const request = dispatch(fetchSuggestedCourses());
        return ()=>{
            request.abort();
        };
    },[isNoMatch])

    function handlePage(next:number){
        const params = new URLSearchParams(searchParams);
        params.set('page' , String(next));
        setSearchParams(params);
        window.scrollTo(0 , 0);
    }

    return(
        <section id="course-list" className="page">
            <div className="container flex flex-col gap-[24px]">
                <CourseFilter title="All Courses" isNoMatch={isNoMatch} count={countText} text={friendlyText}></CourseFilter>
                {loading && <Loader kind="cards" count={PAGE_SIZE}></Loader>}
                {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchPublicCourses(query))}></ErrorState>}
                {isNoMatch &&
                    <>
                        <EmptyState icon="fa-solid fa-magnifying-glass" title="No Course Matches" text="Try a shorter search or take a filter away."><Button label="Clear search and filters" variant="btn btn-main" onClick={()=>setSearchParams({})}></Button></EmptyState>
                        {suggested.length > 0 && <div><h2 className="side-title mb-[20px]">Popular Courses to Try</h2><div className="card-row">{suggested.map((course)=><CourseCard key={course.id} course={course}></CourseCard>)}</div></div>}
                    </>
                }
                {!loading && error==='' && courses.length===0 && !hasFilter && <EmptyState icon="fa-solid fa-seedling" title="New Courses Are on the Way" text="There is no open course right now. Look again soon."><LinkButton to="/" label="Back to home" variant="btn btn-main"></LinkButton></EmptyState>}
                {!loading && error==='' && courses.length > 0 && <div className="card-row">{courses.map((course)=><CourseCard key={course.id} course={course} aos="fade-up"></CourseCard>)}</div>}
                {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={handlePage}></Pagination>}
            </div>
        </section>
    )
}
