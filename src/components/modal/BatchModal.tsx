import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveBatch} from '../../store/asyncThunk/batchThunk.ts'
import {batchSchema} from '../../validation/questionSchema.ts'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {Button} from '../common/Button.tsx'
import type {BatchModalProps , BatchValues} from '../../interfaces/types.ts'

export function BatchModal({courseId , batch , onClose} : BatchModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saving = useSelector((state:RootState)=>state.batch.saving);
    const [nameError , setNameError] = useState<string>('');

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: BatchValues = await batchSchema.validate(data);
            await dispatch(saveBatch({courseId , id:batch?.id , name:values.name , token})).unwrap();
            toast.success(batch ? 'batch renamed' : 'batch added');
            onClose();
        }
        catch(err){
            setNameError(err instanceof yup.ValidationError ? err.message : typeof err==='string' ? err : 'could not save the batch');
        }
    }

    return(
        <Modal title={batch ? 'Rename Batch' : 'New Batch'} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[20px]">
                <Input label="Batch name" name="name" defaultValue={batch?.name} placeholder="Monday evening" isRequired={true} error={nameError} onChange={()=>setNameError('')}></Input>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label={batch ? 'Save name' : 'Add batch'} type="submit" isLoading={saving}></Button>
                </div>
            </form>
        </Modal>
    )
}
