import {Button} from './Button.tsx'
import type {TabsProps} from '../../interfaces/types.ts'

export function Tabs({items , activeId , onPick , children} : TabsProps){
    return(
        <div className="line-bar">
            <div className="line-tabs">
            {items.map((item)=>(
                <Button key={item.id} label={item.count===undefined ? item.label : `${item.label} (${item.count})`} icon={item.icon} variant={item.id===activeId ? 'line-tab line-tab-active' : 'line-tab'} onClick={()=>onPick(item.id)}></Button>
            ))}
            </div>
            {children}
        </div>
    )
}
