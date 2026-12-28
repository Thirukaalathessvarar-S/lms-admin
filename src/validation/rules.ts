import * as yup from 'yup'
import {emailPattern} from '../constants/patterns.ts'

// every rule takes the field's label , so each message starts with it (C32)

// an empty number box is "not filled in" , not NaN
export function blankToUndefined(value:number , original:unknown){
    return original==='' || original===null ? undefined : value;
}

export function textRule(label:string , min:number , max:number){
    return yup.string().trim().required(`${label} is required`).min(min , `${label} must be at least ${min} characters`).max(max , `${label} must be at most ${max} characters`);
}

export function optionalText(label:string , max:number){
    return yup.string().trim().max(max , `${label} must be at most ${max} characters`);
}

export function emailRule(label:string){
    return yup.string().trim().required(`${label} is required`).max(255 , `${label} must be at most 255 characters`).matches(emailPattern , `${label} is not valid`);
}

// the backend asks for 8 characters at least
export function passwordRule(label:string){
    return yup.string().required(`${label} is required`).min(8 , `${label} must be at least 8 characters`).max(72 , `${label} must be at most 72 characters`);
}

export function wholeNumber(label:string , min:number , max:number){
    return yup.number().transform(blankToUndefined).typeError(`${label} must be a number`).required(`${label} is required`).integer(`${label} must be a whole number`).min(min , `${label} must be at least ${min}`).max(max , `${label} must be at most ${max}`);
}

export function urlRule(label:string){
    return yup.string().trim().required(`${label} is required`).url(`${label} must be a full link, starting with https://`).max(2048 , `${label} must be at most 2048 characters`);
}

// unlike optionalUrl it takes localhost , where uploaded covers point while developing
export function optionalWebAddress(label:string){
    return yup.string().trim().matches(/^(https?:\/\/\S+)?$/i , `${label} must be a full link, starting with https://`).max(2048 , `${label} must be at most 2048 characters`);
}

export function optionalUrl(label:string){
    return yup.string().trim().url(`${label} must be a full link, starting with https://`).max(2048 , `${label} must be at most 2048 characters`);
}
