import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {eraseUser} from '../../store/asyncThunk/userThunk.ts'
import {eraseSchema} from '../../validation/userSchema.ts'
import {fullName} from '../../utils/names.ts'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {Button} from '../common/Button.tsx'
import type {EraseModalProps} from '../../interfaces/types.ts'

export function EraseModal({user , onRefusal , onClose} : EraseModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const savingId = useSelector((state:RootState)=>state.user.savingId);
    const [typed , setTyped] = useState<string>('');
    const [error , setError] = useState<string>('');
    // the button works only for the email of this account
    const isMatch = typed.trim().toLowerCase()===user.email.toLowerCase();

    function handleType(value:string){
        setTyped(value);
        setError('');
    }

    async function handleSubmit(){
        try{
            const values = await eraseSchema.validate({email:typed});
            await dispatch(eraseUser({id:user.id , email:values.email , token})).unwrap();
            toast.success('personal details erased');
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setError(err.message);
                return;
            }
            const message = typeof err==='string' ? err : 'could not erase the details';
            if(message.startsWith('Unpublish')){
                onRefusal(message);
                onClose();
                return;
            }
            setError(message);
        }
    }

    return(
        <Modal title="Erase Personal Details?" onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit()}} className="flex flex-col gap-[18px]">
                <p>This cannot be undone. {fullName(user)} will be removed and can never log in again.</p>
                <p><span className="label">Replaced:</span> name, email, photo, password, their notifications and the names of files they handed in.</p>
                <p><span className="label">Stays:</span> marks, certificates with the printed name, and text they wrote, shown as Former Member. A name typed inside a text or a file stays too.</p>
                <Input label={`Type ${user.email} to confirm`} name="email" type="email" inputMode="email" autoComplete="off" isRequired={true} error={error} onChange={handleType}></Input>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label="Erase details" type="submit" variant="btn-danger" isDisabled={!isMatch} isLoading={savingId===user.id}></Button>
                </div>
            </form>
        </Modal>
    )
}
