import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import {useSearchParams} from 'react-router'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchUsers} from '../store/asyncThunk/userThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import usePager from '../hooks/UsePager.ts'
import {hasRole} from '../utils/roles.ts'
import {userRoleOptions , userStatusOptions , removedStatusOption} from '../constants/menuProps.ts'
import {UserRow} from '../components/card/UserRow.tsx'
import {StaffModal} from '../components/modal/StaffModal.tsx'
import {DataTable} from '../components/common/DataTable.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Pagination} from '../components/common/Pagination.tsx'
import {Input} from '../components/common/Input.tsx'
import {Select} from '../components/common/Select.tsx'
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
    const [searchParams] = useSearchParams();
    const [search , setSearch] = useState<string>('');
    // a link from the dashboard can ask for one role
    const [role , setRole] = useState<string>(searchParams.get('role') ?? '');
    const [status , setStatus] = useState<string>('');
    const [isAdding , setAdding] = useState<boolean>(false);
    const query = {skip , limit:PAGE_SIZE , search:search.trim() || undefined , role:role || undefined , status:status || undefined , token:accessToken ?? ''};

    // waits for a short pause , so typing does not send one request per letter
    useEffect(()=>{
        let request : {abort:()=>void} | null = null;
        const timer = setTimeout(()=>{
            request = dispatch(fetchUsers(query));
        },300);
        return ()=>{
            clearTimeout(timer);
            request?.abort();
        };
    },[page , search , role , status , accessToken])

    const statusOptions = user?.role==='super_admin' ? [...userStatusOptions , removedStatusOption] : userStatusOptions;

    // a new search starts on the first page
    function handleFilter(setValue:(value:string)=>void , value:string){
        setValue(value);
        setPage(1);
    }

    return(
        <section id="users" className="flex flex-col gap-[24px]">
            <PageHead title="Users" text="Students, teachers and admins.">{hasRole(user?.role , 'admin') && <Button label="Add staff" icon="fa-solid fa-user-plus" variant="btn-add" onClick={()=>setAdding(true)}></Button>}</PageHead>
            <div className="flex flex-wrap gap-[16px]">
                <div className="w-[36%] max-lg:w-[60%] max-sm:w-[100%]"><Input label="Search" name="search" placeholder="Name or email" onChange={(value)=>handleFilter(setSearch , value)}></Input></div>
                <div className="w-[20%] max-lg:w-[36%] max-sm:w-[100%]"><Select label="Show" name="role" options={userRoleOptions.slice(1)} isAnyAllowed={true} placeholder="Everyone" defaultValue={role} onChange={(value)=>handleFilter(setRole , value)}></Select></div>
                <div className="w-[20%] max-lg:w-[36%] max-sm:w-[100%]"><Select label="Status" name="status" options={statusOptions} isAnyAllowed={true} placeholder="Any status" onChange={(value)=>handleFilter(setStatus , value)}></Select></div>
            </div>
            {loading && <Loader kind="rows" count={6}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchUsers(query))}></ErrorState>}
            {!loading && error==='' && items.length===0 && <p>Nobody here matches.</p>}
            {!loading && error==='' && items.length > 0 && <DataTable columns={columns}>{items.map((item)=><UserRow key={item.id} user={item}></UserRow>)}</DataTable>}
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
            {isAdding && <StaffModal onClose={()=>setAdding(false)}></StaffModal>}
        </section>
    )
}
