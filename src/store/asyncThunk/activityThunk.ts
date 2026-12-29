import {createAsyncThunk} from '@reduxjs/toolkit'
import {getActivity , getUsers} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Activity , ActivityQuery , User} from '../../interfaces/types.ts'

const PEOPLE_LIMIT = 10;

export const fetchActivity = createAsyncThunk<{items:Activity[]; total:number} , ActivityQuery , {rejectValue:string}>('activity/fetchActivity' , async (query , {rejectWithValue})=>{
    try{
        const data = await getActivity(query);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the activity log'));
    }
})

export const searchPeople = createAsyncThunk<User[] , {search:string; token:string} , {rejectValue:string}>('activity/searchPeople' , async (query , {rejectWithValue})=>{
    try{
        const data = await getUsers(0 , PEOPLE_LIMIT , query.search , undefined , undefined , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not search'));
    }
})
