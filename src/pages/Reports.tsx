import {useSearchParams} from 'react-router'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {PageHead} from '../components/common/PageHead.tsx'
import {FilterSelect} from '../components/common/FilterSelect.tsx'
import {EnrollmentTotals} from './reports/EnrollmentTotals.tsx'
import {TopCourses} from './reports/TopCourses.tsx'
import {TopTeachers} from './reports/TopTeachers.tsx'

export function Reports(){
    usePageTitle('Reports');
    const [searchParams , setSearchParams] = useSearchParams();
    const tab = searchParams.get('tab')==='teachers' ? 'teachers' : 'courses';

    // a new tab has its own pages , so the page number is dropped with the old address
    return(
        <section id="reports" className="flex flex-col gap-[24px]">
            <PageHead title="Reports" text="Enrollments , top courses and top teachers."></PageHead>
            <EnrollmentTotals></EnrollmentTotals>
            <div className="ml-auto"><FilterSelect items={[{id:'courses' , label:'Courses'} , {id:'teachers' , label:'Teachers'}]} activeId={tab} onPick={(id)=>setSearchParams({tab:id})}></FilterSelect></div>
            {tab==='courses' ? <TopCourses></TopCourses> : <TopTeachers></TopTeachers>}
        </section>
    )
}
