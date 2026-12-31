import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {formatDate} from '../../utils/format.ts'
import {hasRole} from '../../utils/roles.ts'
import {Avatar} from '../common/Avatar.tsx'
import {Meter} from '../common/Meter.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {StudentRowProps} from '../../interfaces/types.ts'

// one student of a course , the student's own page is for admins only
export function StudentRow({student , onRemove} : StudentRowProps){
    const role = useSelector((state:RootState)=>state.auth.user?.role);
    const isAdmin = hasRole(role , 'admin');

    return(
        <div className="list-row">
            <Avatar name={student.studentName}></Avatar>
            <div className="list-body">
                <div className="list-text">
                    {isAdmin ? <Link to={`/students/${student.studentId}`} className="tile-link"><span className="card-title">{student.studentName}</span></Link> : <p className="card-title">{student.studentName}</p>}
                    <div className="flex flex-wrap items-center gap-[8px]"><StatusBadge status={student.status}></StatusBadge>{student.accountStatus==='removed' && <StatusBadge status="account_removed"></StatusBadge>}</div>
                    <p className="meta-line">
                        <span><i className="fa-solid fa-calendar-plus meta-icon"></i> Joined {formatDate(student.enrolledAt)}</span>
                        <span><i className="fa-solid fa-calendar-check meta-icon"></i> {student.lastAccessedAt ? `Last opened ${formatDate(student.lastAccessedAt)}` : 'Not opened yet'}</span>
                    </p>
                </div>
                <div className="w-[35%] max-sm:w-[100%] flex flex-col gap-[4px]">
                    <p className="small-text">Progress</p>
                    <Meter percent={student.progressPercent}></Meter>
                    {isAdmin && student.status==='active' && <RowMenu title={`More for ${student.studentName}`} label={`More for ${student.studentName}`} actions={[{label:'Remove from course' , icon:'fa-solid fa-user-minus' , onPick:()=>onRemove(student.studentId)}]}></RowMenu>}
                </div>
            </div>
        </div>
    )
}
