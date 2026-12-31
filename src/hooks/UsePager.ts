import {useEffect , useRef} from 'react'
import toast from 'react-hot-toast'
import {useSearchParams} from 'react-router'

// the page number lives in the address , so back and refresh keep it
export default function usePager(pageSize:number , total:number , loading:boolean , listId = ''){
    const [searchParams , setSearchParams] = useSearchParams();
    const isSeenRef = useRef<boolean>(false);
    const page = Math.max(1 , Math.floor(Number(searchParams.get('page'))) || 1);

    // listId : a new page starts at the top of that list , and a link to a page past the end says so
    function setPage(next:number){
        const params = new URLSearchParams(searchParams);
        params.set('page' , String(next));
        setSearchParams(params);
        if(listId!==''){
            document.getElementById(listId)?.scrollIntoView();
        }
    }

    // the last row of the last page is gone , one page back
    useEffect(()=>{
        if(!loading && total > 0 && (page - 1) * pageSize >= total){
            setPage(Math.ceil(total / pageSize));
            if(listId!=='' && !isSeenRef.current){
                toast('that page is not here any more, so the last page is shown');
            }
        }
        if(!loading){
            isSeenRef.current = true;
        }
    },[loading , total , page])

    return {page , skip:(page - 1) * pageSize , setPage};
}
