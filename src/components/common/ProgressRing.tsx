import type {ProgressRingProps} from '../../interfaces/types.ts'

export function ProgressRing({percent , label} : ProgressRingProps){
    const whole = Math.max(0 , Math.min(100 , Math.floor(percent)));

    return(
        <div className="relative w-[100%] max-w-[136px]">
            <svg viewBox="0 0 120 120" className="block w-[100%] -rotate-90">
                <circle cx="60" cy="60" r="52" pathLength={100} className="ring-track"></circle>
                <circle cx="60" cy="60" r="52" pathLength={100} strokeDasharray={`${whole} 100`} className="ring-bar"></circle>
            </svg>
            <div className="absolute inset-[0px] flex flex-col items-center justify-center">
                <span className="ring-number">{whole}%</span>
                <span className="small-text">{label}</span>
            </div>
        </div>
    )
}
