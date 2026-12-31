import {useEffect , useRef , useState} from 'react'
import {failToast} from '../utils/failToast.tsx'

// a press that saves at once , without a dialog : one at a time , its error stays beside it
export default function useAction(){
    const isHereRef = useRef<boolean>(true);
    const [busyId , setBusyId] = useState<string>('');
    const [failId , setFailId] = useState<string>('');
    const [failText , setFailText] = useState<string>('');

    useEffect(()=>{
        isHereRef.current = true;
        return ()=>{
            isHereRef.current = false;
        };
    },[])

    // work gives back an empty text , or what went wrong
    async function runAction(id:string , work:()=>Promise<string>){
        if(busyId!==''){
            return;
        }
        setBusyId(id);
        setFailId('');
        const message = await work();
        setBusyId('');
        if(message===''){
            return;
        }
        if(!isHereRef.current){
            failToast(message , ()=>runAction(id , work));
            return;
        }
        setFailId(id);
        setFailText(message);
    }

    return {busyId , failId , failText , runAction};
}
