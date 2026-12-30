import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {findComing} from '../../utils/outlook.ts'
import {countWord , formatDay} from '../../utils/format.ts'
import {fullName} from '../../utils/names.ts'
import {Avatar} from '../../components/common/Avatar.tsx'

export function WelcomeHead(){
    const user = useSelector((state:RootState)=>state.auth.user);
    const {items , courses , outlooks , loadingOutlook , outlookError} = useSelector((state:RootState)=>state.studentEnrollment);
    const summary = useSelector((state:RootState)=>state.studentSummary.summary);
    const coming = findComing(outlooks , courses);
    const lateCount = coming.filter((item)=>item.state==='late').length;
    const hasActive = items.some((item)=>item.status==='active');

    // counts the same items as the list under it
    function friendlyLine(){
        if(items.length===0){
            return 'Find a course and start with the first lesson.';
        }
        if(!hasActive){
            return 'No course is open right now. Pick your next one when you are ready.';
        }
        if(loadingOutlook){
            return 'Looking at what comes next for you.';
        }
        if(outlookError!==''){
            return 'Pick up where you left off.';
        }
        if(coming[0]?.state==='running'){
            return 'Your exam clock is still running. Go back to it first.';
        }
        if(lateCount > 0){
            return `${countWord(coming.length , 'thing')} on your list, ${lateCount} late. Start with the late one.`;
        }
        if(coming.length > 0){
            return `${countWord(coming.length , 'thing')} on your list. The nearest date is ${formatDay(coming[0].at)}.`;
        }
        if(summary && summary.lessonsThisWeek > 0){
            return `You finished ${countWord(summary.lessonsThisWeek , 'lesson')} this week, and nothing is due.`;
        }
        return 'A fresh start this week: pick up where you left off.';
    }

    return(
        <section id="welcome" className="welcome-head">
            <Avatar name={fullName(user)} url={user?.avatarUrl} isLarge={true}></Avatar>
            <div className="flex-1"><h1>Welcome back, {user?.firstName}</h1><p className="mt-[4px]">{friendlyLine()}</p></div>
        </section>
    )
}
