import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchUsers} from '../store/asyncThunk/userThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import usePager from '../hooks/UsePager.ts'
import {fullName} from '../utils/names.ts'
import {UserRow} from '../components/card/UserRow.tsx'
import {StaffModal} from '../components/modal/StaffModal.tsx'
import {DataTable} from '../components/common/DataTable.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Pagination} from '../components/common/Pagination.tsx'
import {Input} from '../components/common/Input.tsx'
import {Button} from '../components/common/Button.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'

const PAGE_SIZE = 20;
const columns = [{label:'Name' , width:'w-[40%]'} , {label:'Role' , width:'w-[13%]'} , {label:'Email' , width:'w-[14%]'} , {label:'Joined' , width:'w-[11%]'} , {label:'Status' , width:'w-[12%]'}];

export function Users(){
    usePageTitle('Users');
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const {items , total , loading , error} = useSelector((state:RootState)=>state.user);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const [search , setSearch] = useState<string>('');
    const [isAdding , setAdding] = useState<boolean>(false);
    const query = {skip , limit:PAGE_SIZE , token:accessToken ?? ''};
    const shown = items.filter((item)=>`${fullName(item)} ${item.email}`.toLowerCase().includes(search.trim().toLowerCase()));

    useEffect(()=>{
        const request = dispatch(fetchUsers(query));
        return ()=>{
            request.abort();
        };
    },[page , accessToken])

    return(
        <section id="users" className="flex flex-col gap-[24px]">
            <PageHead title="Users" text="Students, teachers and admins.">{user?.role==='super_admin' && <Button label="Add staff" icon="fa-solid fa-user-plus" onClick={()=>setAdding(true)}></Button>}</PageHead>
            <div className="w-[36%] max-lg:w-[60%] max-sm:w-[100%]"><Input label={total > PAGE_SIZE ? 'Search on this page' : 'Search'} name="search" placeholder="Name or email" onChange={setSearch}></Input></div>
            {loading && <Loader kind="rows" count={6}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchUsers(query))}></ErrorState>}
            {!loading && error==='' && shown.length===0 && <p>Nobody here matches.</p>}
            {!loading && error==='' && shown.length > 0 && <DataTable columns={columns}>{shown.map((item)=><UserRow key={item.id} user={item}></UserRow>)}</DataTable>}
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
            {isAdding && <StaffModal onClose={()=>setAdding(false)}></StaffModal>}
        </section>
    )
}
