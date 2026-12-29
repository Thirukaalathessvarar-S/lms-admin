import {useSelector} from 'react-redux'
import type {RootState} from '../store/store.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {hasRole} from '../utils/roles.ts'
import {WelcomeBanner} from './dashboard/WelcomeBanner.tsx'
import {WaitingForYou} from './dashboard/WaitingForYou.tsx'
import {SchoolTotals} from './dashboard/SchoolTotals.tsx'
import {NeedsAction} from './dashboard/NeedsAction.tsx'
import {CourseCounts} from './dashboard/CourseCounts.tsx'
import {UpcomingClasses} from './dashboard/UpcomingClasses.tsx'
import {LatestNews} from './dashboard/LatestNews.tsx'
import {TeacherTotals} from './dashboard/TeacherTotals.tsx'
import {AccountRoles} from './dashboard/AccountRoles.tsx'
import {CourseTable} from './dashboard/CourseTable.tsx'

export function Dashboard(){
    usePageTitle('Dashboard');
    const user = useSelector((state:RootState)=>state.auth.user);
    const isAdmin = hasRole(user?.role , 'admin');

    return(
        <div className="flex flex-col gap-[24px]">
            <WelcomeBanner></WelcomeBanner>
            {isAdmin ? <SchoolTotals></SchoolTotals> : <TeacherTotals></TeacherTotals>}
            <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                <div className="w-[58%] max-lg:w-[100%] flex flex-col gap-[24px]">
                    {isAdmin && <WaitingForYou></WaitingForYou>}
                    {isAdmin && <LatestNews count={5}></LatestNews>}
                    {!isAdmin && <NeedsAction></NeedsAction>}
                    {!isAdmin && <UpcomingClasses></UpcomingClasses>}
                </div>
                <div className="w-[40%] max-lg:w-[100%] flex flex-col gap-[24px]">
                    {isAdmin && <AccountRoles></AccountRoles>}
                    {!isAdmin && <CourseCounts></CourseCounts>}
                    {!isAdmin && <LatestNews count={3}></LatestNews>}
                </div>
            </div>
            <CourseTable></CourseTable>
        </div>
    )
}
