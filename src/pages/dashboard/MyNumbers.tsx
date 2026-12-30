import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchStudentSummary} from '../../store/asyncThunk/dashboardThunk.ts'
import {formatWatched} from '../../utils/format.ts'
import {FailNote} from '../../components/common/FailNote.tsx'
import {StatTile} from '../../components/common/StatTile.tsx'
import type {MyNumbersProps} from '../../interfaces/types.ts'

export function MyNumbers({isWide} : MyNumbersProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const doneCount = useSelector((state:RootState)=>state.studentEnrollment.items.filter((item)=>item.status==='completed').length);
    const {summary , error} = useSelector((state:RootState)=>state.studentSummary);
    const average = summary?.averageScorePercent ?? null;
    const tiles = [
        {icon:'fa-solid fa-book-open' , value:summary?.lessonsThisWeek ?? '-' , label:'Lessons this week'},
        {icon:'fa-solid fa-clock' , value:summary ? formatWatched(summary.watchedSeconds ?? 0) : '-' , label:'Watched so far'},
        {icon:'fa-solid fa-flag-checkered' , value:doneCount , label:'Courses finished'},
        ...(average===null ? [] : [{icon:'fa-solid fa-clipboard-check' , value:`${average}%` , label:'Test average so far'}])
    ];

    if(error!==''){
        return <section id="my-numbers" className="flex flex-col gap-[20px]"><h2>Your Numbers</h2><FailNote message="Your numbers did not load." onRetry={()=>dispatch(fetchStudentSummary(token))}></FailNote></section>
    }
    return(
        <section id="my-numbers" className="flex flex-col gap-[20px]">
            <h2>Your Numbers</h2>
            <div className={isWide ? 'tile-row md:justify-start md:gap-x-[2%]' : 'tile-row'}>
                {tiles.map((tile)=><div key={tile.label} className={isWide ? 'w-[23%] max-md:w-[48%] flex' : 'w-[48%] flex'}><StatTile icon={tile.icon} value={tile.value} label={tile.label}></StatTile></div>)}
            </div>
        </section>
    )
}
