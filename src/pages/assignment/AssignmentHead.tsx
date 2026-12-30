import {formatDay} from '../../utils/format.ts'
import {formatBytes} from '../../utils/fileCheck.ts'
import {Badge} from '../../components/common/Badge.tsx'
import {KeyFacts} from '../../components/common/KeyFacts.tsx'
import type {AssignmentHeadProps} from '../../interfaces/types.ts'

export function AssignmentHead({assignment} : AssignmentHeadProps){
    const facts = [
        {icon:'fa-solid fa-calendar-xmark' , label:'Last date' , value:assignment.cutOffAt ? formatDay(assignment.cutOffAt , true) : 'None, late work counts as late'},
        {icon:'fa-solid fa-star' , label:'Marks' , value:`${assignment.maxMarks}\u00a0marks`},
        {icon:'fa-solid fa-bullseye' , label:'To pass' , value:`${assignment.passMarks}\u00a0marks`},
        ...(assignment.allowsFiles ? [{icon:'fa-solid fa-file-arrow-up' , label:'Files' , value:`${assignment.allowedFileTypes.join(', ')}, up to ${formatBytes(assignment.maxFileSizeBytes).replace(' ' , '\u00a0')} each`}] : [])
    ];

    return(
        <aside data-aos="fade-left" data-aos-once={true} data-aos-duration={1600} className="w-[33%] max-lg:w-[100%] buy-card">
            <h2 className="side-title">About This Work</h2>
            {assignment.isRequired && <div><Badge label="Required for the course" icon="fa-solid fa-flag" variant="badge-mustard"></Badge></div>}
            <KeyFacts facts={facts}></KeyFacts>
        </aside>
    )
}
