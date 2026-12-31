import type {BackStep} from '../interfaces/types.ts'

// isAllowed is true for the one Back step the site makes itself , the guards let that one through
export const backStep: BackStep = {isAllowed:false , isReturning:false , guards:[]};

// loaded before the router starts , so a held Back never reaches it . The dialog on top is asked first
window.addEventListener('popstate' , (event)=>{
    if(backStep.isReturning){
        backStep.isReturning = false;
        event.stopImmediatePropagation();
        return;
    }
    if(backStep.isAllowed){
        backStep.isAllowed = false;
        return;
    }
    for(const guard of [...backStep.guards].reverse()){
        const steps = guard();
        if(steps!==0){
            event.stopImmediatePropagation();
            backStep.isReturning = true;
            window.history.go(steps);
            return;
        }
    }
} , true);
