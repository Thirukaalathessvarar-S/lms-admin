import {createSlice} from '@reduxjs/toolkit'
import {fetchMyEnrollments , fetchEnrolledCourses , fetchCourseOutlook , fetchLessonQuizzes , enrollCourse , cancelEnrollment} from '../../asyncThunk/enrollmentThunk.ts'
import type {StudentEnrollmentState} from '../../../interfaces/types.ts'

const initialState: StudentEnrollmentState = {
    items:[],
    total:0,
    courses:{},
    outlooks:[],
    loadingOutlook:true,
    outlookError:'',
    quizzes:[],
    quizError:'',
    loading:true,
    error:'',
    saving:false,
    savingId:null
}

const enrollmentSlice = createSlice({
    name:'student/enrollment',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchEnrolledCourses.fulfilled , (state , action)=>{
                state.courses = {...state.courses , ...action.payload};
            })
            .addCase(fetchCourseOutlook.pending , (state)=>{
                state.loadingOutlook = true;
                state.outlookError = '';
            })
            .addCase(fetchCourseOutlook.fulfilled , (state , action)=>{
                state.loadingOutlook = false;
                state.outlooks = action.payload;
            })
            .addCase(fetchCourseOutlook.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loadingOutlook = false;
                state.outlookError = action.payload ?? 'something went wrong';
            })
            .addCase(fetchLessonQuizzes.pending , (state)=>{
                state.quizError = '';
            })
            .addCase(fetchLessonQuizzes.fulfilled , (state , action)=>{
                state.quizzes = action.payload;
            })
            .addCase(fetchLessonQuizzes.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.quizError = action.payload ?? 'something went wrong';
            })
            .addCase(fetchMyEnrollments.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchMyEnrollments.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload.items;
                state.total = action.payload.total;
            })
            .addCase(fetchMyEnrollments.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(enrollCourse.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            // the explore page reads this list to show which courses are already joined
            .addCase(enrollCourse.fulfilled , (state , action)=>{
                state.savingId = null;
                state.items = [action.payload , ...state.items.filter((item)=>item.id!==action.payload.id)];
            })
            .addCase(enrollCourse.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(cancelEnrollment.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            // the api sends no body back , so the row is marked here
            .addCase(cancelEnrollment.fulfilled , (state , action)=>{
                state.savingId = null;
                state.items = state.items.map((item)=>item.id===action.meta.arg.id ? {...item , status:'cancelled'} : item);
            })
            .addCase(cancelEnrollment.rejected , (state)=>{
                state.savingId = null;
            })
    },
})

export default enrollmentSlice.reducer
