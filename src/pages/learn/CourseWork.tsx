import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import {useSearchParams} from 'react-router'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCourseOutlook} from '../../store/asyncThunk/enrollmentThunk.ts'
import {countWord} from '../../utils/format.ts'
import {courseWork} from '../../utils/courseWork.ts'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {WorkRow} from '../../components/card/WorkRow.tsx'
import type {CoursePanelProps} from '../../interfaces/types.ts'

export function CourseWork({courseId} : CoursePanelProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {outlooks , outlookError} = useSelector((state:RootState)=>state.studentEnrollment);
    const [,setSearchParams] = useSearchParams();
    const outlook = outlooks.find((item)=>item.courseId===courseId);
    const work = outlook ? courseWork(outlook) : null;
    const lists = [{id:'assignments' , title:'Assignments' , word:'assignment' , rows:work?.assignments ?? []} , {id:'exams' , title:'Exams' , word:'exam' , rows:work?.exams ?? []}].filter((list)=>list.rows.length > 0);

    useEffect(()=>{
        const request = dispatch(fetchCourseOutlook({ids:[courseId] , token}));
        return ()=>{
            request.abort();
        };
    },[courseId , token])

    return(
        <div className="flex flex-col gap-[32px]">
            <div><h1>Course Work</h1><p className="mt-[4px]">The assignments and exams of this course. What is still open comes first, the nearest date on top.</p></div>
            {!work && outlookError==='' && <Loader kind="rows" count={3}></Loader>}
            {!work && outlookError!=='' && <FailNote message="Your course work did not load. Check your connection." onRetry={()=>dispatch(fetchCourseOutlook({ids:[courseId] , token}))}></FailNote>}
            {work && lists.length===0 && <EmptyState icon="fa-solid fa-file-pen" title="No Course Work Yet" text="Assignments and exams of this course show up here."><Button label="Open the lessons" variant="btn btn-main" onClick={()=>setSearchParams({})}></Button></EmptyState>}
            {lists.map((list)=>(
                <div key={list.id} className="flex flex-col gap-[20px]">
                    <div className="flex flex-wrap items-center gap-[10px]"><h2 className="side-title">{list.title}</h2><span className="count-pill">{countWord(list.rows.length , list.word)}</span></div>
                    {list.rows.map((row)=><WorkRow key={row.id} row={row} isMain={row.id===work?.mainId}></WorkRow>)}
                </div>
            ))}
        </div>
    )
}
