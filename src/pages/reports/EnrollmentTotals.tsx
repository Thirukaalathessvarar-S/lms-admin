import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchEnrollmentReport} from '../../store/asyncThunk/reportThunk.ts'
import {StatBlock} from '../../components/common/StatBlock.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'

export function EnrollmentTotals(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {totals , totalsError} = useSelector((state:RootState)=>state.report);

    useEffect(()=>{
        const request = dispatch(fetchEnrollmentReport(token));
        return ()=>{
            request.abort();
        };
    },[token])

    if(totalsError!==''){
        return <ErrorState message={totalsError} onRetry={()=>dispatch(fetchEnrollmentReport(token))}></ErrorState>
    }
    if(!totals){
        return <Loader kind="rows" count={2}></Loader>
    }
    if(totals.total + totals.cancelled===0){
        return <p>No enrollments yet.</p>
    }
    const blocks = [
        {icon:'fa-solid fa-user-check' , label:'Enrollments' , value:totals.total},
        {icon:'fa-solid fa-book-open' , label:'Active' , value:totals.active},
        {icon:'fa-solid fa-circle-check' , label:'Completed' , value:totals.completed},
        {icon:'fa-regular fa-clock' , label:'Expired' , value:totals.expired},
        {icon:'fa-solid fa-ban' , label:'Cancelled' , value:totals.cancelled}
    ];

    return(
        <div className="flex flex-wrap gap-[16px]">
            {blocks.map((block)=>(
                <div key={block.label} className="w-[18%] max-lg:w-[31%] max-sm:w-[47%]"><StatBlock icon={block.icon} label={block.label} value={block.value} isCompact={true}></StatBlock></div>
            ))}
        </div>
    )
}
