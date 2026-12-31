import {useEffect , useRef} from 'react'
import {useNavigate} from 'react-router'
import {backStep} from '../utils/backStep.ts'
import type {LeaveGuard} from '../interfaces/types.ts'

// the address without the dialog that is open over the page
function pageAddress(){
    const params = new URLSearchParams(window.location.search);
    params.delete('ask');
    params.delete('item');
    return `${window.location.pathname}?${params}`;
}

// holds Back , and the links of a page , while something is not saved or is being saved
export default function useLeaveGuard({isDialog , isPage , hasLinks , mustHold , onHeld} : LeaveGuard){
    const navigate = useNavigate();
    const guardRef = useRef({mustHold , onHeld});
    const placeRef = useRef({step:0 , address:'' , path:''});

    useEffect(()=>{
        guardRef.current = {mustHold , onHeld};
        placeRef.current = {step:window.history.state?.idx ?? 0 , address:pageAddress() , path:window.location.pathname};
    })

    useEffect(()=>{
        // how many steps to go forward again , 0 = Back may go on
        function holdBack(){
            const steps = placeRef.current.step - (window.history.state?.idx ?? 0);
            const isSamePlace = isPage ? window.location.pathname===placeRef.current.path : !isDialog && pageAddress()===placeRef.current.address;
            if(steps===0 || isSamePlace || !guardRef.current.mustHold()){
                return 0;
            }
            guardRef.current.onHeld(()=>{
                backStep.isAllowed = true;
                window.history.go(-steps);
            });
            return steps;
        }

        function handleLink(event:MouseEvent){
            const link = (event.target as HTMLElement).closest('a');
            if(!link || link.target!=='' || link.origin!==window.location.origin || event.ctrlKey || event.metaKey || !guardRef.current.mustHold()){
                return;
            }
            if(isPage && link.pathname===window.location.pathname){
                return;
            }
            event.preventDefault();
            event.stopImmediatePropagation();
            guardRef.current.onHeld(()=>navigate(`${link.pathname}${link.search}${link.hash}`));
        }

        backStep.isAllowed = false;
        backStep.guards.push(holdBack);
        if(!isDialog || hasLinks){
            document.addEventListener('click' , handleLink , true);
        }
        return ()=>{
            backStep.guards = backStep.guards.filter((guard)=>guard!==holdBack);
            document.removeEventListener('click' , handleLink , true);
        };
    },[])
}
