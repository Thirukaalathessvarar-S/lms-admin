import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchTotals} from '../../store/asyncThunk/courseThunk.ts'
import {StatBlock} from '../../components/common/StatBlock.tsx'

export function SchoolTotals(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {totals , waiting} = useSelector((state:RootState)=>state.course);

    useEffect(()=>{
        const request = dispatch(fetchTotals(token));
        return ()=>{
            request.abort();
        };
    },[token])

    return(
        <section id="totals" className="flex max-md:flex-col justify-between items-stretch gap-y-[16px]">
            <div className="w-[32%] max-md:w-[100%] flex flex-col"><StatBlock icon="fa-solid fa-hourglass-half" value={waiting.courses + waiting.changes + waiting.reviews} label="Waiting for you" isFilled={true} rows={[{label:'New courses' , value:waiting.courses} , {label:'Changes' , value:waiting.changes} , {label:'Reviews' , value:waiting.reviews}]}></StatBlock></div>
            <div className="w-[32%] max-md:w-[100%] flex flex-col"><StatBlock icon="fa-solid fa-users" value={totals?.users ?? '-'} label="Accounts" rows={[{label:'Students' , value:totals?.students ?? '-'} , {label:'Staff' , value:totals ? totals.users - totals.students : '-'}]}></StatBlock></div>
            <div className="w-[32%] max-md:w-[100%] flex flex-col"><StatBlock icon="fa-solid fa-book-open" value={totals?.courses ?? '-'} label="Live courses" rows={[{label:'Free' , value:totals?.free ?? '-'} , {label:'Paid' , value:totals?.paid ?? '-'}]}></StatBlock></div>
        </section>
    )
}
