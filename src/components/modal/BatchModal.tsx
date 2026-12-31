import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveBatch} from '../../store/asyncThunk/batchThunk.ts'
import {batchSchema} from '../../validation/questionSchema.ts'
import {failLine} from '../../utils/failLine.ts'
import {FormModal} from './FormModal.tsx'
import {Input} from '../common/Input.tsx'
import type {BatchModalProps , BatchValues} from '../../interfaces/types.ts'

export function BatchModal({courseId , batch , onClose} : BatchModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [nameError , setNameError] = useState<string>('');
    const saveLabel = batch ? 'Save name' : 'Add batch';

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: BatchValues = await batchSchema.validate(data);
            await dispatch(saveBatch({courseId , id:batch?.id , name:values.name , token})).unwrap();
            toast.success(batch ? 'batch renamed' : 'batch added');
            onClose();
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setNameError(err.message);
                return '';
            }
            return failLine('The batch is not saved' , err , saveLabel);
        }
    }

    return(
        <FormModal title={batch ? 'Rename Batch' : 'New Batch'} saveLabel={saveLabel} problems={[nameError]} onSubmit={handleSubmit} onClose={onClose}>
            <Input label="Batch name" name="name" defaultValue={batch?.name} placeholder="Monday evening" isRequired={true} error={nameError} onChange={()=>setNameError('')}></Input>
        </FormModal>
    )
}
