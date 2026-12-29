import {Avatar} from '../common/Avatar.tsx'
import {Button} from '../common/Button.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import type {PersonRowProps} from '../../interfaces/types.ts'

// one student's work in a list , a click opens it beside the list
export function PersonRow({name , text , status , isOpen , onOpen} : PersonRowProps){
    return(
        <Button label="" variant={isOpen ? 'pick-row pick-row-active' : 'pick-row'} onClick={onOpen}>
            <span className="w-[100%] flex flex-wrap justify-between items-center gap-[8px]"><span className="flex items-center gap-[10px]"><Avatar name={name} isSmall></Avatar><span className="flex flex-col gap-[2px]"><span>{name}</span><span className="font-normal text-[length:var(--small-size)]">{text}</span></span></span><StatusBadge status={status}></StatusBadge></span>
        </Button>
    )
}
