import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchNotifications , readAllNotifications} from '../store/asyncThunk/notificationThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {NewsRow} from '../components/card/NewsRow.tsx'
import {NewsBoard} from '../components/card/NewsBoard.tsx'
import {Pagination} from '../components/common/Pagination.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'

const PAGE_SIZE = 20;

export function Notifications(){
    usePageTitle('Notifications');
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams , setSearchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error} = useSelector((state:RootState)=>state.notification);
    const page = Math.max(1 , Number(searchParams.get('page')) || 1);
    const query = {skip:(page - 1) * PAGE_SIZE , limit:PAGE_SIZE , token};

    // seeing the list counts as reading it , the dots stay for this visit
    async function readAfter(list:Promise<unknown>){
        try{
            await list;
            dispatch(readAllNotifications(token));
        }
        catch{
            // the page already shows why the list did not load
        }
    }

    useEffect(()=>{
        const request = dispatch(fetchNotifications(query));
        readAfter(request.unwrap());
        return ()=>{
            request.abort();
        };
    },[page , token])

    return(
        <section id="notifications" className="flex flex-col gap-[24px]">
            <NewsBoard heading={<h1>Notifications</h1>} rows={!loading && error==='' ? items.map((item)=><NewsRow key={item.id} notification={item}></NewsRow>) : []}>
                {loading && <Loader kind="rows" count={5}></Loader>}
                {!loading && error!=='' && <ErrorState message={error} onRetry={()=>readAfter(dispatch(fetchNotifications(query)).unwrap())}></ErrorState>}
                {!loading && error==='' && items.length===0 && <EmptyState icon="fa-solid fa-bell" title="Nothing New" text="Work to mark, questions and decisions show up here."></EmptyState>}
            </NewsBoard>
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={(next)=>setSearchParams({page:String(next)})}></Pagination>}
        </section>
    )
}
