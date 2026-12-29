import {createAsyncThunk} from '@reduxjs/toolkit'
import {getEnrollmentReport , getCourseReport , getTeacherReport} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {PageQuery , EnrollmentReport , CourseReport , TeacherReport} from '../../interfaces/types.ts'

export const fetchEnrollmentReport = createAsyncThunk<EnrollmentReport , string , {rejectValue:string}>('report/fetchEnrollmentReport' , async (token , {rejectWithValue})=>{
    try{
        const data = await getEnrollmentReport(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the totals'));
    }
})

export const fetchCourseReport = createAsyncThunk<{items:CourseReport[]; total:number} , PageQuery , {rejectValue:string}>('report/fetchCourseReport' , async (query , {rejectWithValue})=>{
    try{
        const data = await getCourseReport(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the courses'));
    }
})

export const fetchTeacherReport = createAsyncThunk<{items:TeacherReport[]; total:number} , PageQuery , {rejectValue:string}>('report/fetchTeacherReport' , async (query , {rejectWithValue})=>{
    try{
        const data = await getTeacherReport(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the teachers'));
    }
})
