import {Outlet} from 'react-router'
import {PUBLIC_URL} from '../constants/brand.ts'
import {Logo} from '../components/navigation/Logo.tsx'

export function AuthLayout(){
    return(
        <div className="min-h-screen flex flex-col">
            <header className="site-header"><div className="container flex justify-between items-center gap-[16px] py-[18px]"><Logo></Logo><a href={PUBLIC_URL} className="link">Student site</a></div></header>
            <main className="flex-1"><Outlet></Outlet></main>
        </div>
    )
}
