import type {ListMark , PageQuery} from '../interfaces/types.ts'

// notes which list is asked for , true when the same one is read again , its rows then stay on screen
// the counts stay while the search or the filter of a list changes , another list starts without
export function openList(mark:ListMark , id:string , query:PageQuery){
    const key = [id , query.skip , query.limit , query.search , query.status , query.sort , query.token].join('|');
    const isAgain = mark.key===key;
    if(mark.id!==id){
        mark.counts = {};
    }
    mark.id = id;
    mark.key = key;
    return isAgain;
}
