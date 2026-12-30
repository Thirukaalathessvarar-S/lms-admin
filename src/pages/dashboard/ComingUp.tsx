import {useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCourseOutlook} from '../../store/asyncThunk/enrollmentThunk.ts'
import {activeCourseIds} from '../../utils/activeCourses.ts'
import {findComing} from '../../utils/outlook.ts'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ComingRow} from './ComingRow.tsx'

const SHORT_LIST = 5;

export function ComingUp(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , courses , outlooks , loadingOutlook , outlookError} = useSelector((state:RootState)=>state.studentEnrollment);
    const [isLong , setLong] = useState<boolean>(false);
    const coming = findComing(outlooks , courses);
    const shown = isLong ? coming : coming.slice(0 , SHORT_LIST);

    return(
        <section id="coming-up" className="flex flex-col gap-[20px]">
            <ListHead title="Up Next" count={coming.length > 0 ? `${coming.length}\u00a0to\u00a0do` : undefined}></ListHead>
            {loadingOutlook && coming.length===0 && <Loader kind="rows" count={3}></Loader>}
            {outlookError!=='' && <FailNote message="Your dates and deadlines did not load." onRetry={()=>dispatch(fetchCourseOutlook({ids:activeCourseIds(items) , token}))}></FailNote>}
            {shown.length > 0 && <div className="flex flex-col gap-[24px]">{shown.map((item , index)=><ComingRow key={item.id} item={item} isMain={index===0}></ComingRow>)}</div>}
            {coming.length > SHORT_LIST && <div><Button label={isLong ? 'Show fewer' : `Show all ${coming.length}`} icon={isLong ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down'} variant="tap-link" onClick={()=>setLong(!isLong)}></Button></div>}
        </section>
    )
}
