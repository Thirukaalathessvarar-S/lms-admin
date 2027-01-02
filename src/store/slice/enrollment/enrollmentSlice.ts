import {createSlice} from '@reduxjs/toolkit'
import {fetchCourseStudents , fetchStudentNames , removeCourseStudent} from '../../asyncThunk/enrollmentThunk.ts'
import {openList} from '../../../utils/openList.ts'
import type {EnrollmentState} from '../../../interfaces/types.ts'

const initialState: EnrollmentState = {
    students:[],
    total:0,
    mark:{id:'' , key:'' , counts:{} , edits:0},
    names:{},
    savingId:null,
    loading:true,
    error:''
}

const enrollmentSlice = createSlice({
    name:'enrollment',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchCourseStudents.pending , (state , action)=>{
                const isAgain = openList(state.mark , action.meta.arg.id , action.meta.arg);
                state.loading = !isAgain || state.loading || state.error!=='';
                state.error = '';
            })
            .addCase(fetchCourseStudents.fulfilled , (state , action)=>{
                state.loading = false;
                state.students = action.payload.items;
                state.total = action.payload.total;
                state.mark.counts = action.payload.counts;
            })
            .addCase(fetchCourseStudents.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(removeCourseStudent.pending , (state , action)=>{
                state.savingId = action.meta.arg.studentId;
            })
            .addCase(removeCourseStudent.fulfilled , (state)=>{
                state.savingId = null;
            })
            .addCase(removeCourseStudent.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(fetchStudentNames.fulfilled , (state , action)=>{
                state.names = {...state.names , ...action.payload};
            })
    },
})

export default enrollmentSlice.reducer
