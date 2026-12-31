import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import useListPlace from '../../hooks/UseListPlace.ts'
import {matchesSearch} from '../../utils/searchText.ts'
import {statusLook} from '../../constants/statusProps.ts'
import {PersonRow} from '../../components/card/PersonRow.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListTools} from '../../components/common/ListTools.tsx'
import {Pagination} from '../../components/common/Pagination.tsx'
import type {WorkDeskProps} from '../../interfaces/types.ts'

const PAGE_SIZE = 20;

// the students beside the work of one of them , on a phone one after the other
export function WorkDesk({id , param , rows , statuses , shownId , next , backLabel , page , total , onPage , children} : WorkDeskProps){
    const [searchParams] = useSearchParams();
    const {readPlace , setPlace} = useListPlace([{name:'q'} , {name:'show' , values:['' , ...statuses]}]);
    const openId = searchParams.get(param) ?? '';
    const search = readPlace('q');
    const view = readPlace('show');
    const views = [{id:'' , label:'All' , count:rows.length} , ...statuses.map((status)=>({id:status , label:statusLook(status).label , count:rows.filter((row)=>row.status===status).length}))];
    const shown = rows.filter((row)=>(view==='' || row.status===view) && matchesSearch(search , [row.name]));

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
                <ListTools search={search} placeholder={total > PAGE_SIZE ? 'Search page' : 'Search'} filterLabel="Show" filters={views} filter={view} onSearch={(text)=>setPlace('q' , text , true)} onFilter={(status)=>setPlace('show' , status)}></ListTools>
                {total > PAGE_SIZE && <p className="small-text">Search and the counts cover the {rows.length} students on this page.</p>}
            </div>
            <div className="flex justify-between items-start">
                <div className={`w-[36%] max-lg:w-[100%] flex flex-col gap-[10px] ${openId==='' ? '' : 'max-lg:hidden'}`}>
                    {shown.map((row)=><PersonRow key={row.id} row={row} to={pathTo(row.id)} isOpen={row.id===shownId} isPicked={openId!==''}></PersonRow>)}
                    {shown.length===0 &&
                        <div className="flex flex-col items-start gap-[8px]">
                            <p className="wrap-anywhere">{search ? `No student here matches "${search}".` : `Nobody here is under "${statusLook(view).label}".`}</p>
                            <Button label={search ? 'Clear the search' : 'Show all students'} icon="fa-solid fa-rotate-left" variant="tap-link" onClick={()=>setPlace(search ? 'q' : 'show' , '')}></Button>
                        </div>
                    }
                    <Pagination currentPage={page} pageSize={PAGE_SIZE} total={total} onPage={onPage}></Pagination>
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
