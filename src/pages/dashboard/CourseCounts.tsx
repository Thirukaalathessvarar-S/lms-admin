import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {courseStatusOptions} from '../../constants/menuProps.ts'
import {Panel} from '../../components/common/Panel.tsx'
import {DonutChart} from '../../components/common/DonutChart.tsx'
import type {DonutSegment} from '../../interfaces/types.ts'

const tones: {[status:string]:DonutSegment['tone']} = {approved:'primary' , pending:'accent' , changes_requested:'headline' , rejected:'headline' , draft:'secondary' , unpublished:'surface'};

// how many courses are in each state
export function CourseCounts(){
    const mine = useSelector((state:RootState)=>state.course.mine);
    const segments = courseStatusOptions.map((option)=>({label:option.label , value:mine.filter((course)=>course.status===option.value).length , tone:tones[option.value]})).filter((segment)=>segment.value > 0);

    if(mine.length===0){
        return null
    }
    return(
        <Panel id="course-counts" title="Your Courses">
            <DonutChart segments={segments} caption="courses"></DonutChart>
        </Panel>
    )
}
