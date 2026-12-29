import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {StudentNewsRow} from '../../components/card/StudentNewsRow.tsx'
import {Panel} from '../../components/common/Panel.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'

export function RecentNews(){
    const {items , unreadCount} = useSelector((state:RootState)=>state.studentNotification);

    if(items.length===0){
        return null;
    }
    return(
        <Panel id="news" title="News" newCount={unreadCount} action={<LinkButton to="/notifications" label="View all" variant="btn-secondary btn-small"></LinkButton>}>
            <div className="notice-list">{items.slice(0 , 5).map((item)=><StudentNewsRow key={item.id} notification={item}></StudentNewsRow>)}</div>
        </Panel>
    )
}
