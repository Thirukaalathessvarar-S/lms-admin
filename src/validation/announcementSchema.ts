import * as yup from 'yup'
import {textRule} from './rules.ts'

export const announcementSchema = yup.object({
    title:textRule('Title' , 3 , 120),
    message:textRule('Message' , 10 , 1000),
    audience:yup.string<'students' | 'teachers' | 'everyone'>().required('Send to is required').oneOf(['students' , 'teachers' , 'everyone'] , 'Send to must be one of the list')
})
