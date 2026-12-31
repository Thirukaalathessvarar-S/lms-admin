import toast from 'react-hot-toast'
import {FailToast} from '../components/common/FailToast.tsx'

// a save that failed after the user left its page , it stays until it is closed or tried again
export function failToast(message:string , onRetry:()=>void){
    // the button it names is not on this page , Try again is
    const text = message.replace(/ Press .* to try again\.$/ , '');
    toast.error((item)=><FailToast message={text} onRetry={onRetry} onClose={()=>toast.dismiss(item.id)}></FailToast> , {id:text , duration:Infinity});
}
