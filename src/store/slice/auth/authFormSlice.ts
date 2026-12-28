import {createSlice} from '@reduxjs/toolkit'
import {loginUser , forgotPassword} from '../../asyncThunk/authThunk.ts'
import type {AuthState} from '../../../interfaces/types.ts'

const initialState: AuthState = {
    loading:false,
    error:'',
    message:''
}

const authFormSlice = createSlice({
    name:'authForm',
    initialState,
    reducers:{
        clearAuthMessage(state){
            state.error = '';
            state.message = '';
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(loginUser.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(loginUser.fulfilled , (state)=>{
                state.loading = false;
            })
            .addCase(loginUser.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(forgotPassword.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(forgotPassword.fulfilled , (state , action)=>{
                state.loading = false;
                state.message = action.payload;
            })
            .addCase(forgotPassword.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
    },
})

export const {clearAuthMessage} = authFormSlice.actions
export default authFormSlice.reducer
