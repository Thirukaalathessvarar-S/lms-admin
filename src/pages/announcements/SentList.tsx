import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchAnnouncements} from '../../store/asyncThunk/announcementThunk.ts'
import usePager from '../../hooks/UsePager.ts'
import {formatDateTime} from '../../utils/format.ts'
import {audienceOptions} from '../../constants/menuProps.ts'
import {Pagination} from '../../components/common/Pagination.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'

const PAGE_SIZE = 20;

export function SentList(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error , sentCount} = useSelector((state:RootState)=>state.announcement);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const query = {skip , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchAnnouncements(query));
        return ()=>{
            request.abort();
        };
    },[page , token , sentCount])

    return(
        <section id="sent-announcements" className="flex flex-col gap-[12px]">
            <h2>Sent</h2>
            {loading && items.length===0 && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchAnnouncements(query))}></ErrorState>}
            {!loading && error==='' && items.length===0 && <EmptyState icon="fa-solid fa-bullhorn" title="Nothing Sent Yet" text="What you send is listed here."></EmptyState>}
            {error==='' && items.map((item)=>(
                <div key={item.id} className="row-card">
                    <div className="w-[68%] max-lg:w-[100%] flex flex-col gap-[4px]">
                        <p className="card-title wrap-anywhere">{item.title}</p>
                        <p className="whitespace-pre-line wrap-anywhere">{item.message}</p>
                    </div>
                    <div className="flex flex-col gap-[4px]">
                        <p className="label">{audienceOptions.find((option)=>option.value===item.audience)?.label} , {item.recipientCount}</p>
                        <p className="small-text">{item.sentByName}</p>
                        <p className="small-text">{formatDateTime(item.createdAt)}</p>
                    </div>
                </div>
            ))}
            <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>
        </section>
    )
}
