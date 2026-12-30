import {useState} from 'react'
import {Link} from 'react-router'
import useCountdown from '../../hooks/UseCountdown.ts'
import {formatLeft} from '../../utils/format.ts'
import {Button} from '../common/Button.tsx'
import type {FocusHeadProps} from '../../interfaces/types.ts'

const WARN_SECONDS = 300;
const NOTICE_SECONDS = 12;      // how long the 5 minute notice stays

// the slim bar of a quiz or an assignment , slate so it stands apart from the page
export function FocusHead({title , exitTo , exitLabel , endsAt , onEnd , progress} : FocusHeadProps){
    const secondsLeft = useCountdown(endsAt , onEnd);
    const [isWhole , setWhole] = useState<boolean>(false);
    const isEnding = !!endsAt && secondsLeft <= WARN_SECONDS;
    const isNoticed = isEnding && secondsLeft > WARN_SECONDS - NOTICE_SECONDS;

    return(
        <header className="exam-bar on-dark">
            <div className="container exam-bar-inner">
                <div className="flex-1 max-sm:w-[100%] max-sm:flex-none flex items-center gap-[8px] overflow-hidden">
                    <Link to={exitTo} title={exitLabel} className="exam-back"><i className="fa-solid fa-arrow-left"></i><span className="max-sm:hidden">{exitLabel}</span></Link>
                    <Button label={title} title="Show the full title" variant={isWhole ? 'exam-title' : 'exam-title truncate'} onClick={()=>setWhole(!isWhole)}></Button>
                </div>
                {(progress || endsAt) &&
                    <div className="max-sm:w-[100%] flex justify-between items-center gap-[20px] max-sm:pb-[4px]">
                        {progress && <p className="font-bold whitespace-nowrap">{progress}</p>}
                        {endsAt && <p className={isEnding ? 'exam-clock exam-clock-ending' : 'exam-clock'}><i className="fa-solid fa-clock"></i>{formatLeft(secondsLeft)}</p>}
                    </div>
                }
            </div>
            {endsAt && isNoticed && <div className="exam-notice"><p className="container"><i className="fa-solid fa-clock"></i> 5&nbsp;minutes left. Your answers are handed in when the time is over.</p></div>}
        </header>
    )
}
