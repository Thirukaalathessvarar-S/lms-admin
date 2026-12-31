import {PageHead} from '../../components/common/PageHead.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import type {PageFailProps} from '../../interfaces/types.ts'

// the assignment , quiz or exam itself did not load
export function PageFail({title , reason , onRetry} : PageFailProps){
    const what = `The ${title.toLowerCase()} did not load.`;

    return(
        <div className="staff-page">
            <PageHead title={title} links={[{to:'/courses' , label:'Courses'}]}></PageHead>
            <div className="flex flex-col items-start gap-[16px]">
                <FailNote message={reason.startsWith('could not') ? what : `${what} ${reason.charAt(0).toUpperCase()}${reason.slice(1)}.`} onRetry={onRetry}></FailNote>
                <LinkButton to="/courses" label="See your courses" variant="btn-line"></LinkButton>
            </div>
        </div>
    )
}
