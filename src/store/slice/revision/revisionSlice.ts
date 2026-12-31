import {createSlice , isFulfilled} from '@reduxjs/toolkit'
import {fetchPendingRevisions , setRevisionStatus , fetchCourseRevision , fetchRevision , discardRevision} from '../../asyncThunk/reviewThunk.ts'
import {saveLesson , deleteLesson , reorderLessons} from '../../asyncThunk/lessonThunk.ts'
import {saveQuiz , deleteQuiz} from '../../asyncThunk/quizThunk.ts'
import {saveAssignment , deleteAssignment , restoreAssignment} from '../../asyncThunk/assignmentThunk.ts'
import {saveExam , deleteExam , restoreExam} from '../../asyncThunk/examThunk.ts'
import {saveCourse} from '../../asyncThunk/courseThunk.ts'
import type {RevisionState} from '../../../interfaces/types.ts'

const initialState: RevisionState = {
    pending:[],
    pendingTotal:0,
    open:null,
    checkedId:'',
    changeCount:0,
    loading:true,
    error:'',
    savingId:null
}

const revisionSlice = createSlice({
    name:'revision',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchPendingRevisions.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchPendingRevisions.fulfilled , (state , action)=>{
                state.loading = false;
                state.pending = action.payload.items;
                state.pendingTotal = action.payload.total;
            })
            .addCase(fetchPendingRevisions.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(setRevisionStatus.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            // a sent revision waits for an admin , a decided one leaves the admin's list
            .addCase(setRevisionStatus.fulfilled , (state , action)=>{
                state.savingId = null;
                state.pendingTotal -= state.pending.some((item)=>item.id===action.payload) ? 1 : 0;
                state.pending = state.pending.filter((item)=>item.id!==action.payload);
                if(state.open?.id===action.payload){
                    state.open = {...state.open , status:action.meta.arg.action==='submit' ? 'pending' : state.open.status};
                }
            })
            // the same course read again keeps its changes on screen
            .addCase(fetchCourseRevision.pending , (state , action)=>{
                state.error = '';
                if(state.open?.courseId!==action.meta.arg.id){
                    state.open = null;
                }
                if(state.checkedId!==action.meta.arg.id){
                    state.checkedId = '';
                }
            })
            .addCase(fetchCourseRevision.fulfilled , (state , action)=>{
                state.checkedId = action.meta.arg.id;
                state.open = action.payload;
            })
            .addCase(fetchCourseRevision.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchRevision.pending , (state)=>{
                state.open = null;
                state.checkedId = '';
                state.loading = true;
            })
            .addCase(fetchRevision.fulfilled , (state , action)=>{
                state.loading = false;
                state.open = action.payload;
            })
            .addCase(fetchRevision.rejected , (state , action)=>{
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(discardRevision.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(discardRevision.fulfilled , (state)=>{
                state.savingId = null;
                state.open = null;
            })
            .addCase(discardRevision.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(setRevisionStatus.rejected , (state)=>{
                state.savingId = null;
            })
            // a change to a live course lands in its revision , so the panel asks again
            .addMatcher(isFulfilled(saveCourse , saveLesson , deleteLesson , reorderLessons , saveQuiz , deleteQuiz , saveAssignment , deleteAssignment , restoreAssignment , saveExam , deleteExam , restoreExam) , (state)=>{
                state.changeCount += 1;
            })
    },
})

export default revisionSlice.reducer
