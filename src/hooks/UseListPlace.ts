import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useSearchParams} from 'react-router'
import type {ListPlace} from '../interfaces/types.ts'

// search , filter and sort live in the address , so back , reload and a shared link show the same list
export default function useListPlace(places:ListPlace[]){
    const [searchParams , setSearchParams] = useSearchParams();
    const wrong = places.filter((place)=>place.values && searchParams.has(place.name) && !place.values.includes(searchParams.get(place.name) ?? ''));

    function readPlace(name:string){
        return wrong.some((place)=>place.name===name) ? '' : searchParams.get(name) ?? '';
    }

    // search and filters work on the open page , another tab is another list and starts on page 1
    // typing adds no step to the history
    function setPlace(name:string , value:string , isTyping = false){
        const params = new URLSearchParams(searchParams);
        if(name==='tab'){
            params.delete('page');
        }
        params.set(name , value);
        if(value===''){
            params.delete(name);
        }
        setSearchParams(params , {replace:isTyping});
    }

    useEffect(()=>{
        if(wrong.length===0){
            return;
        }
        const params = new URLSearchParams(searchParams);
        wrong.forEach((place)=>params.delete(place.name));
        setSearchParams(params , {replace:true});
        toast('that link asks for a list that is not here, so everything is shown');
    },[wrong.length])

    return {readPlace , setPlace};
}
