import {formatBytes} from '../../utils/fileCheck.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {Button} from './Button.tsx'
import type {FileRowProps} from '../../interfaces/types.ts'

export function FileRow({name , sizeBytes , openLabel = 'Open' , onOpen , onRemove} : FileRowProps){
    return(
        <div className="row-card">
            <span className="flex items-center gap-[10px] label wrap-anywhere"><i className="fa-solid fa-file"></i>{name}<span className="small-text whitespace-nowrap">{formatBytes(sizeBytes)}</span></span>
            <span className="flex flex-wrap items-center gap-x-[20px]">
                {onOpen && <Button label={`${openLabel} ${shortTitle(name)}`} icon="fa-solid fa-arrow-up-right-from-square" variant="tap-link" onClick={onOpen}></Button>}
                {onRemove && <Button label={`Remove ${shortTitle(name)}`} icon="fa-solid fa-trash" variant="tap-link tap-link-error" onClick={onRemove}></Button>}
            </span>
        </div>
    )
}
