import {statusLook} from '../../constants/statusProps.ts'
import {Badge} from './Badge.tsx'
import type {StatusBadgeProps} from '../../interfaces/types.ts'

export function StatusBadge({status , isDot} : StatusBadgeProps){
    const look = statusLook(status);

    if(isDot){
        return <span className="status-word"><span className={`status-dot ${look.variant}`}></span>{look.label}</span>
    }
    return <Badge label={look.label} icon={look.icon} variant={look.variant}></Badge>
}
