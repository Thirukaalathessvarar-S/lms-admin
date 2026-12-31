import useAction from '../../hooks/UseAction.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {countWord} from '../../utils/format.ts'
import {Button} from '../common/Button.tsx'
import {EmptyState} from '../common/EmptyState.tsx'
import {FailNote} from '../common/FailNote.tsx'
import {ListHead} from '../common/ListHead.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {DeletedListProps} from '../../interfaces/types.ts'

export function DeletedList({items , waitingIds , onRestore} : DeletedListProps){
    const {busyId , failId , failText , runAction} = useAction();
    const listClass = useStillList(items.length);

    return(
        <div className="flex flex-col gap-[20px]">
            <ListHead title="Deleted" count={items.length > 0 ? countWord(items.length , 'item') : undefined} text="Students do not see these. Restore one to bring it back."></ListHead>
            {items.length===0 && <EmptyState icon="fa-solid fa-trash" title="Nothing Deleted" text="What you delete can be restored from here."></EmptyState>}
            <div className={listClass}>
                {items.map((item)=>(
                    <div key={item.id} className="list-row">
                        <span className="icon-box"><i className="fa-solid fa-trash"></i></span>
                        <div className="list-body">
                            <div className="list-text"><p className="card-title wrap-anywhere">{item.title}</p>{waitingIds.includes(item.id) && <StatusBadge status="will_restore"></StatusBadge>}{failId===item.id && <FailNote message={failText}></FailNote>}</div>
                            {!waitingIds.includes(item.id) && <div className="list-action"><Button label={`Restore ${shortTitle(item.title)}`} icon="fa-solid fa-rotate-left" variant="btn-line" isLoading={busyId===item.id} onClick={()=>runAction(item.id , ()=>onRestore(item.id))}></Button></div>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
