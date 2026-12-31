import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCourseStudents , removeCourseStudent} from '../../store/asyncThunk/enrollmentThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useListPlace from '../../hooks/UseListPlace.ts'
import usePager from '../../hooks/UsePager.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord} from '../../utils/format.ts'
import {matchesSearch} from '../../utils/searchText.ts'
import {StudentRow} from '../../components/card/StudentRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {ListTools} from '../../components/common/ListTools.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;
const statuses = [{id:'' , label:'All'} , {id:'active' , label:'Active'} , {id:'completed' , label:'Completed'} , {id:'removed' , label:'Removed'}];
const places = [{name:'q'} , {name:'show' , values:statuses.map((item)=>item.id)}];

export function StudentsTab({course , addLook} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {students , total , loading , error} = useSelector((state:RootState)=>state.enrollment);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading , 'students');
    const {readPlace , setPlace} = useListPlace(places);
    const search = readPlace('q');
    const status = readPlace('show');
    const query = {id:course.id , skip , limit:PAGE_SIZE , token};
    const isReady = !loading && error==='';
    const shown = students.filter((student)=>(status==='' || student.status===status) && matchesSearch(search , [student.studentName]));
    const listClass = useStillList(students.length);
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>headAsks.includes(name) || (name==='remove-student' && students.some((student)=>student.studentId===id && student.status==='active')));
    const picked = students.find((student)=>student.studentId===askItem);

    useEffect(()=>{
        const request = dispatch(fetchCourseStudents(query));
        return ()=>{
            request.abort();
        };
    },[course.id , page , token])

    async function handleRemove(){
        try{
            await dispatch(removeCourseStudent({...query , studentId:askItem})).unwrap();
            toast.success('student removed');
            closeAsk();
            return '';
        }
        catch(err){
            return failLine('The student is still in the course' , err , 'Remove student');
        }
    }

    return(
        <section id="students" className="flex flex-col gap-[20px] max-sm:gap-[14px]">
            <ListHead isTab={true} title="Students" count={isReady && total > 0 ? countWord(total , 'student') : undefined} text="Who joined this course, the newest first."></ListHead>
            {isReady && students.length > 0 && <ListTools search={search} placeholder={total > PAGE_SIZE ? 'Search page' : 'Search'} filterLabel="Status" filters={statuses.map((item)=>({...item , count:students.filter((student)=>item.id==='' || student.status===item.id).length}))} filter={status} onSearch={(text)=>setPlace('q' , text , true)} onFilter={(id)=>setPlace('show' , id)}></ListTools>}
            {isReady && total > PAGE_SIZE && <p className="small-text">Search and the counts cover the {students.length} students on this page.</p>}
            {loading && <Loader kind="list" count={5}></Loader>}
            {!loading && error!=='' && <FailNote message="The students did not load." onRetry={()=>dispatch(fetchCourseStudents(query))}></FailNote>}
            {isReady && students.length===0 && <EmptyState icon="fa-solid fa-user-graduate" title="No Students Yet" text="They show up here as soon as they join.">{course.status==='approved' && <LinkButton to={`/course-page/${course.slug}`} label="See the page students join from" variant={addLook}></LinkButton>}</EmptyState>}
            {isReady && students.length > 0 && shown.length===0 &&
                <div className="flex flex-col items-start gap-[8px]">
                    <p className="wrap-anywhere">{search ? `No student here matches "${search}".` : 'No student here has this status now.'}</p>
                    <Button label={search ? 'Clear the search' : 'Show all students'} icon="fa-solid fa-rotate-left" variant="tap-link" onClick={()=>setPlace(search ? 'q' : 'show' , '')}></Button>
                </div>
            }
            {isReady && shown.length > 0 && <div className={listClass}>{shown.map((student)=><StudentRow key={student.studentId} student={student} onRemove={(id)=>openAsk('remove-student' , id)}></StudentRow>)}</div>}
            {isReady && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
            {ask==='remove-student' && picked && <ConfirmModal icon="fa-user-minus" title="Remove From Course?" text={`${picked.studentName} loses access now and gets a message. Their progress is kept. They can join again themselves.`} label="Remove student" actionIcon="fa-solid fa-user-minus" variant="btn btn-error" run={handleRemove} onClose={closeAsk}></ConfirmModal>}
        </section>
    )
}
