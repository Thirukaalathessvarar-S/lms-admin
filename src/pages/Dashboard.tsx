import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchDashboard} from '../store/asyncThunk/dashboardThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {hasRole} from '../utils/roles.ts'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {WelcomeBanner} from './dashboard/WelcomeBanner.tsx'
import {WaitingApprovals} from './dashboard/WaitingApprovals.tsx'
import {WaitingMarks} from './dashboard/WaitingMarks.tsx'
import {NeedsAttention} from './dashboard/NeedsAttention.tsx'
import {NeedsAction} from './dashboard/NeedsAction.tsx'
import {Totals} from './dashboard/Totals.tsx'
import {UpcomingClasses} from './dashboard/UpcomingClasses.tsx'
import {CompletionTable} from './dashboard/CompletionTable.tsx'
import {LatestNews} from './dashboard/LatestNews.tsx'

export function Dashboard(){
    usePageTitle('Dashboard');
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {summary , loading , error} = useSelector((state:RootState)=>state.dashboard);
    const isAdmin = hasRole(user?.role , 'admin');

    useEffect(()=>{
        const request = dispatch(fetchDashboard(accessToken ?? ''));
        return ()=>{
            request.abort();
        };
    },[accessToken])

    return(
        <div className="flex flex-col gap-[24px]">
            <WelcomeBanner></WelcomeBanner>
            {loading && <Loader kind="rows" count={6}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchDashboard(accessToken ?? ''))}></ErrorState>}
            {!loading && error==='' && summary &&
                <>
                    <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                        <div className="w-[49%] max-lg:w-[100%] flex flex-col gap-[24px]">
                            {isAdmin ? <WaitingApprovals></WaitingApprovals> : <WaitingMarks></WaitingMarks>}
                        </div>
                        <div className="w-[49%] max-lg:w-[100%] flex flex-col gap-[24px]">
                            {isAdmin && <WaitingMarks></WaitingMarks>}
                            {isAdmin && <NeedsAttention></NeedsAttention>}
                            {!isAdmin && <NeedsAction></NeedsAction>}
                        </div>
                    </div>
                    <Totals></Totals>
                    <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                        <div className="w-[40%] max-lg:w-[100%]"><UpcomingClasses></UpcomingClasses></div>
                        <div className="w-[58%] max-lg:w-[100%]"><CompletionTable></CompletionTable></div>
                    </div>
                </>
            }
            <LatestNews count={isAdmin ? 5 : 3}></LatestNews>
        </div>
    )
}
