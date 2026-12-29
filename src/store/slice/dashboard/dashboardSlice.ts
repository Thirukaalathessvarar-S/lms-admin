import {createSlice} from '@reduxjs/toolkit'
import {fetchDashboard , fetchCompletion} from '../../asyncThunk/dashboardThunk.ts'
import {createStaff} from '../../asyncThunk/userThunk.ts'
import type {DashboardState} from '../../../interfaces/types.ts'

const initialState: DashboardState = {
    summary:null,
    loading:true,
    error:'',
    completion:{items:[] , total:0 , loading:true , error:''}
}

const dashboardSlice = createSlice({
    name:'dashboard',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchDashboard.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchDashboard.fulfilled , (state , action)=>{
                state.loading = false;
                state.summary = action.payload;
            })
            .addCase(fetchDashboard.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchCompletion.pending , (state)=>{
                state.completion.loading = true;
                state.completion.error = '';
            })
            .addCase(fetchCompletion.fulfilled , (state , action)=>{
                state.completion.loading = false;
                state.completion.items = action.payload.items;
                state.completion.total = action.payload.total;
            })
            .addCase(fetchCompletion.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.completion.loading = false;
                state.completion.error = action.payload ?? 'something went wrong';
            })
            // a teacher added from the dashboard shows in the number at once
            .addCase(createStaff.fulfilled , (state , action)=>{
                if(action.payload.role==='teacher' && state.summary && state.summary.totals.teachers!==null){
                    state.summary.totals.teachers += 1;
                }
            })
    },
})

export default dashboardSlice.reducer
