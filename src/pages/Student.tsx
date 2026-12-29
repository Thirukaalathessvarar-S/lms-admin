import {useEffect} from 'react'
import {useParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchStudentAccount} from '../store/asyncThunk/studentRecordThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {StudentHead} from './student/StudentHead.tsx'
import {StudentCourses} from './student/StudentCourses.tsx'
import {StudentMarks} from './student/StudentMarks.tsx'
import {StudentCertificates} from './student/StudentCertificates.tsx'

export function Student(){
    const {studentId = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {detail , error} = useSelector((state:RootState)=>state.studentRecord);
    const student = detail?.account.id===studentId ? detail : null;
    usePageTitle(student ? `${student.account.firstName} ${student.account.lastName}` : 'Student');

    useEffect(()=>{
        const request = dispatch(fetchStudentAccount({id:studentId , token}));
        return ()=>{
            request.abort();
        };
    },[studentId , token])

    if(!student && error!==''){
        return <ErrorState message={error} onRetry={()=>dispatch(fetchStudentAccount({id:studentId , token}))}></ErrorState>
    }
    if(!student){
        return <Loader kind="panel"></Loader>
    }
    return(
        <div key={studentId} className="flex flex-col gap-[28px]">
            <StudentHead detail={student}></StudentHead>
            <StudentCourses studentId={studentId}></StudentCourses>
            <StudentMarks studentId={studentId}></StudentMarks>
            <StudentCertificates studentId={studentId}></StudentCertificates>
        </div>
    )
}
