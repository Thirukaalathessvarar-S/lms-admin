import type {DataTableProps} from '../../interfaces/types.ts'

// the cells of each row carry the same widths , below 1024px every row reads as a card
export function DataTable({columns , children} : DataTableProps){
    return(
        <div className="data-table">
            <div className="data-head">
                {columns.map((column)=>(
                    <span key={column.label} className={column.width}>{column.label}</span>
                ))}
            </div>
            {children}
        </div>
    )
}
