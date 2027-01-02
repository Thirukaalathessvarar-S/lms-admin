import {createSlice , isAnyOf , isFulfilled , isPending , isRejected} from '@reduxjs/toolkit'
import {fetchExams , fetchExam , saveExam , deleteExam , fetchDeletedExams , restoreExam , fetchExamAttempts , fetchExamAttempt , findExamCourse , publishAttempt , publishResults} from '../../asyncThunk/examThunk.ts'
import {flagAnswer , savePenalty , removePenalty , markAnswer} from '../../asyncThunk/markingThunk.ts'
import {openList} from '../../../utils/openList.ts'
import type {ExamState} from '../../../interfaces/types.ts'

const initialState: ExamState = {
    listId:'',
    items:[],
    deleted:[],
    detail:null,
    attempt:null,
    attemptError:'',
    courseIds:{},
    attempts:[],
    attemptTotal:0,
    mark:{id:'' , key:'' , counts:{} , edits:0},
    loading:true,
    error:'',
    saving:false,
    savingId:null
}

const examSlice = createSlice({
    name:'exam',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchExams.pending , (state , action)=>{
                // the same list read again keeps its rows on screen
                state.loading = state.listId!==action.meta.arg.id || state.error!=='';
                if(state.listId!==action.meta.arg.id){
                    state.items = [];
                    state.listId = action.meta.arg.id;
                }
                state.error = '';
            })
            .addCase(fetchExams.fulfilled , (state , action)=>{
                state.loading = false;
                state.listId = action.meta.arg.id;
                state.items = action.payload;
            })
            .addCase(fetchExams.rejected , (state , action)=>{
                if(action.meta.aborted){
                    state.listId = '';
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchExam.pending , (state)=>{
                state.error = '';
                state.detail = null;
            })
            .addCase(fetchExam.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(fetchExam.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveExam.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(fetchDeletedExams.fulfilled , (state , action)=>{
                state.deleted = action.payload;
            })
            .addCase(fetchExamAttempts.pending , (state , action)=>{
                const isAgain = openList(state.mark , action.meta.arg.id , action.meta.arg);
                state.loading = !isAgain || state.loading || state.error!=='';
                state.error = '';
            })
            .addCase(fetchExamAttempts.fulfilled , (state , action)=>{
                state.loading = false;
                state.attempts = action.payload.items;
                state.attemptTotal = action.payload.total;
                state.mark.counts = action.payload.counts;
            })
            .addCase(fetchExamAttempts.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchExamAttempt.pending , (state , action)=>{
                state.attemptError = '';
                if(state.attempt?.id!==action.meta.arg.id){
                    state.attempt = null;
                }
            })
            .addCase(fetchExamAttempt.fulfilled , (state , action)=>{
                state.attempt = action.payload;
                const isMoved = state.attempts.some((item)=>item.id===action.payload.id && item.status!==action.payload.status);
                state.mark.edits += isMoved ? 1 : 0;
                state.attempts = state.attempts.map((item)=>item.id===action.payload.id ? action.payload : item);
            })
            .addCase(fetchExamAttempt.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.attemptError = action.payload ?? 'something went wrong';
            })
            // looked up and not found , the page then says so
            .addCase(findExamCourse.rejected , (state , action)=>{
                if(!action.meta.aborted){
                    state.courseIds[action.meta.arg.id] = '';
                }
            })
            .addCase(findExamCourse.fulfilled , (state , action)=>{
                state.courseIds[action.meta.arg.id] = action.payload;
            })
            // the open attempt shows the change at once , its new score follows
            .addMatcher(isFulfilled(flagAnswer , savePenalty , removePenalty , markAnswer) , (state , action)=>{
                if(state.attempt?.answers){
                    state.attempt.answers = state.attempt.answers.map((item)=>item.id===action.payload.id ? {...item , ...action.payload} : item);
                }
            })
            .addMatcher(isPending(saveExam , publishResults) , (state)=>{
                state.saving = true;
            })
            .addMatcher(isAnyOf(isFulfilled(saveExam , publishResults) , isRejected(saveExam , publishResults)) , (state)=>{
                state.saving = false;
            })
            .addMatcher(isPending(deleteExam , restoreExam , publishAttempt) , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addMatcher(isAnyOf(isFulfilled(deleteExam , restoreExam , publishAttempt) , isRejected(deleteExam , restoreExam , publishAttempt)) , (state)=>{
                state.savingId = null;
            })
    },
})

export default examSlice.reducer
