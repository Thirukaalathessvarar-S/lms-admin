import {useEffect} from 'react'
import {Navigate , useParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {findLink} from '../store/asyncThunk/linkThunk.ts'
import {Button} from '../components/common/Button.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'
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
    if(error===''){
        return <div className="staff-page"><Loader kind="record"></Loader></div>
    }
    // the backend's own words mean the item is gone or closed to this person , another try changes nothing
    const canRetry = error==='could not open this link';
    return(
        <div className="staff-page">
            <EmptyState icon={canRetry ? 'fa-solid fa-link' : 'fa-solid fa-map'} title={canRetry ? 'This Link Did Not Open' : 'This Is Not Here Any More'} text={canRetry ? 'Check your connection and try again.' : 'It was deleted, or it belongs to a course you do not teach.'}>
                {canRetry && <Button label="Try again" icon="fa-solid fa-rotate-right" onClick={()=>dispatch(findLink({kind , id , token}))}></Button>}
                <LinkButton to="/courses" label="See your courses" variant={canRetry ? 'btn-line' : 'btn'}></LinkButton>
            </EmptyState>
        </div>
    )
}
