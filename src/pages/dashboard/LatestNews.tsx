import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchNotifications} from '../../store/asyncThunk/notificationThunk.ts'
import {NewsRow} from '../../components/card/NewsRow.tsx'
import {NewsBoard} from '../../components/card/NewsBoard.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import type {LatestNewsProps} from '../../interfaces/types.ts'

export function LatestNews({count} : LatestNewsProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , unreadCount , loading , error} = useSelector((state:RootState)=>state.notification);
    const query = {skip:0 , limit:count , token};

    useEffect(()=>{
        const request = dispatch(fetchNotifications(query));
        return ()=>{
            request.abort();
        };
    },[token])

    return(
        <section id="news" className="flex flex-col gap-[16px]">
            <NewsBoard
                heading={<div className="flex flex-wrap items-center gap-[10px]"><h3>News</h3>{unreadCount > 0 && <span className="badge badge-mustard">{unreadCount} new</span>}</div>}
                action={items.length > 0 && <LinkButton to="/notifications" label="View all" variant="btn-quiet"></LinkButton>}
                rows={!loading && error==='' ? items.slice(0 , count).map((item)=><NewsRow key={item.id} notification={item}></NewsRow>) : []}
            >
                {loading && <Loader kind="rows" count={3}></Loader>}
                {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchNotifications(query))}></ErrorState>}
                {!loading && error==='' && items.length===0 && <div className="panel"><EmptyState icon="fa-solid fa-bell" title="Nothing New" text="News about your courses shows up here."></EmptyState></div>}
            </NewsBoard>
        </section>
    )
}
