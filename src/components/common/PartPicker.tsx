import {SearchSelect} from './SearchSelect.tsx'
import {Select} from './Select.tsx'
import {SideTabs} from './SideTabs.tsx'
import type {PartPickerProps} from '../../interfaces/types.ts'

const LONG_LIST = 15;

// a column of tabs beside what is picked , one field on a small screen or when the list is long
export function PartPicker({label , items , activeId , onPick} : PartPickerProps){
    const options = items.map((item)=>({value:item.id , label:item.label}));

    if(items.length > LONG_LIST){
        return <SearchSelect key={activeId} label={label} name="part" options={options} defaultValue={activeId} onChange={(id)=>onPick(id || activeId)}></SearchSelect>
    }
    return(
        <>
            <div className="max-lg:hidden"><SideTabs items={items} activeId={activeId} onPick={onPick}></SideTabs></div>
            <div className="hidden max-lg:block"><Select key={activeId} label={`${label}, ${items.length} in all`} name="part" options={options} defaultValue={activeId} onChange={onPick}></Select></div>
        </>
    )
}
