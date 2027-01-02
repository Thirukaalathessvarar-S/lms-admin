import {SearchBox} from './SearchBox.tsx'
import {Select} from './Select.tsx'
import {Tabs} from './Tabs.tsx'
import type {ListToolsProps} from '../../interfaces/types.ts'

// search and the counts of a list , each count opens those rows , on a phone from one select
// the first filter has an empty id
export function ListTools({search , placeholder = 'Search' , filterLabel , filters , filter , onSearch , onFilter} : ListToolsProps){
    const options = filters.map((item)=>({value:item.id , label:`${item.id===filter ? `${filterLabel}: ` : ''}${item.label} (${item.count ?? 0})`}));

    return(
        <div className="flex flex-col gap-[12px]">
            <div className={onSearch ? 'flex items-end gap-x-[2%]' : 'hidden max-lg:flex'}>
                {onSearch && <div className="w-[40%] max-lg:w-[49%] max-sm:w-[40%]"><SearchBox name="search" placeholder={placeholder} defaultValue={search} isLive={true} onSearch={onSearch}></SearchBox></div>}
                <div className="hidden max-lg:block w-[49%] max-sm:w-[58%]"><Select key={filter} name="filter" options={options.slice(1)} defaultValue={filter} placeholder={options[0]?.label} isAnyAllowed={true} onChange={onFilter}></Select></div>
            </div>
            <div className="max-lg:hidden"><Tabs items={filters} activeId={filter} onPick={onFilter}></Tabs></div>
        </div>
    )
}
