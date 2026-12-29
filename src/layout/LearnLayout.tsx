import {Outlet} from 'react-router'
import {Logo} from '../components/navigation/Logo.tsx'
import {BellLink} from '../components/navigation/BellLink.tsx'
import {AccountMenu} from '../components/navigation/AccountMenu.tsx'
import {VerifyBanner} from '../components/navigation/VerifyBanner.tsx'

// the lesson player keeps the whole width , the side menu would squeeze the video
export function LearnLayout(){
    return(
        <div className="min-h-screen flex flex-col">
            <header className="site-header"><div className="container flex justify-between items-center gap-[16px] py-[14px]"><Logo></Logo><div className="flex items-center gap-[8px]"><BellLink></BellLink><AccountMenu></AccountMenu></div></div></header>
            <VerifyBanner></VerifyBanner>
            <main className="flex-1"><Outlet></Outlet></main>
        </div>
    )
}
