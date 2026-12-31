import {useEffect , useRef , useState} from 'react'

const STILL_MS = 500;

// a row went away or changed places : for a moment the list takes no press , so none lands on the row that moved up
export default function useStillList(count:number , order = ''){
    const countRef = useRef<number>(count);
    const orderRef = useRef<string>(order);
    const [isStill , setStill] = useState<boolean>(false);

    useEffect(()=>{
        const isMoved = count < countRef.current || (count===countRef.current && orderRef.current!=='' && order!==orderRef.current);
        countRef.current = count;
        orderRef.current = order;
        if(!isMoved){
            return;
        }
        setStill(true);
        const timer = setTimeout(()=>setStill(false) , STILL_MS);
        return ()=>{
            clearTimeout(timer);
        };
    },[count , order])

    return isStill ? 'work-list still-list' : 'work-list';
}
