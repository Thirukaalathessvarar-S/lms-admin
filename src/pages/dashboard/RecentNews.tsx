import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {NewsBoard} from '../../components/card/NewsBoard.tsx'
import {StudentNewsRow} from '../../components/card/StudentNewsRow.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'

export function RecentNews(){
    const {items , unreadCount} = useSelector((state:RootState)=>state.studentNotification);

    if(items.length===0){
        return null;
    }
    return(
        <section id="news" className="news-list flex flex-col gap-[8px]">
            <NewsBoard
                heading={<div className="flex flex-wrap items-center gap-[10px]"><h2>News</h2>{unreadCount > 0 && <span className="count-pill">{unreadCount}&nbsp;new</span>}</div>}
                action={<LinkButton to="/notifications" label="See all notifications" variant="tap-link"></LinkButton>}
                rows={items.slice(0 , 3).map((item)=><StudentNewsRow key={item.id} notification={item}></StudentNewsRow>)}
            ></NewsBoard>
        </section>
    )
}
