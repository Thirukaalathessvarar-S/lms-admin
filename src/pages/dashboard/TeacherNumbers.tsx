import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {Loader} from '../../components/common/Loader.tsx'
import {StatTile} from '../../components/common/StatTile.tsx'
import type {WeekCounts} from '../../interfaces/types.ts'

function weekNote(counts:WeekCounts){
    const change = counts.thisWeek - counts.previousWeek;
    if(change===0){
        return {noteIcon:'fa-solid fa-equals' , note:`${counts.thisWeek} this week, the same as last week`};
    }
    return {noteIcon:change < 0 ? 'fa-solid fa-arrow-trend-down' : 'fa-solid fa-arrow-trend-up' , note:`${counts.thisWeek} this week, ${Math.abs(change)} ${change > 0 ? 'more' : 'fewer'} than last week`};
}

export function TeacherNumbers(){
    const {summary , loading , error} = useSelector((state:RootState)=>state.dashboard);

    if(loading){
        return <section id="numbers" className="flex flex-col gap-[20px]"><h2>Your Numbers</h2><Loader kind="tiles" count={4}></Loader></section>
    }
    if(error!=='' || !summary){
        return null;     // the line under To Mark says what did not load
    }
    const {totals} = summary;
    // the students of each course are in the list further down
    const tiles = [
        {icon:'fa-solid fa-user-graduate' , label:'Students' , value:totals.students , to:'#completion'},
        {icon:'fa-solid fa-bolt' , label:'Active in the last 7 days' , value:totals.activeStudents , to:'#completion'},
        {icon:'fa-solid fa-book-open' , label:'Live courses' , value:totals.liveCourses , to:'/courses?status=approved'},
        {icon:'fa-solid fa-user-check' , label:'Enrollments so far' , value:totals.enrollments , to:'#completion' , ...weekNote(totals.newEnrollments)}
    ];

    return(
        <section id="numbers" className="flex flex-col gap-[20px]">
            <h2>Your Numbers</h2>
            <div className="tile-row">
                {tiles.map((tile)=><div key={tile.label} className="w-[48%] flex"><StatTile {...tile}></StatTile></div>)}
            </div>
        </section>
    )
}
