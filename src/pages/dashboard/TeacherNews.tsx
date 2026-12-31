import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchNotifications} from '../../store/asyncThunk/notificationThunk.ts'
import {NewsRow} from '../../components/card/NewsRow.tsx'
import {NewsBoard} from '../../components/card/NewsBoard.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {Loader} from '../../components/common/Loader.tsx'

const SHORT_LIST = 3;

export function TeacherNews(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , unreadCount , loading , error} = useSelector((state:RootState)=>state.notification);
    const query = {skip:0 , limit:SHORT_LIST , token};
    const isReady = !loading && error==='';

    useEffect(()=>{
        const request = dispatch(fetchNotifications(query));
        return ()=>{
            request.abort();
        };
    },[token])

    return(
        <section id="news" className="news-list flex flex-col gap-[12px]">
            <NewsBoard
                heading={<div className="flex flex-wrap items-center gap-[10px]"><h2>News</h2>{unreadCount > 0 && <span className="count-pill">{unreadCount}&nbsp;new</span>}</div>}
                action={isReady && items.length > 0 && <LinkButton to="/notifications" label="See all notifications" variant="tap-link"></LinkButton>}
                rows={isReady ? items.slice(0 , SHORT_LIST).map((item)=><NewsRow key={item.id} notification={item}></NewsRow>) : []}
            >
                {loading && <Loader kind="list" count={SHORT_LIST}></Loader>}
                {!loading && error!=='' && <FailNote message="Your news did not load." onRetry={()=>dispatch(fetchNotifications(query))}></FailNote>}
                {isReady && items.length===0 && <p>Nothing new. News about your courses and students shows up here.</p>}
            </NewsBoard>
        </section>
    )
}
