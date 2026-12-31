import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {changePassword} from '../../store/asyncThunk/userThunk.ts'
import {clearUser} from '../../store/slice/auth/authSlice.ts'
import {passwordSchema} from '../../validation/userSchema.ts'
import useFormSave from '../../hooks/UseFormSave.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {failLine} from '../../utils/failLine.ts'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {PasswordInput} from '../../components/common/PasswordInput.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {PasswordErrors , PasswordField , PasswordValues} from '../../interfaces/types.ts'

export function PasswordForm(){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [errors , setErrors] = useState<PasswordErrors>({});
    const {formRef , isBusy , isAsking , failText , setAsking , handleTouch , handleSubmit , leave} = useFormSave({hasLinks:true , isPage:true , onSubmit:saveForm , onClose:()=>{}});

    function clearError(field:PasswordField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function saveForm(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: PasswordValues = await passwordSchema.validate(data , {abortEarly:false});
            setErrors({});
            await dispatch(changePassword({body:values , token})).unwrap();
            toast.success('password changed, log in again');
            await navigate('/login');
            dispatch(clearUser());
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return '';
            }
            return failLine('Your password is not changed' , err , 'Change password');
        }
    }

    return(
        <section id="password" className="flex max-md:flex-col justify-between items-start gap-y-[20px]">
            <div className="w-[32%] max-lg:w-[38%] max-md:w-[100%]"><h2>Password</h2><p className="mt-[8px]">A new password ends every login of your account, this one too. You log in again right after.</p></div>
            <form ref={formRef} noValidate onFocusCapture={handleTouch} onPointerDownCapture={handleTouch} onSubmit={(event)=>{event.preventDefault();handleSubmit()}} className="w-[64%] max-lg:w-[58%] max-md:w-[100%] flex flex-col gap-[20px]">
                <PasswordInput label="Current password" name="currentPassword" autoComplete="current-password" isRequired={true} error={errors.currentPassword} onChange={()=>clearError('currentPassword')}></PasswordInput>
                <PasswordInput label="New password" name="newPassword" autoComplete="new-password" help="At least 8 characters" isRequired={true} error={errors.newPassword} onChange={()=>clearError('newPassword')}></PasswordInput>
                <FailNote message={failText}></FailNote>
                <div className="flex justify-end"><Button label="Change password" type="submit" variant="btn-secondary" isLoading={isBusy}></Button></div>
            </form>
            {isAsking && <ConfirmModal icon="fa-lock" title="Discard the New Password?" text="Your password is not changed yet." label="Discard" actionIcon="fa-solid fa-trash" variant="btn btn-error" action={leave} onClose={()=>setAsking(false)}></ConfirmModal>}
        </section>
    )
}
