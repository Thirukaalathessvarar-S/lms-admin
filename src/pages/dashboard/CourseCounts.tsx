import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {courseStatusOptions} from '../../constants/menuProps.ts'

// how many courses are in each state , read by the list beside it
export function CourseCounts(){
    const mine = useSelector((state:RootState)=>state.course.mine);
    const bars = courseStatusOptions.map((option)=>({...option , count:mine.filter((course)=>course.status===option.value).length})).filter((bar)=>bar.count > 0);

    if(mine.length===0){
        return null
    }
    return(
        <section id="course-counts" className="fact-panel">
            <h3>Your Courses</h3>
            {bars.map((bar)=>(
                <div key={bar.value} className="flex flex-col gap-[4px]">
                    <div className="flex justify-between gap-[12px]"><span>{bar.label}</span><span className="label">{bar.count}</span></div>
                    <div className="progress-track"><span className={`progress-bar w-[${Math.round(bar.count / mine.length * 100)}%]`}></span></div>
                </div>
            ))}
        </section>
    )
}
