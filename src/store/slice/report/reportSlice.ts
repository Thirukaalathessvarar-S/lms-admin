import {createSlice} from '@reduxjs/toolkit'
import {fetchEnrollmentReport , fetchCourseReport , fetchTeacherReport} from '../../asyncThunk/reportThunk.ts'
import type {ReportState} from '../../../interfaces/types.ts'

const initialState: ReportState = {
    totals:null,
    totalsError:'',
    courses:{items:[] , total:0 , loading:true , error:''},
    teachers:{items:[] , total:0 , loading:true , error:''}
}

const reportSlice = createSlice({
    name:'report',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchEnrollmentReport.pending , (state)=>{
                state.totalsError = '';
            })
            .addCase(fetchEnrollmentReport.fulfilled , (state , action)=>{
                state.totals = action.payload;
            })
            .addCase(fetchEnrollmentReport.rejected , (state , action)=>{
                if(!action.meta.aborted){
                    state.totalsError = action.payload ?? 'something went wrong';
                }
            })
            .addCase(fetchCourseReport.pending , (state)=>{
                state.courses.loading = true;
                state.courses.error = '';
            })
            .addCase(fetchCourseReport.fulfilled , (state , action)=>{
                state.courses = {...action.payload , loading:false , error:''};
            })
            .addCase(fetchCourseReport.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.courses.loading = false;
                state.courses.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchTeacherReport.pending , (state)=>{
                state.teachers.loading = true;
                state.teachers.error = '';
            })
            .addCase(fetchTeacherReport.fulfilled , (state , action)=>{
                state.teachers = {...action.payload , loading:false , error:''};
            })
            .addCase(fetchTeacherReport.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.teachers.loading = false;
                state.teachers.error = action.payload ?? 'something went wrong';
            })
    },
})

export default reportSlice.reducer
