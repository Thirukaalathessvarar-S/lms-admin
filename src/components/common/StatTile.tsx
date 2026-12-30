import type {StatTileProps} from '../../interfaces/types.ts'

export function StatTile({icon , value , label} : StatTileProps){
    return(
        <div className="tile">
            <p className="tile-number">{value}</p>
            <p className="tile-label"><i className={`${icon} fa-fw mt-[3px]`}></i>{label}</p>
        </div>
    )
}
