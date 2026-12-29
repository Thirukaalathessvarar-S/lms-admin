import type {DonutChartProps} from '../../interfaces/types.ts'

const RADIUS = 15.915;     // makes the circle 100 long , so a part is its percent
const START = 25;          // the first part begins at the top

export function DonutChart({segments , caption} : DonutChartProps){
    const total = segments.reduce((sum , segment)=>sum + segment.value , 0);
    const parts = segments.map((segment , index)=>{
        const before = segments.slice(0 , index).reduce((sum , item)=>sum + item.value , 0);
        return {...segment , percent:total ? segment.value / total * 100 : 0 , offset:START - (total ? before / total * 100 : 0)};
    });

    return(
        <div className="flex flex-wrap justify-center items-center gap-[20px]">
            <div className="relative w-[46%] max-sm:w-[70%]">
                <svg viewBox="0 0 40 40" className="block w-[100%]">
                    <circle cx="20" cy="20" r={RADIUS} fill="none" strokeWidth="5" className="donut-surface bg-transparent"></circle>
                    {parts.map((part)=><circle key={part.label} cx="20" cy="20" r={RADIUS} fill="none" strokeWidth="5" strokeDasharray={`${part.percent} ${100 - part.percent}`} strokeDashoffset={part.offset} className={`donut-${part.tone} bg-transparent`}></circle>)}
                </svg>
                <div className="absolute inset-0 flex flex-col justify-center items-center">
                    <p className="stat-number">{total}</p>
                    <p className="caption">{caption}</p>
                </div>
            </div>
            <ul className="w-[46%] max-sm:w-[100%] flex flex-col gap-[8px]">
                {segments.map((segment)=>(
                    <li key={segment.label} className="flex justify-between items-center gap-[10px]">
                        <span className="status-word"><span className={`status-dot donut-${segment.tone}`}></span>{segment.label}</span>
                        <span className="label">{segment.value}</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}
