import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchDashboard} from '../../store/asyncThunk/dashboardThunk.ts'
import {fetchMyCourses} from '../../store/asyncThunk/courseThunk.ts'
import {TeacherHead} from './TeacherHead.tsx'
import {MarkingList} from './MarkingList.tsx'
import {OpenCourses} from './OpenCourses.tsx'
import {TeacherNumbers} from './TeacherNumbers.tsx'
import {TeacherDates} from './TeacherDates.tsx'
import {CompletionList} from './CompletionList.tsx'
import {TeacherNews} from './TeacherNews.tsx'

export function TeacherHome(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';

    useEffect(()=>{
        const requests = [dispatch(fetchDashboard(token)) , dispatch(fetchMyCourses({skip:0 , limit:50 , token}))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[token])

    return(
        <div className="staff-page">
            <TeacherHead></TeacherHead>
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[32px]">
                <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600} className="w-[62%] max-lg:w-[100%] flex flex-col gap-[36px]">
                    <MarkingList></MarkingList>
                    <TeacherDates></TeacherDates>
                    <OpenCourses></OpenCourses>
                </div>
                <div data-aos="fade-left" data-aos-once={true} data-aos-duration={1600} className="w-[34%] max-lg:w-[100%]"><TeacherNumbers></TeacherNumbers></div>
            </div>
            <CompletionList></CompletionList>
            <TeacherNews></TeacherNews>
        </div>
    )
}
