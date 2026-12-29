import {createAsyncThunk} from '@reduxjs/toolkit'
import {getMyTestimonial , postTestimonial , patchMyTestimonial , deleteMyTestimonial , getTestimonials , patchTestimonialStatus} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {PageQuery , Testimonial , MyTestimonial , MyTestimonialAnswer , SaveTestimonialQuery , ReviewActionQuery} from '../../interfaces/types.ts'

export const fetchPendingTestimonials = createAsyncThunk<{items:Testimonial[]; total:number} , PageQuery , {rejectValue:string}>('testimonial/fetchPendingTestimonials' , async (query , {rejectWithValue})=>{
    try{
        const data = await getTestimonials('pending' , query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the waiting testimonials'));
    }
})

export const setTestimonialStatus = createAsyncThunk<string , ReviewActionQuery , {rejectValue:string}>('testimonial/setTestimonialStatus' , async (query , {rejectWithValue})=>{
    try{
        await patchTestimonialStatus(query.id , query.action , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , `could not ${query.action} the testimonial`));
    }
})

// student side
export const fetchMyTestimonial = createAsyncThunk<MyTestimonialAnswer , string , {rejectValue:string}>('testimonial/fetchMyTestimonial' , async (token , {rejectWithValue})=>{
    try{
        const data = await getMyTestimonial(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load your testimonial'));
    }
})

export const saveTestimonial = createAsyncThunk<MyTestimonial , SaveTestimonialQuery , {rejectValue:string}>('testimonial/saveTestimonial' , async (query , {rejectWithValue})=>{
    try{
        const data = query.isNew ? await postTestimonial(query.body , query.token) : await patchMyTestimonial(query.body , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not send the testimonial'));
    }
})

export const removeTestimonial = createAsyncThunk<void , string , {rejectValue:string}>('testimonial/removeTestimonial' , async (token , {rejectWithValue})=>{
    try{
        await deleteMyTestimonial(token);
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the testimonial'));
    }
})
