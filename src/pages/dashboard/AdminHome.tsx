import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchDashboard} from '../../store/asyncThunk/dashboardThunk.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {WelcomeBanner} from './WelcomeBanner.tsx'
import {WaitingApprovals} from './WaitingApprovals.tsx'
import {WaitingMarks} from './WaitingMarks.tsx'
import {NeedsAttention} from './NeedsAttention.tsx'
import {Totals} from './Totals.tsx'
import {UpcomingClasses} from './UpcomingClasses.tsx'
import {CompletionTable} from './CompletionTable.tsx'
import {LatestNews} from './LatestNews.tsx'

export function AdminHome(){
    const dispatch = useDispatch<AppDispatch>();
    const accessToken = useSelector((state:RootState)=>state.auth.accessToken);
    const {summary , loading , error} = useSelector((state:RootState)=>state.dashboard);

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
                        <div className="w-[49%] max-lg:w-[100%] flex flex-col gap-[24px]"><WaitingApprovals></WaitingApprovals></div>
                        <div className="w-[49%] max-lg:w-[100%] flex flex-col gap-[24px]">
                            <WaitingMarks></WaitingMarks>
                            <NeedsAttention></NeedsAttention>
                        </div>
                    </div>
                    <Totals></Totals>
                    <div className="flex max-lg:flex-col justify-between items-start gap-y-[24px]">
                        <div className="w-[40%] max-lg:w-[100%]"><UpcomingClasses></UpcomingClasses></div>
                        <div className="w-[58%] max-lg:w-[100%]"><CompletionTable></CompletionTable></div>
                    </div>
                </>
            }
            <LatestNews count={5}></LatestNews>
        </div>
    )
}
