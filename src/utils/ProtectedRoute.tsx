import {Navigate , Outlet , useLocation} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../store/store.ts'
import {loginPath} from './links.ts'
import {hasRole} from './roles.ts'
import {NoAccess} from '../pages/NoAccess.tsx'
import type {ProtectedRouteProps} from '../interfaces/types.ts'

// the backend checks the role inside the token on every call , this only picks the page
export function ProtectedRoute({minimum = 'teacher'} : ProtectedRouteProps){
    const auth = useSelector((state:RootState)=>state.auth);
    const {pathname , search} = useLocation();

    if(!auth.accessToken){
        return <Navigate to={loginPath(`${pathname}${search}`)} replace={true}></Navigate>
    }
    if(!hasRole(auth.user?.role , minimum)){
        return <NoAccess></NoAccess>
    }
    return <Outlet></Outlet>
}
