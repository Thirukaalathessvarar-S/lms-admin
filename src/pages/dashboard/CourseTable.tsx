import {useEffect} from 'react'
import {Link , useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCourses} from '../../store/asyncThunk/courseThunk.ts'
import {formatDate , formatPrice} from '../../utils/format.ts'
import {hasRole} from '../../utils/roles.ts'
import {Panel} from '../../components/common/Panel.tsx'
import {DataTable} from '../../components/common/DataTable.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'

const SHOWN = 5;
const columns = [{label:'Course' , width:'w-[46%]'} , {label:'Price' , width:'w-[14%]'} , {label:'Status' , width:'w-[20%]'} , {label:'Created' , width:'w-[14%]'}];

// an admin sees the newest live courses , a teacher their own
export function CourseTable(){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {items , mine} = useSelector((state:RootState)=>state.course);
    const isAdmin = hasRole(user?.role , 'admin');
    const courses = (isAdmin ? items : mine).slice(0 , SHOWN);

    useEffect(()=>{
        if(!isAdmin){
            return;
        }
        const request = dispatch(fetchCourses({skip:0 , limit:SHOWN , token:accessToken ?? ''}));
        return ()=>{
            request.abort();
        };
    },[isAdmin , accessToken])

    if(courses.length===0){
        return null
    }
    return(
        <Panel id="course-table" title={isAdmin ? 'Live Courses' : 'My Courses'} action={<LinkButton to="/courses" label="All courses" variant="btn-text"></LinkButton>}>
            <DataTable columns={columns}>
                {courses.map((course)=>(
                    <div key={course.id} className="data-row">
                        <div className="data-cell w-[46%]"><Link to={`/courses/${course.id}`} className="card-title link">{course.title}</Link><p className="small-text truncate">{course.category}</p></div>
                        <div className="data-cell w-[14%]"><p className="label">{formatPrice(course.price)}</p></div>
                        <div className="data-cell w-[20%]"><StatusBadge status={course.status} isDot></StatusBadge></div>
                        <div className="data-cell w-[14%]"><p className="small-text">{formatDate(course.createdAt)}</p></div>
                        <div className="data-menu"><RowMenu title={`Actions for ${course.title}`} actions={[{label:'Open' , icon:'fa-solid fa-folder-open' , onPick:()=>navigate(`/courses/${course.id}`)}]}></RowMenu></div>
                    </div>
                ))}
            </DataTable>
        </Panel>
    )
}
