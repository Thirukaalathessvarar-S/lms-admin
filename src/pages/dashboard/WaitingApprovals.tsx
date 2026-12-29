import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {timeAgo} from '../../utils/format.ts'
import {Panel} from '../../components/common/Panel.tsx'
import {CountLink} from '../../components/common/CountLink.tsx'
import {DashboardRow} from '../../components/card/DashboardRow.tsx'
import type {ApprovalItem} from '../../interfaces/types.ts'

const kindWords = {course:'New course' , revision:'Change to a live course' , review:'Review'};

function pathOf(item:ApprovalItem){
    if(item.kind==='course'){
        return `/courses/${item.id}`;
    }
    return item.kind==='revision' ? `/revisions/${item.id}` : '/approvals?tab=reviews';
}

export function WaitingApprovals(){
    const approvals = useSelector((state:RootState)=>state.dashboard.summary?.approvals);

    if(!approvals){
        return null;
    }
    const total = approvals.courses + approvals.revisions + approvals.reviews;
    const more = total - approvals.items.length;

    return(
        <Panel id="waiting" title="Waiting for Approval">
            {total===0 && <p>Nothing waits for approval.</p>}
            {total > 0 &&
                <div className="flex flex-col gap-[10px]">
                    <CountLink to="/approvals?tab=courses" label="New courses" count={approvals.courses}></CountLink>
                    <CountLink to="/approvals?tab=changes" label="Changes to live courses" count={approvals.revisions}></CountLink>
                    <CountLink to="/approvals?tab=reviews" label="Student reviews" count={approvals.reviews}></CountLink>
                    <p className="label mt-[6px]">Waiting longest</p>
                    {approvals.items.map((item)=><DashboardRow key={item.id} to={pathOf(item)} title={item.courseTitle} text={`${kindWords[item.kind]} · ${item.personName} · ${timeAgo(item.waitingSince)}`}></DashboardRow>)}
                    {more > 0 && <Link to="/approvals" className="small-text link">and {more} more</Link>}
                </div>
            }
        </Panel>
    )
}
