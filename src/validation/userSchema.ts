import * as yup from 'yup'
import {textRule , emailRule , passwordRule , optionalUrl} from './rules.ts'

export const profileSchema = yup.object({
    firstName:textRule('First name' , 1 , 50),
    lastName:textRule('Last name' , 1 , 50),
    avatarUrl:optionalUrl('Photo link')
})

export const passwordSchema = yup.object({
    currentPassword:yup.string().required('Current password is required'),
    newPassword:passwordRule('New password')
})

export const staffSchema = yup.object({
    firstName:textRule('First name' , 1 , 50),
    lastName:textRule('Last name' , 1 , 50),
    email:emailRule('Email'),
    password:passwordRule('Password'),
    role:yup.string<'admin' | 'teacher'>().required('Role is required').oneOf(['admin' , 'teacher'] , 'Role must be admin or instructor')
})

export const eraseSchema = yup.object({
    email:emailRule('Email')
})

// student side
export const studentProfileSchema = yup.object({
    firstName:textRule('First name' , 1 , 50),
    lastName:textRule('Last name' , 1 , 50),
    avatarUrl:yup.string().trim().url('Photo link must be a full link, starting with https://').max(2048 , 'Photo link must be at most 2048 characters')
})
