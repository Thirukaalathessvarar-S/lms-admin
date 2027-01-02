import type {TabItem} from '../interfaces/types.ts'

// tabs as the options of one field , the picked one also says where it stands
export function partOptions(items:TabItem[] , activeId:string){
    return items.map((item , index)=>({value:item.id , label:item.id===activeId ? `${item.label}, part ${index + 1} of ${items.length}` : item.label}));
}
