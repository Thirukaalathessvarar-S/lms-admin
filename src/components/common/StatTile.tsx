import {Link} from 'react-router'
import type {StatTileProps} from '../../interfaces/types.ts'

// with a link the whole tile opens what it counts , a # link jumps to a list of the same page
export function StatTile({icon , value , label , note , noteIcon , to} : StatTileProps){
    const content = (
        <>
            <span className="tile-number">{value}</span>
            <span className="tile-label"><i className={`${icon} fa-fw mt-[3px]`}></i>{label}</span>
            {note && <span className="tile-note"><i className={`${noteIcon} fa-fw`}></i> {note}</span>}
        </>
    );

    if(to?.startsWith('#')){
        return <a href={to} className="tile tile-open">{content}</a>
    }
    return to ? <Link to={to} className="tile tile-open">{content}</Link> : <div className="tile">{content}</div>
}
