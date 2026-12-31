import {useRef , useState} from 'react'
import {Link , useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {clearUser} from '../../store/slice/auth/authSlice.ts'
import useOutsideClick from '../../hooks/UseOutsideClick.ts'
import {PUBLIC_URL} from '../../constants/brand.ts'
import {fullName} from '../../utils/names.ts'
import {roleLabel} from '../../utils/roles.ts'
import {Avatar} from '../common/Avatar.tsx'
import {Button} from '../common/Button.tsx'

export function AccountMenu(){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const user = useSelector((state:RootState)=>state.auth.user);
    const [isOpen , setOpen] = useState<boolean>(false);
    const boxRef = useRef<HTMLDivElement | null>(null);
    useOutsideClick(boxRef , ()=>setOpen(false));

    async function handleLogout(){
        await navigate('/login');
        dispatch(clearUser());
    }

    return(
        <div ref={boxRef} className="relative">
            <Button label="" title="Your account" variant="account-button" onClick={()=>setOpen(!isOpen)}>
                <Avatar name={fullName(user)} url={user?.avatarUrl}></Avatar>
                <span className="text-left max-sm:hidden"><span className="block label">{fullName(user)}</span><span className="block small-text">{roleLabel(user?.role)}</span></span>
                <span className="max-sm:hidden"><i className="fa-solid fa-chevron-down small-text"></i></span>
            </Button>
            {isOpen &&
                <div className="menu-panel on-dark">
                    <Link to="/profile" onClick={()=>setOpen(false)} className="menu-item"><i className="fa-solid fa-user fa-fw"></i>Profile</Link>
                    <a href={PUBLIC_URL} target="_blank" rel="noreferrer" className="menu-item"><i className="fa-solid fa-arrow-up-right-from-square fa-fw"></i>Public site</a>
                    <Button label="Log out" icon="fa-solid fa-right-from-bracket fa-fw" variant="menu-item" onClick={handleLogout}></Button>
                </div>
            }
        </div>
    )
}
