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
        <section id="news" className="flex flex-col gap-[16px]">
            <NewsBoard
                heading={<div className="flex flex-wrap items-center gap-[10px]"><h2>News</h2>{unreadCount > 0 && <span className="badge badge-mustard">{unreadCount} new</span>}</div>}
                action={<LinkButton to="/notifications" label="View all" variant="btn-quiet"></LinkButton>}
                rows={items.slice(0 , 5).map((item)=><StudentNewsRow key={item.id} notification={item}></StudentNewsRow>)}
            ></NewsBoard>
        </section>
    )
}
