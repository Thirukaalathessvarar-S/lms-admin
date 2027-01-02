import {useEffect , useState} from 'react'
import {useLocation} from 'react-router'

// true once the page's own heading is out of view under the top bar
export default function useHeadingGone(){
    const {pathname} = useLocation();
    const [isGone , setGone] = useState<boolean>(false);

    useEffect(()=>{
        function handleScroll(){
            const heading = document.querySelector('main h1');
            const bar = document.querySelector('.site-header');
            setGone(Boolean(heading && bar) && (heading?.getBoundingClientRect().bottom ?? 0) <= (bar?.getBoundingClientRect().bottom ?? 0));
        }
        const frame = requestAnimationFrame(handleScroll);
        window.addEventListener('scroll' , handleScroll , {passive:true});
        return ()=>{
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll' , handleScroll);
        };
    },[pathname])

    return isGone;
}
