import type {RevisionItem} from '../interfaces/types.ts'

// the lists of the api hold only what is live , these join the waiting changes to them

// the badge of a live row , empty when nothing about it waits
export function changeStatus(items:RevisionItem[] | undefined , id:string){
    const item = items?.find((change)=>change.id===id);
    if(!item){
        return '';
    }
    if(item.action==='delete'){
        return 'will_delete';
    }
    return item.action==='restore' ? 'will_restore' : 'change_waiting';
}

export function waitingContent(items:RevisionItem[] | undefined , id:string){
    return items?.find((change)=>change.id===id)?.content ?? {};
}

export function newItems(items:RevisionItem[] | undefined){
    return (items ?? []).filter((item)=>item.isNew);
}
