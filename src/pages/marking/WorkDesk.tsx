import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {statusLook} from '../../constants/statusProps.ts'
import {PersonRow} from '../../components/card/PersonRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListTools} from '../../components/common/ListTools.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import type {WorkDeskProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

// the students beside the work of one of them , on a phone one after the other
export function WorkDesk({id , param , tools , rows , counts , statuses , loading , error , onRetry , shownId , next , backLabel , page , total , onPage , children} : WorkDeskProps){
    const [searchParams] = useSearchParams();
    const {search , find , view , setPlace} = tools;
    const openId = searchParams.get(param) ?? '';
    const views = [{id:'' , label:'All' , count:counts.all} , ...statuses.map((status)=>({id:status , label:statusLook(status).label , count:counts[status]}))];
    const isReady = !loading && error==='';
    // work with a new status leaves the list of the old one at once
    const shown = isReady ? rows.filter((row)=>view==='' || row.status===view) : [];

    function pathTo(rowId:string){
        const params = new URLSearchParams(searchParams);
        params.delete(param);
        if(rowId!==''){
            params.set(param , rowId);
        }
        return `?${params}`;
    }

    // the work of the next student starts at its top
    useEffect(()=>{
        const desk = document.getElementById(id);
        if(openId!=='' && desk && desk.getBoundingClientRect().top < 0){
            desk.scrollIntoView();
        }
    },[openId])

    return(
        <div id={id} className="flex flex-col gap-[20px]">
            <div className={openId==='' ? 'flex flex-col gap-[12px]' : 'flex flex-col gap-[12px] max-lg:hidden'}>
                <ListTools search={search} filterLabel="Show" filters={views} filter={view} onSearch={(text)=>setPlace('q' , text , true)} onFilter={(status)=>setPlace('show' , status)}></ListTools>
            </div>
            <div className="flex justify-between items-start">
                <div className={`w-[36%] max-lg:w-[100%] flex flex-col gap-[10px] ${openId==='' ? '' : 'max-lg:hidden'}`}>
                    {loading && <Loader kind="list" count={4}></Loader>}
                    {!loading && error!=='' && <FailNote message="The list did not load." onRetry={onRetry}></FailNote>}
                    {shown.map((row)=><PersonRow key={row.id} row={row} to={pathTo(row.id)} isOpen={row.id===shownId} isPicked={openId!==''}></PersonRow>)}
                    {isReady && shown.length===0 &&
                        <div className="flex flex-col items-start gap-[8px]">
                            <p className="wrap-anywhere">{find ? `No student here matches "${find}".` : `Nobody here is under "${statusLook(view).label}".`}</p>
                            <Button label={find ? 'Clear the search' : 'Show all students'} icon="fa-solid fa-rotate-left" variant="tap-link" onClick={()=>setPlace(find ? 'q' : 'show' , '')}></Button>
                        </div>
                    }
                    {isReady && <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={onPage}></Pagination>}
                </div>
                <div className={`w-[60%] max-lg:w-[100%] flex flex-col gap-[16px] ${openId==='' ? 'max-lg:hidden' : ''}`}>
                    {openId!=='' && <div className="lg:hidden"><LinkButton to={pathTo('')} label={backLabel} icon="fa-solid fa-arrow-left" variant="tap-link"></LinkButton></div>}
                    {children}
                    {next && <div className="flex justify-end"><LinkButton to={pathTo(next.id)} label={next.label} icon="fa-solid fa-arrow-right" variant={next.isMain ? 'btn' : 'btn-line'}></LinkButton></div>}
                </div>
            </div>
        </div>
    )
}
