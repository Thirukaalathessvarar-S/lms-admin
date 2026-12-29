import {Select} from './Select.tsx'
import type {TabsProps} from '../../interfaces/types.ts'

// picks which list a page shows , sections of a page keep their Tabs
export function FilterSelect({items , activeId , onPick} : TabsProps){
    const options = items.map((item)=>({value:item.id , label:item.count===undefined ? item.label : `${item.label} (${item.count})`}));

    return <Select key={activeId} label="Filter" name="filter" options={options} defaultValue={activeId} onChange={onPick}></Select>
}
