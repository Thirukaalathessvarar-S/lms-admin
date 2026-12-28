import {useEffect} from 'react'
import {useSearchParams} from 'react-router'

// the page number lives in the address , so back and refresh keep it
export default function usePager(pageSize:number , total:number , loading:boolean){
    const [searchParams , setSearchParams] = useSearchParams();
    const page = Math.max(1 , Math.floor(Number(searchParams.get('page'))) || 1);

    function setPage(next:number){
        const params = new URLSearchParams(searchParams);
        params.set('page' , String(next));
        setSearchParams(params);
    }

    // the last row of the last page is gone , one page back
    useEffect(()=>{
        if(!loading && total > 0 && (page - 1) * pageSize >= total){
            setPage(Math.ceil(total / pageSize));
        }
    },[loading , total , page])

    return {page , skip:(page - 1) * pageSize , setPage};
}
