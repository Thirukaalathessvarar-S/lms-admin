import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchPendingCourses} from '../../store/asyncThunk/courseThunk.ts'
import {fetchPendingReviews , fetchPendingRevisions} from '../../store/asyncThunk/reviewThunk.ts'
import {Panel} from '../../components/common/Panel.tsx'
import {CountLink} from '../../components/common/CountLink.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'

const SHOWN = 5;

export function WaitingForYou(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const course = useSelector((state:RootState)=>state.course);
    const revision = useSelector((state:RootState)=>state.revision);
    const review = useSelector((state:RootState)=>state.review);
    const loading = course.loading || revision.loading || review.loading;
    const error = course.error || revision.error || review.error;
    const groups = [
        {id:'courses' , title:'New courses' , total:course.pendingTotal},
        {id:'changes' , title:'Changes to live courses' , total:revision.pendingTotal},
        {id:'reviews' , title:'Student reviews' , total:review.pendingTotal}
    ];

    function loadAll(){
        const query = {skip:0 , limit:SHOWN , token};
        return [dispatch(fetchPendingCourses(query)) , dispatch(fetchPendingRevisions(query)) , dispatch(fetchPendingReviews(query))];
    }

    useEffect(()=>{
        const requests = loadAll();
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[token])

    return(
        <Panel id="waiting" title="Waiting for You">
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={loadAll}></ErrorState>}
            {!loading && error==='' && groups.map((group)=><CountLink key={group.id} to={`/approvals?tab=${group.id}`} label={group.title} count={group.total}></CountLink>)}
        </Panel>
    )
}
