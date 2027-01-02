import {useState} from 'react'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {glue} from '../../utils/format.ts'
import {teacherDates} from '../../utils/teacherDates.ts'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {TeacherDateRow} from './TeacherDateRow.tsx'

const SHORT_LIST = 5;

export function TeacherDates(){
    const {summary , loading , error} = useSelector((state:RootState)=>state.dashboard);
    const [isOpen , setOpen] = useState<boolean>(false);
    const dates = summary ? teacherDates(summary) : [];
    const shown = isOpen ? dates : dates.slice(0 , SHORT_LIST);

    if(!loading && error!==''){
        return null;     // the line under To Mark says what did not load
    }
    return(
        <section id="upcoming" className="flex flex-col gap-[20px]">
            <ListHead title="Coming Up" count={!loading && dates.length > 0 ? glue(`${dates.length} planned`) : undefined} text={!loading && dates.length > 0 ? 'Live classes, assignments and exams, the soonest first' : undefined}></ListHead>
            {loading && <Loader kind="list" count={1}></Loader>}
            {!loading && dates.length===0 && <div className="flex flex-col items-start"><p>No class, assignment or exam has a date ahead. You plan them on a course page.</p><LinkButton to="/courses" label="Pick a course" icon="fa-solid fa-arrow-right" variant="tap-link"></LinkButton></div>}
            {!loading && dates.length > 0 && <div className="work-list">{shown.map((item)=><TeacherDateRow key={item.id} item={item}></TeacherDateRow>)}</div>}
            {!loading && dates.length > shown.length && <div><Button label={`Show ${dates.length - shown.length} more`} icon="fa-solid fa-chevron-down" variant="tap-link" onClick={()=>setOpen(true)}></Button></div>}
        </section>
    )
}
