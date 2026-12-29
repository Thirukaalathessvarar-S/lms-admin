import {activityText} from '../../constants/activityText.ts'
import {activityDetail} from '../../utils/activityDetail.ts'
import {formatDateTime , timeAgo} from '../../utils/format.ts'
import {Button} from '../common/Button.tsx'
import type {ActivityRowProps} from '../../interfaces/types.ts'

export function ActivityRow({activity , onPick} : ActivityRowProps){
    const {actor , targetUser , course , createdAt} = activity;
    const {text , icon , variant} = activityText[activity.action];
    const detail = activityDetail(activity);

    return(
        <div className="notice-row">
            <span className={variant}><i className={icon}></i></span>
            <span className="notice-text">
                <span className="flex flex-wrap items-center gap-[6px]">
                    <Button label={actor.name} title="Show this person only" variant="link" onClick={()=>onPick(actor)}></Button>
                    <span>{text}</span>
                    {targetUser && <Button label={targetUser.name} title="Show this person only" variant="link" onClick={()=>onPick(targetUser)}></Button>}
                </span>
                {course && <span className="small-text wrap-anywhere">{course.title}</span>}
                {detail && <span className="small-text">{detail}</span>}
            </span>
            <span className="notice-time"><span className="eyebrow">{timeAgo(createdAt)}</span><span className="small-text">{formatDateTime(createdAt)}</span></span>
        </div>
    )
}
