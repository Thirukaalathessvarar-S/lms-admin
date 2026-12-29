import * as yup from 'yup'
import {emailRule} from './rules.ts'
import {textRule , passwordRule} from './rules.ts'

export const loginSchema = yup.object({
    email:emailRule('Email'),
    password:yup.string().required('Password is required')
})

export const forgotSchema = emailRule('Email');

// student side
export const registerSchema = yup.object({
    firstName:textRule('First name' , 1 , 50),
    lastName:textRule('Last name' , 1 , 50),
    email:emailRule('Email'),
    password:passwordRule('Password')
})

export const resetSchema = yup.object({
    newPassword:passwordRule('New password'),
    confirmPassword:yup.string().required('Confirm password is required').oneOf([yup.ref('newPassword')] , 'Confirm password must match the new password')
})
