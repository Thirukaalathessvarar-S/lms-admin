import {useEffect} from 'react'
import {NavLink , useLocation} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchWaiting} from '../../store/asyncThunk/courseThunk.ts'
import {sidebarLinks , studentSidebarLinks} from '../../constants/menuProps.ts'
import {hasRole} from '../../utils/roles.ts'
import type {SideMenuProps} from '../../interfaces/types.ts'

export function SideMenu({onPick} : SideMenuProps){
    const dispatch = useDispatch<AppDispatch>();
    const {pathname} = useLocation();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const waiting = useSelector((state:RootState)=>state.course.waiting);
    const isAdmin = hasRole(user?.role , 'admin');
    const waitingCount = waiting.courses + waiting.changes + waiting.reviews + waiting.testimonials;
    const isCoursePage = ['/exams/' , '/quizzes/' , '/assignments/' , '/course-page/' , '/teachers/'].some((start)=>pathname.startsWith(start));     // work of a course , outside /courses
    const menu = user?.role==='student' ? studentSidebarLinks : sidebarLinks;
    const links = menu.filter((link)=>hasRole(user?.role , link.minimum));
    const groups = ['Work' , 'Learn' , 'People' , 'Account'].filter((group)=>links.some((link)=>link.group===group));

    // a teacher can send something in at any time , so the number is read again on every page
    useEffect(()=>{
        if(!isAdmin){
            return;
        }
        const request = dispatch(fetchWaiting(accessToken ?? ''));
        return ()=>{
            request.abort();
        };
    },[pathname , isAdmin , accessToken])

    return(
        <nav className="flex flex-col gap-[24px]">
            {groups.map((group)=>(
                <div key={group} className="flex flex-col gap-[4px]">
                    <p className="side-group">{group}</p>
                    {links.filter((link)=>link.group===group).map((link)=>(
                        <NavLink key={link.to} to={link.to} end={link.to==='/'} onClick={onPick} className={({isActive})=>isActive || (isCoursePage && link.to==='/courses') || (link.to==='/' && pathname==='/dashboard') ? 'menu-link menu-link-active' : 'menu-link'}>
                            <i className={`${link.icon} fa-fw`}></i>{link.label}
                            {link.to==='/approvals' && waitingCount > 0 && <span className="badge-count ml-auto">{waitingCount}</span>}
                        </NavLink>
                    ))}
                </div>
            ))}
        </nav>
    )
}
