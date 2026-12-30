import {Button} from './Button.tsx'
import type {SideTabsProps} from '../../interfaces/types.ts'

// tabs in a column , what is picked opens beside them
export function SideTabs({items , activeId , onPick , rowAction} : SideTabsProps){
    return(
        <div className="flex flex-col gap-[6px]">
            {items.map((item)=>(
                <div key={item.id} className="flex items-center gap-[6px]">
                    <Button label="" icon={item.icon} variant={item.id===activeId ? 'side-tab side-tab-active' : 'side-tab'} onClick={()=>onPick(item.id)}><span>{item.label}</span></Button>
                    {rowAction && rowAction(item.id)}
                </div>
            ))}
        </div>
    )
}
