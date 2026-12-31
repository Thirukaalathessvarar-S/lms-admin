import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchNotifications , readAllNotifications} from '../store/asyncThunk/notificationThunk.ts'
import usePager from '../hooks/UsePager.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {NewsRow} from '../components/card/NewsRow.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {FailNote} from '../components/common/FailNote.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Pagination} from '../components/common/Pagination.tsx'

const PAGE_SIZE = 20;

export function Notifications(){
    usePageTitle('Notifications');
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error} = useSelector((state:RootState)=>state.notification);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading , 'notifications');
    const isReady = !loading && error==='';
    const query = {skip , limit:PAGE_SIZE , token};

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
        <div id="notifications" className="staff-page news-list news-page">
            <PageHead title="Notifications" count={isReady && total > 0 ? String(total) : undefined}></PageHead>
            {loading && <Loader kind="list" count={5}></Loader>}
            {!loading && error!=='' && <FailNote message="Your notifications did not load." onRetry={()=>readAfter(dispatch(fetchNotifications(query)).unwrap())}></FailNote>}
            {isReady && items.length===0 && <EmptyState icon="fa-solid fa-bell" title="Nothing New" text="Work to mark, questions and decisions show up here."><LinkButton to="/courses" label="See your courses"></LinkButton></EmptyState>}
            {isReady && items.length > 0 && <div className="notice-list">{items.map((item)=><NewsRow key={item.id} notification={item}></NewsRow>)}</div>}
            {isReady && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
        </div>
    )
}
