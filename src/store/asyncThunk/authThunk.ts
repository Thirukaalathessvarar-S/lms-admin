import {createAsyncThunk} from '@reduxjs/toolkit'
import {postLogin , postForgotPassword} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {STUDENT_ACCOUNT} from '../../constants/brand.ts'
import type {LoginResult , LoginValues} from '../../interfaces/types.ts'

// a student never gets a session here , the login page then shows the way to the student site
export const loginUser = createAsyncThunk<LoginResult , LoginValues , {rejectValue:string}>('auth/loginUser' , async (values , {rejectWithValue})=>{
    try{
        const data = await postLogin(values);
        if(data.data.user.role==='student'){
            return rejectWithValue(STUDENT_ACCOUNT);
        }
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not log in'));
    }
})

export const forgotPassword = createAsyncThunk<string , string , {rejectValue:string}>('auth/forgotPassword' , async (email , {rejectWithValue})=>{
    try{
        const data = await postForgotPassword(email);
        return data.message ?? 'reset link sent if the account exists';
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not send the reset link'));
    }
})

