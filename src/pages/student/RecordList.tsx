import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchStudentList} from '../../store/asyncThunk/studentRecordThunk.ts'
import {DataTable} from '../../components/common/DataTable.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import type {RecordListProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 10;

// one paged list of the record , the page holds several so none uses the address
export function RecordList({studentId , part , columns , icon , emptyTitle , children} : RecordListProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const list = useSelector((state:RootState)=>state.studentRecord.lists[part]);
    const [page , setPage] = useState<number>(1);
    const query = {id:studentId , part , skip:(page - 1) * PAGE_SIZE , limit:PAGE_SIZE , token};

    useEffect(()=>{
        const request = dispatch(fetchStudentList(query));
        return ()=>{
            request.abort();
        };
    },[studentId , part , page , token])

    if(!list || list.loading){
        return <Loader kind="rows" count={3}></Loader>
    }
    if(list.error!==''){
        return <ErrorState message={list.error} onRetry={()=>dispatch(fetchStudentList(query))}></ErrorState>
    }
    if(list.items.length===0){
        return <EmptyState icon={icon} title={emptyTitle} text="Nothing to show for this student."></EmptyState>
    }
    return(
        <>
            <DataTable columns={columns}>{list.items.map((row)=>children(row))}</DataTable>
            <Pagination currentPage={page} pageSize={PAGE_SIZE} total={list.total} onPage={setPage}></Pagination>
        </>
    )
}
