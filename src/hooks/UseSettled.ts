import {useEffect , useState} from 'react'

const WAIT_MS = 300;

// the text once the typing stops , so the api gets one search and not one for each letter
export default function useSettled(text:string){
    const [settled , setSettled] = useState<string>(text);

    useEffect(()=>{
        const timer = setTimeout(()=>setSettled(text) , WAIT_MS);
        return ()=>{
            clearTimeout(timer);
        };
    },[text])

    return settled;
}
