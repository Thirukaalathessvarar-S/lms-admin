import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {courseStatusOptions} from '../../constants/menuProps.ts'
import {hasRole} from '../../utils/roles.ts'
import {FilterSelect} from '../../components/common/FilterSelect.tsx'
import {SearchBox} from '../../components/common/SearchBox.tsx'
import {Select} from '../../components/common/Select.tsx'
import {Tabs} from '../../components/common/Tabs.tsx'
import type {CourseToolsProps} from '../../interfaces/types.ts'

const listOptions = [{id:'live' , label:'Live'} , {id:'waiting' , label:'Waiting'} , {id:'mine' , label:'Mine'}];

// search , sort and the counts by status , each count opens that status
export function CourseTools({courses , tab , search , status , sort , isPaged , onPlace , onTab} : CourseToolsProps){
    const user = useSelector((state:RootState)=>state.auth.user);
    const isAdmin = hasRole(user?.role , 'admin');
    const counts = courseStatusOptions.map((option)=>({id:option.value , label:option.label , count:courses.filter((course)=>course.status===option.value).length})).filter((item)=>item.count > 0 || item.id===status);
    const statuses = [{id:'' , label:'All' , count:courses.length} , ...counts];

    return(
        <div className="flex flex-col gap-[16px]">
            <div className="flex flex-wrap items-end gap-x-[2%] gap-y-[12px]">
                {courses.length > 0 && <div className="w-[36%] max-md:w-[100%]"><SearchBox name="search" placeholder={isPaged ? 'Search this page' : 'Search your list'} defaultValue={search} isLive={true} onSearch={(text)=>onPlace('q' , text , true)}></SearchBox></div>}
                {courses.length > 0 && tab==='mine' && <div className="hidden max-md:block w-[49%]"><Select key={status} label="Status" name="status" options={counts.map((item)=>({value:item.id , label:`${item.label} (${item.count})`}))} defaultValue={status} placeholder={`All (${courses.length})`} isAnyAllowed={true} onChange={(value)=>onPlace('status' , value)}></Select></div>}
                {courses.length > 0 && <div className="w-[24%] max-md:w-[49%]"><Select key={sort} label="Sort by:" name="sort" options={[{value:'newest' , label:'Newest'} , {value:'title' , label:'A to Z'} , {value:'rating' , label:'Best rated'}]} defaultValue={sort} onChange={(value)=>onPlace('sort' , value==='newest' ? '' : value)}></Select></div>}
                {isAdmin && <div className="ml-auto max-md:ml-[0px] w-[24%] max-md:w-[49%]"><FilterSelect items={listOptions} activeId={tab} onPick={onTab}></FilterSelect></div>}
            </div>
            {tab==='mine' && courses.length > 0 && <div className="max-md:hidden"><Tabs items={statuses} activeId={status} onPick={(id)=>onPlace('status' , id)}></Tabs></div>}
        </div>
    )
}
