import {createSlice} from '@reduxjs/toolkit'
import {studentFetchAssignments , studentFetchAssignment , saveSubmission} from '../../asyncThunk/assignmentThunk.ts'
import type {StudentAssignmentState} from '../../../interfaces/types.ts'

const initialState: StudentAssignmentState = {
    items:[],
    detail:null,
    submission:null,
    loading:false,
    error:'',
    saving:false,
    savingId:null
}

const assignmentSlice = createSlice({
    name:'student/assignment',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(studentFetchAssignments.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(studentFetchAssignments.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(studentFetchAssignments.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(studentFetchAssignment.pending , (state)=>{
                state.loading = true;
                state.error = '';
                state.detail = null;
                state.submission = null;
            })
            .addCase(studentFetchAssignment.fulfilled , (state , action)=>{
                state.loading = false;
                state.detail = action.payload.assignment;
                state.submission = action.payload.submission;
            })
            .addCase(studentFetchAssignment.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveSubmission.pending , (state)=>{
                state.saving = true;
            })
            .addCase(saveSubmission.fulfilled , (state , action)=>{
                state.saving = false;
                state.submission = action.payload;
            })
            .addCase(saveSubmission.rejected , (state)=>{
                state.saving = false;
            })
    },
})

export default assignmentSlice.reducer
