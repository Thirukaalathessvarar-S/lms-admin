import {useEffect , useRef} from 'react'
import toast from 'react-hot-toast'
import {useLocation , useNavigate , useSearchParams} from 'react-router'
import {backStep} from '../utils/backStep.ts'

// the open dialog lives in the address (?ask=edit&item=7) , so Back closes it and a reload opens it again
export default function useAsk(isReady:boolean , isKnown:(ask:string , item:string)=>boolean){
    const [searchParams , setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();
    const checkedRef = useRef<string>('');
    const ask = searchParams.get('ask') ?? '';
    const item = searchParams.get('item') ?? '';
    const isOwnStep = Boolean(location.state?.isAsk);

    function addressOf(nextAsk:string , nextItem:string){
        const params = new URLSearchParams(searchParams);
        params.delete('ask');
        params.delete('item');
        if(nextAsk!==''){
            params.set('ask' , nextAsk);
        }
        if(nextItem!==''){
            params.set('item' , nextItem);
        }
        return params;
    }

    // isSwap puts another question in the place of the open one
    function openAsk(nextAsk:string , nextItem = '' , isSwap = false){
        checkedRef.current = `${nextAsk}-${nextItem}`;
        setSearchParams(addressOf(nextAsk , nextItem) , {state:{isAsk:!isSwap || isOwnStep} , replace:isSwap});
    }

    function closeAsk(){
        if(isOwnStep){
            backStep.isAllowed = true;
            navigate(-1);
            return;
        }
        setSearchParams(addressOf('' , '') , {replace:true});
    }

    // a link to something that is not here any more says so , once
    useEffect(()=>{
        const key = `${ask}-${item}`;
        if(!isReady || ask==='' || checkedRef.current===key){
            return;
        }
        checkedRef.current = key;
        if(!isKnown(ask , item)){
            toast('nothing here matches that link, so the page is shown without it');
            setSearchParams(addressOf('' , '') , {replace:true});
        }
    },[isReady , ask , item])

    return {ask , askItem:item , openAsk , closeAsk}
}
