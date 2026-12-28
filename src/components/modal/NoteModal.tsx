import {useState} from 'react'
import * as yup from 'yup'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {Button} from '../common/Button.tsx'
import {noteSchema} from '../../validation/courseSchema.ts'
import type {NoteModalProps} from '../../interfaces/types.ts'

export function NoteModal({title , text , label , action , onClose} : NoteModalProps){
    const [noteError , setNoteError] = useState<string>('');

    async function handleSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const note = await noteSchema.validate(form.get('note'));
            action(note);
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setNoteError(err.message);
                return;
            }
            throw err;
        }
    }

    return(
        <Modal title={title} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[20px]">
                <p>{text}</p>
                <Input label="Note" name="note" isTextarea={true} isRequired={true} error={noteError} onChange={()=>setNoteError('')}></Input>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label={label} type="submit" variant="btn-secondary"></Button>
                </div>
            </form>
        </Modal>
    )
}
