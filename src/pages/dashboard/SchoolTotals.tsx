import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchTotals} from '../../store/asyncThunk/courseThunk.ts'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {StatBlock} from '../../components/common/StatBlock.tsx'

export function SchoolTotals(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const totals = useSelector((state:RootState)=>state.course.totals);

    useEffect(()=>{
        const request = dispatch(fetchTotals(token));
        return ()=>{
            request.abort();
        };
    },[token])

    return(
        <section id="totals">
            <SectionHead title="The School Today"></SectionHead>
            <div className="flex max-sm:flex-col justify-between gap-y-[16px]">
                <div className="w-[48%] max-sm:w-[100%]"><StatBlock icon="fa-solid fa-book-open" value={totals?.courses ?? '-'} label="Live courses"></StatBlock></div>
                <div className="w-[48%] max-sm:w-[100%]"><StatBlock icon="fa-solid fa-users" value={totals?.users ?? '-'} label="Accounts"></StatBlock></div>
            </div>
        </section>
    )
}
