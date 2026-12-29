import type {InfoRowsProps} from '../../interfaces/types.ts'

export function InfoRows({rows} : InfoRowsProps){
    return(
        <dl className="flex flex-col">
            {rows.map((row)=>(
                <div key={row.label} className="info-row">
                    <dt className="small-text">{row.label}</dt>
                    <dd className="label text-right wrap-anywhere">{row.value}</dd>
                </div>
            ))}
        </dl>
    )
}
