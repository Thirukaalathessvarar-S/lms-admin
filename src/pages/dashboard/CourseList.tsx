import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchStudentCourses} from '../../store/asyncThunk/dashboardThunk.ts'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Button} from '../../components/common/Button.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {SearchBox} from '../../components/common/SearchBox.tsx'
import {CourseRow} from './CourseRow.tsx'
import type {CourseListProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 5;

export function CourseList({hasMain} : CourseListProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const courses = useSelector((state:RootState)=>state.studentEnrollment.courses);
    const activeCount = useSelector((state:RootState)=>state.studentEnrollment.items.filter((item)=>item.status==='active').length);
    const {items , total , loading , error} = useSelector((state:RootState)=>state.studentSummary.courses);
    const [page , setPage] = useState<number>(1);
    const [search , setSearch] = useState<string>('');
    const [clearCount , setClearCount] = useState<number>(0);     // a new key empties the search box
    const query = {skip:(page - 1) * PAGE_SIZE , limit:PAGE_SIZE , search:search || undefined , token};

    // waits for a short pause , so typing does not send one request per letter
    useEffect(()=>{
        let request : {abort:()=>void} | null = null;
        const timer = setTimeout(()=>{
            request = dispatch(fetchStudentCourses(query));
        },search==='' ? 0 : 300);
        return ()=>{
            clearTimeout(timer);
            request?.abort();
        };
    },[page , search , token])

    // a new search starts on the first page
    function handleSearch(text:string){
        setSearch(text);
        setPage(1);
    }

    return(
        <section id="my-courses" data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="flex flex-col gap-[20px]">
            <ListHead title="Your Courses" count={`${activeCount}\u00a0open`} text="The one you opened last comes first.">
                {activeCount > PAGE_SIZE && <div className="w-[34%] max-lg:w-[46%] max-sm:w-[100%]"><SearchBox key={clearCount} name="my-course-search" placeholder="Search your courses" isLive={true} onSearch={handleSearch}></SearchBox></div>}
            </ListHead>
            {loading && items.length===0 && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <FailNote message="Your courses did not load." onRetry={()=>dispatch(fetchStudentCourses(query))}></FailNote>}
            {!loading && error==='' && items.length===0 && <div className="flex flex-col items-start gap-[12px]"><p>No course of yours matches "{search}".</p><Button label="Show all your courses" variant="btn-line" onClick={()=>{handleSearch('');setClearCount(clearCount + 1)}}></Button></div>}
            {error==='' && items.length > 0 && <div className="flex flex-col gap-[26px]">{items.map((course , index)=><CourseRow key={course.courseId} course={course} url={courses[course.courseId]?.thumbnailUrl} isMain={hasMain && index===0}></CourseRow>)}</div>}
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
        </section>
    )
}
