import {useState} from 'react'
import * as yup from 'yup'
import {FormModal} from './FormModal.tsx'
import {Input} from '../common/Input.tsx'
import {noteSchema} from '../../validation/courseSchema.ts'
import type {NoteModalProps} from '../../interfaces/types.ts'

// a question that needs a note , it stays open until the note is sent
export function NoteModal({title , about , text , label , isHard , run , onClose} : NoteModalProps){
    const [noteError , setNoteError] = useState<string>('');

    async function handleSubmit(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const note = await noteSchema.validate(form.get('note'));
            setNoteError('');
            return await run(note);
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setNoteError(err.message);
                return '';
            }
            throw err;
        }
    }

    return(
        <FormModal title={title} saveLabel={label} saveIcon={isHard ? 'fa-solid fa-xmark' : undefined} saveVariant={isHard ? 'btn btn-error' : 'btn'} onSubmit={handleSubmit} onClose={onClose}>
            {about && <p title={about} className="card-title line-clamp-2">{about}</p>}
            <p>{text}</p>
            <Input label="Note" name="note" isTextarea={true} isRequired={true} error={noteError} onChange={()=>setNoteError('')}></Input>
        </FormModal>
    )
}
