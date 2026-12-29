import * as yup from 'yup'
import {textRule} from './rules.ts'

export const testimonialSchema = yup.object({
    body:textRule('Testimonial' , 20 , 500),
    // not ticked sends nothing at all
    hasConsent:yup.boolean().required('Tick the box to agree').oneOf([true] , 'Tick the box to agree')
})
