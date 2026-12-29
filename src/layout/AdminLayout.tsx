import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import {Outlet} from 'react-router'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchMe} from '../store/asyncThunk/userThunk.ts'
import {Logo} from '../components/navigation/Logo.tsx'
import {SideMenu} from '../components/navigation/SideMenu.tsx'
import {TopBar} from '../components/navigation/TopBar.tsx'
import {VerifyBanner} from '../components/navigation/VerifyBanner.tsx'

export function AdminLayout(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken);

    // the saved login may hold an old role , so the profile is read again once
    useEffect(()=>{
        if(token){
            dispatch(fetchMe(token));
        }
    },[token])

    return(
        <div className="min-h-screen flex">
            <aside className="w-[17%] max-xl:w-[22%] max-lg:hidden border-r-[1px] border-(color:--surface)">
                <div className="sticky top-[0px] flex flex-col gap-[32px] py-[24px] px-[16px]">
                    <div className="px-[14px]"><Logo></Logo></div>
                    <SideMenu></SideMenu>
                </div>
            </aside>
            <div className="w-[83%] max-xl:w-[78%] max-lg:w-[100%]">
                <TopBar></TopBar>
                <VerifyBanner></VerifyBanner>
                <main className="overflow-x-clip"><div className="admin-width pt-[16px] pb-[64px]"><Outlet></Outlet></div></main>
            </div>
        </div>
    )
}
