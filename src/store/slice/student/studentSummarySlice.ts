import {createSlice} from '@reduxjs/toolkit'
import {fetchStudentCourses , fetchStudentSummary} from '../../asyncThunk/dashboardThunk.ts'
import type {StudentSummaryState} from '../../../interfaces/types.ts'

const initialState: StudentSummaryState = {
    summary:null,
    loading:true,
    error:'',
    courses:{items:[] , total:0 , loading:true , error:''}
}

const studentSummarySlice = createSlice({
    name:'student/summary',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchStudentSummary.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchStudentSummary.fulfilled , (state , action)=>{
                state.loading = false;
                state.summary = action.payload;
            })
            .addCase(fetchStudentSummary.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchStudentCourses.pending , (state)=>{
                state.courses.loading = true;
                state.courses.error = '';
            })
            .addCase(fetchStudentCourses.fulfilled , (state , action)=>{
                state.courses.loading = false;
                state.courses.items = action.payload.items;
                state.courses.total = action.payload.total;
            })
            .addCase(fetchStudentCourses.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.courses.loading = false;
                state.courses.error = action.payload ?? 'something went wrong';
            })
    },
})

export default studentSummarySlice.reducer
