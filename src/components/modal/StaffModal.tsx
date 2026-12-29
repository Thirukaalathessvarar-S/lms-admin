import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {createStaff} from '../../store/asyncThunk/userThunk.ts'
import {staffSchema} from '../../validation/userSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {staffRoleOptions} from '../../constants/menuProps.ts'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {PasswordInput} from '../common/PasswordInput.tsx'
import {Select} from '../common/Select.tsx'
import {Button} from '../common/Button.tsx'
import type {StaffErrors , StaffField , StaffModalProps , StaffValues} from '../../interfaces/types.ts'

export function StaffModal({onClose} : StaffModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saving = useSelector((state:RootState)=>state.user.saving);
    // only the super admin can add an admin
    const role = useSelector((state:RootState)=>state.auth.user?.role);
    const options = role==='super_admin' ? staffRoleOptions : staffRoleOptions.filter((option)=>option.value==='teacher');
    const [errors , setErrors] = useState<StaffErrors>({});

    function clearError(field:StaffField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: StaffValues = await staffSchema.validate(data , {abortEarly:false});
            setErrors({});
            await dispatch(createStaff({body:values , token})).unwrap();
            toast.success('account created');
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            const message = typeof err==='string' ? err : 'could not create the account';
            if(message.toLowerCase().includes('email')){
                setErrors({email:message});
                return;
            }
            toast.error(message);
        }
    }

    return(
        <Modal title="Add Staff" onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[18px]">
                <p>They can log in right away with this email and password.</p>
                <div className="flex max-sm:flex-col justify-between gap-y-[18px]">
                    <div className="w-[48%] max-sm:w-[100%]"><Input label="First name" name="firstName" autoComplete="off" isRequired={true} error={errors.firstName} onChange={()=>clearError('firstName')}></Input></div>
                    <div className="w-[48%] max-sm:w-[100%]"><Input label="Last name" name="lastName" autoComplete="off" isRequired={true} error={errors.lastName} onChange={()=>clearError('lastName')}></Input></div>
                </div>
                <Input label="Email" name="email" type="email" inputMode="email" autoComplete="off" isRequired={true} error={errors.email} onChange={()=>clearError('email')}></Input>
                <div className="flex max-sm:flex-col justify-between gap-y-[18px]">
                    <div className="w-[56%] max-sm:w-[100%]"><PasswordInput label="Password" name="password" autoComplete="new-password" help="At least 8 characters" isRequired={true} error={errors.password} onChange={()=>clearError('password')}></PasswordInput></div>
                    <div className="w-[40%] max-sm:w-[100%]"><Select label="Role" name="role" options={options} isRequired={true} error={errors.role} onChange={()=>clearError('role')}></Select></div>
                </div>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label="Create account" type="submit" isLoading={saving}></Button>
                </div>
            </form>
        </Modal>
    )
}
