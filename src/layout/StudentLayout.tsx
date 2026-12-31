import {Outlet} from 'react-router'
import useFreshProfile from '../hooks/UseFreshProfile.ts'
import {TopBar} from '../components/navigation/TopBar.tsx'
import {SideMenu} from '../components/navigation/SideMenu.tsx'
import {VerifyBanner} from '../components/navigation/VerifyBanner.tsx'

// the bar runs over the whole window , the menu starts under it in the same slate
export function StudentLayout(){
    useFreshProfile();

    return(
        <div className="min-h-screen flex flex-col">
            <TopBar></TopBar>
            <div className="flex-1 flex">
                <aside className="frame w-[17%] max-xl:w-[22%] max-lg:hidden">
                    <div className="frame-menu"><SideMenu></SideMenu></div>
                </aside>
                <div className="w-[83%] max-xl:w-[78%] max-lg:w-[100%]">
                    <VerifyBanner></VerifyBanner>
                    <main className="overflow-x-clip"><div className="frame-page admin-width pt-[32px] pb-[64px] max-md:pt-[20px]"><Outlet></Outlet></div></main>
                </div>
            </div>
        </div>
    )
}
