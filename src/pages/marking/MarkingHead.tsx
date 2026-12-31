import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import type {MarkingHeadProps} from '../../interfaces/types.ts'

export function MarkingHead({title , links , facts} : MarkingHeadProps){
    return(
        <section id="marking-head" className="flex flex-col gap-[10px] max-sm:gap-[4px]">
            <Breadcrumb links={[{to:'/courses' , label:'Courses'} , ...links]} current={title}></Breadcrumb>
            <h1 className="wrap-anywhere">{title}</h1>
            <p className="meta-line">{facts.map((fact)=><span key={fact.text}><i className={`${fact.icon} meta-icon`}></i> {fact.text}</span>)}</p>
        </section>
    )
}
