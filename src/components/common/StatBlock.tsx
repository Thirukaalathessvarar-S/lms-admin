import {InfoRows} from './InfoRows.tsx'
import {ProgressBar} from './ProgressBar.tsx'
import type {StatBlockProps} from '../../interfaces/types.ts'

export function StatBlock({icon , value , label , isCompact , isFilled , rows , percent} : StatBlockProps){
    return(
        <div className={`fact-panel ${isFilled ? 'stat-filled' : ''}`}>
            <div className={`flex items-center gap-[12px] ${isCompact ? 'stat-compact' : ''}`}>
                <span className="icon-box"><i className={icon}></i></span>
                <div>
                    <p className="stat-number">{value}</p>
                    <p className="small-text">{label}</p>
                </div>
            </div>
            {rows && <InfoRows rows={rows}></InfoRows>}
            {percent!==undefined && <ProgressBar percent={percent}></ProgressBar>}
        </div>
    )
}
