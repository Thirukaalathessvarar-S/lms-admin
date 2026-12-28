import * as yup from 'yup'
import {emailRule} from './rules.ts'

export const loginSchema = yup.object({
    email:emailRule('Email'),
    password:yup.string().required('Password is required')
})

export const forgotSchema = emailRule('Email');
