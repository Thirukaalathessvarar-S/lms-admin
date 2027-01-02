import {useEffect , useState} from 'react'
import {useLocation} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {createPortal} from 'react-dom'
import {sidebarLinks , studentSidebarLinks} from '../../constants/menuProps.ts'
import useHeadingGone from '../../hooks/UseHeadingGone.ts'
import {Logo} from './Logo.tsx'
import {SideMenu} from './SideMenu.tsx'
import {BellLink} from './BellLink.tsx'
import {AccountMenu} from './AccountMenu.tsx'
import {Button} from '../common/Button.tsx'

const MENU_WIDTH = 1024;     // the same width as max-lg in the classes

export function TopBar(){
    const [isOpen , setOpen] = useState<boolean>(false);
    const {pathname} = useLocation();
    const isStudent = useSelector((state:RootState)=>state.auth.user?.role==='student');
    // a page that is not in the menu shows its name in its own heading only
    const menuPath = pathname==='/dashboard' ? '/' : pathname==='/courses/mine' ? '/courses' : pathname;
    const pageName = (isStudent ? studentSidebarLinks : sidebarLinks).find((link)=>link.to===menuPath)?.label ?? '';
    // the staff pages show their name in the heading , the bar takes over once that is scrolled away
    const isHeadingGone = useHeadingGone();
    const isNamed = isStudent || isHeadingGone;

    useEffect(()=>{
        if(!isOpen){
            return;
        }
        function handleKey(event:KeyboardEvent){
            if(event.key==='Escape'){
                setOpen(false);
            }
        }
        function handleResize(){
            if(window.innerWidth >= MENU_WIDTH){
                setOpen(false);
            }
        }
        window.addEventListener('keydown' , handleKey);
        window.addEventListener('resize' , handleResize);
        return ()=>{
            window.removeEventListener('keydown' , handleKey);
            window.removeEventListener('resize' , handleResize);
        };
    },[isOpen])

    return(
        <header className="site-header frame on-dark">
            <div className="frame-bar">
                <div className="flex-1 flex items-center"><div className="frame-logo"><Logo></Logo></div><p className="card-title on-dark-title max-lg:hidden">{isNamed ? pageName : ''}</p></div>
                <div className="flex items-center gap-[8px] max-sm:gap-[4px]">
                    <BellLink></BellLink>
                    <AccountMenu></AccountMenu>
                    <div className="lg:hidden"><Button label={isOpen ? 'Close' : 'Menu'} icon={isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} title={isOpen ? 'Close menu' : 'Open menu'} variant="btn-icon menu-button" onClick={()=>setOpen(!isOpen)}></Button></div>
                </div>
            </div>
            {isOpen && createPortal(
                <div id="menu" data-open="true" className="mobile-menu menu-fade-in frame on-dark">
                    <div className="container"><SideMenu onPick={()=>setOpen(false)}></SideMenu></div>
                </div>
            , document.body)}
        </header>
    )
}
