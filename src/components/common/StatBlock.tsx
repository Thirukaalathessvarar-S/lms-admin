import {Link} from 'react-router'
import {InfoRows} from './InfoRows.tsx'
import {ProgressBar} from './ProgressBar.tsx'
import type {StatBlockProps} from '../../interfaces/types.ts'

export function StatBlock({icon , value , label , isCompact , isPlain , isFilled , rows , percent , to , change} : StatBlockProps){
    const look = isPlain ? 'stat-plain' : `fact-panel ${isFilled ? 'stat-filled' : ''}`;
    const content = (
        <>
            <div className={`flex items-center gap-[12px] ${isCompact ? 'stat-compact' : ''}`}>
                <span className="icon-box"><i className={icon}></i></span>
                <div>
                    <p className="stat-number">{value}</p>
                    <p className="small-text">{label}</p>
                </div>
            </div>
            {change && <p className="caption">{change}</p>}
            {rows && <InfoRows rows={rows}></InfoRows>}
            {percent!==undefined && <ProgressBar percent={percent}></ProgressBar>}
        </>
    );

    // with a link the whole block opens what it counts
    if(to){
        return <Link to={to} className={`${look} stat-link`}>{content}</Link>
    }
    return <div className={look}>{content}</div>
}
