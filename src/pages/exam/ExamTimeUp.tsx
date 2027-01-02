import {FailNote} from '../../components/common/FailNote.tsx'
import type {ExamTimeUpProps} from '../../interfaces/types.ts'

// the time is over : no more typing , only the hand in and what did not reach the server
export function ExamTimeUp({lostNumbers , hasFailed , onRetry} : ExamTimeUpProps){
    const failText = hasFailed ? 'Your exam is not handed in yet. Check your connection and keep this page open, it tries again by itself.' : '';

    return(
        <div className="flex flex-col items-start gap-[14px]">
            <h1>Time Is Over</h1>
            {!hasFailed && <p className="label"><i className="fa-solid fa-spinner fa-spin"></i> Handing in your exam</p>}
            <FailNote message={failText} onRetry={onRetry}></FailNote>
            {lostNumbers.length > 0 && <p>Not saved in time: question {lostNumbers.join(', ')}. An answer that did not reach us before the time ended can not be counted. Tell your teacher.</p>}
        </div>
    )
}
