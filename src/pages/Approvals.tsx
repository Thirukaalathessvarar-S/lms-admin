import {useSearchParams} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../store/store.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {PageHead} from '../components/common/PageHead.tsx'
import {Tabs} from '../components/common/Tabs.tsx'
import {PendingCourses} from './approvals/PendingCourses.tsx'
import {PendingChanges} from './approvals/PendingChanges.tsx'
import {PendingReviews} from './approvals/PendingReviews.tsx'
import {PendingTestimonials} from './approvals/PendingTestimonials.tsx'

export function Approvals(){
    usePageTitle('Approvals');
    const [searchParams , setSearchParams] = useSearchParams();
    const waiting = useSelector((state:RootState)=>state.course.waiting);
    const picked = searchParams.get('tab') ?? 'courses';
    const tab = ['courses' , 'changes' , 'reviews' , 'testimonials'].includes(picked) ? picked : 'courses';

    return(
        <div className="flex flex-col gap-[24px]">
            <PageHead title="Approvals" text="Nothing here is seen by students until you say so."></PageHead>
            <Tabs items={[{id:'courses' , label:'Courses' , count:waiting.courses} , {id:'changes' , label:'Changes' , count:waiting.changes} , {id:'reviews' , label:'Reviews' , count:waiting.reviews} , {id:'testimonials' , label:'Testimonials' , count:waiting.testimonials}]} activeId={tab} onPick={(id)=>setSearchParams({tab:id})}></Tabs>
            {tab==='courses' && <PendingCourses></PendingCourses>}
            {tab==='changes' && <PendingChanges></PendingChanges>}
            {tab==='reviews' && <PendingReviews></PendingReviews>}
            {tab==='testimonials' && <PendingTestimonials></PendingTestimonials>}
        </div>
    )
}
