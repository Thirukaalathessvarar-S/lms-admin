import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchActivity} from '../store/asyncThunk/activityThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import usePager from '../hooks/UsePager.ts'
import {dayStart} from '../utils/dayStart.ts'
import {activityActionOptions} from '../constants/activityText.ts'
import {ActivityRow} from '../components/card/ActivityRow.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {UserPicker} from '../components/common/UserPicker.tsx'
import {Select} from '../components/common/Select.tsx'
import {DateInput} from '../components/common/DateInput.tsx'
import {Button} from '../components/common/Button.tsx'
import {Pagination} from '../components/common/Pagination.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import type {PickedPerson} from '../interfaces/types.ts'

const PAGE_SIZE = 20;

export function Activity(){
    usePageTitle('Activity log');
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , total , loading , error} = useSelector((state:RootState)=>state.activity);
    const {page , skip , setPage} = usePager(PAGE_SIZE , total , loading);
    const [person , setPerson] = useState<PickedPerson | null>(null);
    const [action , setAction] = useState<string>('');
    const [from , setFrom] = useState<string>('');
    const [to , setTo] = useState<string>('');
    // both days are included , so the end is the start of the day after
    const query = {skip , limit:PAGE_SIZE , personId:person?.id , action:action || undefined , from:from ? dayStart(from , 0) : undefined , to:to ? dayStart(to , 1) : undefined , token};

    useEffect(()=>{
        const request = dispatch(fetchActivity(query));
        return ()=>{
            request.abort();
        };
    },[page , person , action , from , to , token])

    // a new filter starts on the first page
    function handlePerson(value:PickedPerson | null){
        setPerson(value);
        setPage(1);
    }

    function handleFilter(setValue:(value:string)=>void , value:string){
        setValue(value);
        setPage(1);
    }

    return(
        <section id="activity" className="flex flex-col gap-[24px]">
            <PageHead title="Activity log" text="What staff did , newest first."></PageHead>
            <div className="flex flex-wrap items-start gap-[16px]">
                <div className="w-[32%] max-lg:w-[100%]">
                    {person ?
                        <div className="flex flex-col gap-[6px]">
                            <span className="block label">Person</span>
                            <Button label={person.name} icon="fa-solid fa-xmark" title="Show everyone" variant="chip-active" onClick={()=>handlePerson(null)}></Button>
                        </div>
                        : <UserPicker onPick={handlePerson}></UserPicker>
                    }
                </div>
                <div className="w-[26%] max-lg:w-[100%]"><Select label="Action" name="action" options={activityActionOptions} isAnyAllowed={true} placeholder="Any action" onChange={(value)=>handleFilter(setAction , value)}></Select></div>
                <div className="w-[17%] max-lg:w-[48%] max-sm:w-[100%]"><DateInput label="From day" value={from} onChange={(value)=>handleFilter(setFrom , value)}></DateInput></div>
                <div className="w-[17%] max-lg:w-[48%] max-sm:w-[100%]"><DateInput label="To day" value={to} error={from && to && dayStart(to , 0) < dayStart(from , 0) ? 'To day is before From day' : undefined} onChange={(value)=>handleFilter(setTo , value)}></DateInput></div>
            </div>
            {loading && <Loader kind="rows" count={6}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchActivity(query))}></ErrorState>}
            {!loading && error==='' && items.length===0 && <EmptyState icon="fa-solid fa-clock-rotate-left" title="Nothing Found" text="No action matches these filters."></EmptyState>}
            {!loading && error==='' && items.length > 0 && <div className="flex flex-col gap-[12px]">{items.map((item)=><ActivityRow key={item.id} activity={item} onPick={handlePerson}></ActivityRow>)}</div>}
            {!loading && error==='' && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={setPage}></Pagination>}
        </section>
    )
}
