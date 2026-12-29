import type {SectionGroup} from '../interfaces/types.ts'

// lessons next to each other with the same section name share one heading , the order never changes
export function groupBySection<Item>(items:Item[] , sectionOf:(item:Item)=>string | null | undefined){
    const groups: SectionGroup<Item>[] = [];
    items.forEach((item , index)=>{
        const name = sectionOf(item) ?? '';
        const last = groups[groups.length - 1];
        if(last && last.name===name){
            last.items.push(item);
            return;
        }
        groups.push({key:`${index}-${name}` , name , items:[item]});
    });
    return groups;
}
