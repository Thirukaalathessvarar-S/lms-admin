import {useEffect , useState} from 'react'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {createPortal} from 'react-dom'
import {Logo} from './Logo.tsx'
import {SideMenu} from './SideMenu.tsx'
import {BellLink} from './BellLink.tsx'
import {AccountMenu} from './AccountMenu.tsx'
import {Button} from '../common/Button.tsx'

const MENU_WIDTH = 1024;     // the same width as max-lg in the classes

export function TopBar(){
    const [isOpen , setOpen] = useState<boolean>(false);
    const isStudent = useSelector((state:RootState)=>state.auth.user?.role==='student');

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
        <header className="site-header">
            <div className="admin-width flex justify-between items-center gap-[16px] py-[14px]">
                <div className="lg:hidden"><Logo></Logo></div>
                <p className="label max-lg:hidden">{isStudent ? 'My learning' : 'Staff site'}</p>
                <div className="flex items-center gap-[8px]">
                    <BellLink></BellLink>
                    <AccountMenu></AccountMenu>
                    <div className="lg:hidden"><Button label="" icon={isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} title={isOpen ? 'Close menu' : 'Open menu'} variant="btn-icon" onClick={()=>setOpen(!isOpen)}></Button></div>
                </div>
            </div>
            {isOpen && createPortal(
                <div id="menu" data-open="true" className="mobile-menu mobile-menu-dark menu-fade-in on-dark">
                    <div className="container"><SideMenu onPick={()=>setOpen(false)}></SideMenu></div>
                </div>
            , document.body)}
        </header>
    )
}
