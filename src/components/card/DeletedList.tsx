import {Button} from '../common/Button.tsx'
import {EmptyState} from '../common/EmptyState.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {DeletedListProps} from '../../interfaces/types.ts'

export function DeletedList({items , waitingIds , savingId , onRestore} : DeletedListProps){
    return(
        <div className="flex flex-col gap-[10px]">
            <h3>Deleted</h3>
            {items.length===0 && <EmptyState icon="fa-solid fa-trash" title="Nothing Deleted" text="What you delete can be restored from here."></EmptyState>}
            {items.map((item)=>(
                <div key={item.id} className="row-card">
                    <p className="card-title">{item.title}</p>
                    {waitingIds.includes(item.id) ? <StatusBadge status="will_restore"></StatusBadge> : <Button label="Restore" icon="fa-solid fa-rotate-left" variant="btn-quiet btn-small" isLoading={savingId===item.id} onClick={()=>onRestore(item.id)}></Button>}
                </div>
            ))}
        </div>
    )
}
