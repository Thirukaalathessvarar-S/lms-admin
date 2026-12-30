import {Outlet} from 'react-router'
import {LearnHead} from '../components/navigation/LearnHead.tsx'
import {VerifyBanner} from '../components/navigation/VerifyBanner.tsx'

// no menu and no footer , only the slim bar with the course and its progress
export function LearnLayout(){
    return(
        <div className="min-h-screen flex flex-col">
            <LearnHead></LearnHead>
            <VerifyBanner></VerifyBanner>
            <main className="flex-1"><Outlet></Outlet></main>
        </div>
    )
}
