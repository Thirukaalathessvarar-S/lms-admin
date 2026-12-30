import {useEffect , useState} from 'react'
import {Link} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchStudentCourses} from '../../store/asyncThunk/dashboardThunk.ts'
import {categoryIcon} from '../../constants/categoryIcons.ts'
import {formatLength} from '../../utils/format.ts'
import {Avatar} from '../../components/common/Avatar.tsx'
import {DataTable} from '../../components/common/DataTable.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {Panel} from '../../components/common/Panel.tsx'
import {ProgressBar} from '../../components/common/ProgressBar.tsx'
import {SearchBox} from '../../components/common/SearchBox.tsx'

const PAGE_SIZE = 5;
const columns = [{label:'Course name' , width:'w-[34%]'} , {label:'Time' , width:'w-[13%]'} , {label:'Progress' , width:'w-[22%]'} , {label:'Lessons' , width:'w-[10%]'} , {label:'Tasks' , width:'w-[8%]'} , {label:'Exams' , width:'w-[8%]'}];

export function StudentCourseTable(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error} = useSelector((state:RootState)=>state.studentSummary.courses);
    const [page , setPage] = useState<number>(1);
    const [search , setSearch] = useState<string>('');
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
        <div data-aos="fade-up" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300}>
            <Panel id="my-course-table" title="Courses You Are Taking" action={<div className="w-[30%] max-xl:w-[40%] max-lg:w-[46%] max-sm:w-[100%]"><SearchBox name="my-course-search" placeholder="Search your courses" isLive={true} onSearch={handleSearch}></SearchBox></div>}>
                {loading && items.length===0 && <Loader kind="rows" count={3}></Loader>}
                {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchStudentCourses(query))}></ErrorState>}
                {!loading && error==='' && items.length===0 && <p>No course of yours matches.</p>}
                {error==='' && items.length > 0 &&
                    <DataTable columns={columns}>
                        {items.map((course)=>(
                            <div key={course.courseId} className="data-row">
                                <div className="data-cell w-[34%] flex items-center gap-[12px]">
                                    <span className="icon-box"><i className={categoryIcon(course.category)}></i></span>
                                    <div className="flex flex-col gap-[6px]">
                                        <Link to={`/learn/${course.courseId}`} className="card-title link">{course.title}</Link>
                                        <div className="flex items-center gap-[8px]"><Avatar name={course.teacherName} isSmall={true}></Avatar><p className="small-text">{course.teacherName}</p></div>
                                    </div>
                                </div>
                                <div className="data-cell w-[13%]"><p className="label"><span className="lg:hidden">Time </span>{formatLength(course.totalDurationSeconds)}</p></div>
                                <div className="data-cell data-cell-wide w-[22%] pr-[16px] max-lg:pr-[0px]"><ProgressBar percent={course.progressPercent}></ProgressBar></div>
                                <div className="data-cell w-[10%]"><p className="count-cell"><i className="fa-solid fa-book-open"></i><span className="lg:hidden">Lessons </span>{course.lessonCount}</p></div>
                                <div className="data-cell w-[8%]"><p className="count-cell"><i className="fa-solid fa-file-pen"></i><span className="lg:hidden">Tasks </span>{course.assignmentCount}</p></div>
                                <div className="data-cell w-[8%]"><p className="count-cell"><i className="fa-solid fa-stopwatch"></i><span className="lg:hidden">Exams </span>{course.examCount}</p></div>
                            </div>
                        ))}
                    </DataTable>
                }
                {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
            </Panel>
        </div>
    )
}
