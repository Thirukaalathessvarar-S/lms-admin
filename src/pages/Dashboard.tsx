import {useSelector} from 'react-redux'
import type {RootState} from '../store/store.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {hasRole} from '../utils/roles.ts'
import {AdminHome} from './dashboard/AdminHome.tsx'
import {TeacherHome} from './dashboard/TeacherHome.tsx'

// a teacher and an admin act on different things , each has a home of its own
export function Dashboard(){
    usePageTitle('Dashboard');
    const role = useSelector((state:RootState)=>state.auth.user?.role);

    return hasRole(role , 'admin') ? <AdminHome></AdminHome> : <TeacherHome></TeacherHome>
}
