import {useEffect} from 'react'
import {Navigate , useParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {findLink} from '../store/asyncThunk/linkThunk.ts'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {Loader} from '../components/common/Loader.tsx'
import type {OpenLinkProps} from '../interfaces/types.ts'

// notifications link to one lesson , submission or attempt , this finds the page that shows it
export function OpenLink({kind} : OpenLinkProps){
    const {id = ''} = useParams();
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {key , path , error} = useSelector((state:RootState)=>state.link);

    useEffect(()=>{
        const request = dispatch(findLink({kind , id , token}));
        return ()=>{
            request.abort();
        };
    },[kind , id , token])

    if(key===`${kind}/${id}` && path!==''){
        return <Navigate to={path} replace={true}></Navigate>
    }
    return error!=='' ? <ErrorState message={error} onRetry={()=>dispatch(findLink({kind , id , token}))}></ErrorState> : <Loader kind="panel"></Loader>
}
