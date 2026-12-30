import type {MeterProps} from '../../interfaces/types.ts'

// a progress bar with an outline , nothing is filled at 0
export function Meter({percent} : MeterProps){
    const whole = Math.max(0 , Math.min(100 , Math.floor(percent)));

    return(
        <div className="flex items-center gap-[12px]">
            <div className="meter-track">{whole > 0 && <span className={`meter-bar w-[${whole}%]`}></span>}</div>
            <span className="meter-number">{whole}%</span>
        </div>
    )
}
