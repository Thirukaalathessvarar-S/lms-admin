import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {StatBlock} from '../../components/common/StatBlock.tsx'
import type {WeekCounts} from '../../interfaces/types.ts'

function changeText(counts:WeekCounts){
    return `+${counts.thisWeek} this week, ${counts.previousWeek} the week before`;
}

export function Totals(){
    const summary = useSelector((state:RootState)=>state.dashboard.summary);

    if(!summary){
        return null;
    }
    const {totals} = summary;
    const isSchool = summary.scope==='school';
    const coursesPath = isSchool ? '/courses' : '/courses/mine';
    const studentsPath = isSchool ? '/users?role=student' : '/courses/mine';
    const blocks = [
        {icon:'fa-solid fa-user-graduate' , label:'Students' , value:totals.students , to:studentsPath , change:totals.newStudents ? changeText(totals.newStudents) : undefined},
        {icon:'fa-solid fa-chalkboard-user' , label:'Teachers' , value:totals.teachers , to:'/users?role=teacher' , change:undefined},
        {icon:'fa-solid fa-book-open' , label:'Live courses' , value:totals.liveCourses , to:coursesPath , change:undefined},
        {icon:'fa-solid fa-user-check' , label:'Enrollments' , value:totals.enrollments , to:isSchool ? '/reports' : coursesPath , change:changeText(totals.newEnrollments)},
        {icon:'fa-solid fa-bolt' , label:'Active in 7 days' , value:totals.activeStudents , to:studentsPath , change:undefined}
    ];
    // a teacher gets no count of teachers
    const shown = blocks.filter((block)=>block.value!==null);

    return(
        <section id="totals" className="flex flex-wrap items-stretch gap-[12px]">
            {shown.map((block)=>(
                <div key={block.label} className={`${isSchool ? 'w-[19%] max-lg:w-[32%]' : 'w-[24%] max-lg:w-[48%]'} max-md:w-[48%] max-sm:w-[100%] flex flex-col`}>
                    <StatBlock icon={block.icon} value={block.value ?? 0} label={block.label} to={block.to} change={block.change}></StatBlock>
                </div>
            ))}
        </section>
    )
}
