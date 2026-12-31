import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {editComment} from '../../store/asyncThunk/commentThunk.ts'
import {textRule} from '../../validation/rules.ts'
import {failLine} from '../../utils/failLine.ts'
import {FormModal} from './FormModal.tsx'
import {Input} from '../common/Input.tsx'
import type {CommentModalProps} from '../../interfaces/types.ts'

export function CommentModal({comment , onClose} : CommentModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [textError , setTextError] = useState<string>('');
    const word = comment.parentId ? 'answer' : 'question';
    const label = comment.parentId ? 'Your answer' : 'Your question';

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const body = await textRule(label , 1 , 2000).validate(data.text);
            await dispatch(editComment({id:comment.id , body , token})).unwrap();
            toast.success(`${word} changed`);
            onClose();
            return '';
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setTextError(err.message);
                return '';
            }
            return failLine(`The ${word} is not saved` , err , `Save ${word}`);
        }
    }

    return(
        <FormModal title={comment.parentId ? 'Edit Answer' : 'Edit Question'} saveLabel={`Save ${word}`} problems={[textError]} onSubmit={handleSubmit} onClose={onClose}>
            <Input label={label} name="text" defaultValue={comment.body} isRequired={true} isTextarea={true} error={textError} onChange={()=>setTextError('')}></Input>
        </FormModal>
    )
}
