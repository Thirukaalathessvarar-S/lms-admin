import {useEffect , useRef , useState} from 'react'

const STILL_MS = 500;

// a row went away : for a moment the list takes no press , so none lands on the row that moved up
export default function useStillList(count:number){
    const countRef = useRef<number>(count);
    const [isStill , setStill] = useState<boolean>(false);

    useEffect(()=>{
        const isShorter = count < countRef.current;
        countRef.current = count;
        if(!isShorter){
            return;
        }
        setStill(true);
        const timer = setTimeout(()=>setStill(false) , STILL_MS);
        return ()=>{
            clearTimeout(timer);
        };
    },[count])

    return isStill ? 'work-list still-list' : 'work-list';
}
