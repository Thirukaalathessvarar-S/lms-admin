import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchNotifications} from '../../store/asyncThunk/notificationThunk.ts'
import {NewsRow} from '../../components/card/NewsRow.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import type {LatestNewsProps} from '../../interfaces/types.ts'

export function LatestNews({count} : LatestNewsProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error} = useSelector((state:RootState)=>state.notification);
    const query = {skip:0 , limit:count , token};

    useEffect(()=>{
        const request = dispatch(fetchNotifications(query));
        return ()=>{
            request.abort();
        };
    },[token])

    return(
        <section id="news">
            <SectionHead title="News">{items.length > 0 && <LinkButton to="/notifications" label="All news" variant="btn-text"></LinkButton>}</SectionHead>
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchNotifications(query))}></ErrorState>}
            {!loading && error==='' && items.length===0 && <p>Nothing new.</p>}
            {!loading && error==='' && <div className="flex flex-col gap-[10px]">{items.slice(0 , count).map((item)=><NewsRow key={item.id} notification={item}></NewsRow>)}</div>}
        </section>
    )
}
