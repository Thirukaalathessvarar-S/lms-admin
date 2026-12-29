import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchMe} from '../store/asyncThunk/userThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {StudentProfileForm} from './profile/StudentProfileForm.tsx'
import {PasswordForm} from './profile/PasswordForm.tsx'
import {TestimonialForm} from './profile/TestimonialForm.tsx'

export function StudentProfile(){
    usePageTitle('Profile');
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';

    useEffect(()=>{
        const request = dispatch(fetchMe(token));
        return ()=>{
            request.abort();
        };
    },[token])

    return(
        <div className="flex flex-col gap-[48px]">
            <StudentProfileForm></StudentProfileForm>
            <TestimonialForm></TestimonialForm>
            <PasswordForm></PasswordForm>
        </div>
    )
}
