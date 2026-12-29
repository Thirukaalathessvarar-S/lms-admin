import {useState} from 'react'
import {Button} from './Button.tsx'
import type {AccordionProps} from '../../interfaces/types.ts'

// a head that opens and closes what is under it , tinted while it is open
export function Accordion({head , isOpenAtStart , children} : AccordionProps){
    const [isOpen , setOpen] = useState<boolean>(isOpenAtStart ?? false);

    return(
        <div className="accordion">
            <Button label="" variant={isOpen ? 'accordion-head accordion-head-open' : 'accordion-head'} onClick={()=>setOpen(!isOpen)}>
                <span className="flex-1 flex flex-wrap justify-between items-center gap-[8px]">{head}</span>
                <span className="accordion-arrow"><i className={isOpen ? 'fa-solid fa-chevron-up' : 'fa-solid fa-chevron-down'}></i></span>
            </Button>
            {isOpen && <div className="accordion-body">{children}</div>}
        </div>
    )
}
