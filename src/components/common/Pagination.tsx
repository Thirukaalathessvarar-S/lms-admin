import {Button} from './Button.tsx'
import type {PaginationProps} from '../../interfaces/types.ts'

export function Pagination({currentPage , pageSize , total , onPage} : PaginationProps){
    const totalPages = Math.ceil(total / pageSize);
    const start = (currentPage - 1) * pageSize;
    const pages = Array.from({length:totalPages} , (_ , index)=>index + 1).filter((page)=>page===1 || page===totalPages || Math.abs(page - currentPage) < 2);

    if(totalPages < 2){
        return null;
    }
    return(
        <div className="flex flex-wrap justify-between items-center gap-[16px] mt-[32px]">
            <p className="small-text">Showing {start + 1} to {Math.min(start + pageSize , total)} of {total}<span className="page-words">Page {currentPage} of {totalPages}</span></p>
            <div className="flex flex-wrap items-center gap-[8px] max-sm:w-[100%]">
                {currentPage > 1 && <Button label="Previous" icon="fa-solid fa-chevron-left" variant="chip page-chip" onClick={()=>onPage(currentPage - 1)}></Button>}
                {pages.map((page , index)=>(
                    <span key={page} className="flex items-center gap-[8px] max-sm:hidden">
                        {index > 0 && page - pages[index - 1] > 1 && <span className="label">...</span>}
                        <Button label={String(page)} title={`Page ${page}`} variant={page===currentPage ? 'chip-active page-chip' : 'chip page-chip'} onClick={()=>onPage(page)}></Button>
                    </span>
                ))}
                {currentPage < totalPages && <Button label="Next" variant="chip page-chip ml-auto" onClick={()=>onPage(currentPage + 1)}><i className="fa-solid fa-chevron-right"></i></Button>}
            </div>
        </div>
    )
}
