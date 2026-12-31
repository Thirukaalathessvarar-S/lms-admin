import {useEffect , useState} from 'react'
import {useLocation} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {createPortal} from 'react-dom'
import {studentSidebarLinks} from '../../constants/menuProps.ts'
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
    const pageName = studentSidebarLinks.find((link)=>link.to===(pathname==='/dashboard' ? '/' : pathname))?.label ?? '';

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
        <header className={isStudent ? 'site-header frame on-dark' : 'site-header'}>
            <div className={isStudent ? 'frame-bar' : 'admin-width flex justify-between items-center gap-[16px] py-[14px]'}>
                {isStudent ?
                    <div className="flex-1 flex items-center"><div className="frame-logo"><Logo></Logo></div><p className="card-title on-dark-title max-lg:hidden">{pageName}</p></div>
                    : <><div className="lg:hidden"><Logo></Logo></div><p className="label max-lg:hidden">Staff site</p></>
                }
                <div className="flex items-center gap-[8px] max-sm:gap-[4px]">
                    <BellLink></BellLink>
                    <AccountMenu></AccountMenu>
                    <div className="lg:hidden"><Button label={isStudent ? isOpen ? 'Close' : 'Menu' : ''} icon={isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} title={isOpen ? 'Close menu' : 'Open menu'} variant={isStudent ? 'btn-icon menu-button' : 'btn-icon'} onClick={()=>setOpen(!isOpen)}></Button></div>
                </div>
            </div>
            {isOpen && createPortal(
                <div id="menu" data-open="true" className={`mobile-menu menu-fade-in ${isStudent ? 'frame on-dark' : ''}`}>
                    <div className="container"><SideMenu onPick={()=>setOpen(false)}></SideMenu></div>
                </div>
            , document.body)}
        </header>
    )
}
