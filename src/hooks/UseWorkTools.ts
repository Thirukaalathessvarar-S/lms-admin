import useListPlace from './UseListPlace.ts'
import useSettled from './UseSettled.ts'

// search and status of a list of students , the page asks the api for them and the list shows them
export default function useWorkTools(statuses:string[]){
    const {readPlace , setPlace} = useListPlace([{name:'q'} , {name:'show' , values:['' , ...statuses]}]);
    const search = readPlace('q');
    const find = useSettled(search);

    return {search , find , view:readPlace('show') , setPlace};
}
