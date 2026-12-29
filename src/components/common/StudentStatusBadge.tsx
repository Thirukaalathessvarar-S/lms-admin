import {studentStatusLook} from '../../constants/statusProps.ts'
import {Badge} from './Badge.tsx'
import type {StatusBadgeProps} from '../../interfaces/types.ts'

export function StudentStatusBadge({status} : StatusBadgeProps){
    const look = studentStatusLook(status);

    return <Badge label={look.label} icon={look.icon} variant={look.variant}></Badge>
}
