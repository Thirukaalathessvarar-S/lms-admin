import {createAsyncThunk} from '@reduxjs/toolkit'
import {getDashboard , getCourseCompletion} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {DashboardSummary , CourseCompletion , PageQuery} from '../../interfaces/types.ts'

export const fetchDashboard = createAsyncThunk<DashboardSummary , string , {rejectValue:string}>('dashboard/fetchDashboard' , async (token , {rejectWithValue})=>{
    try{
        const data = await getDashboard(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the dashboard'));
    }
})

export const fetchCompletion = createAsyncThunk<{items:CourseCompletion[]; total:number} , PageQuery , {rejectValue:string}>('dashboard/fetchCompletion' , async (query , {rejectWithValue})=>{
    try{
        const data = await getCourseCompletion(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the completion rates'));
    }
})
