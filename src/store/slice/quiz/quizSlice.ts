import {createSlice , isAnyOf , isFulfilled , isPending , isRejected} from '@reduxjs/toolkit'
import {fetchQuizzes , fetchQuiz , saveQuiz , deleteQuiz , fetchQuizAttempts , fetchQuizAttempt} from '../../asyncThunk/quizThunk.ts'
import {openList} from '../../../utils/openList.ts'
import type {QuizState} from '../../../interfaces/types.ts'

const initialState: QuizState = {
    listId:'',
    items:[],
    detail:null,
    attempt:null,
    attemptError:'',
    attempts:[],
    attemptTotal:0,
    mark:{id:'' , key:'' , counts:{} , edits:0},
    loading:true,
    error:'',
    saving:false,
    savingId:null
}

const quizSlice = createSlice({
    name:'quiz',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchQuizzes.pending , (state , action)=>{
                // the same list read again keeps its rows on screen
                state.loading = state.listId!==action.meta.arg.id || state.error!=='';
                if(state.listId!==action.meta.arg.id){
                    state.items = [];
                    state.listId = action.meta.arg.id;
                }
                state.error = '';
            })
            .addCase(fetchQuizzes.fulfilled , (state , action)=>{
                state.loading = false;
                state.listId = action.meta.arg.id;
                state.items = action.payload;
            })
            .addCase(fetchQuizzes.rejected , (state , action)=>{
                if(action.meta.aborted){
                    state.listId = '';
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchQuiz.pending , (state)=>{
                state.error = '';
                state.detail = null;
            })
            .addCase(fetchQuiz.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(fetchQuiz.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveQuiz.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(fetchQuizAttempts.pending , (state , action)=>{
                const isAgain = openList(state.mark , action.meta.arg.id , action.meta.arg);
                state.loading = !isAgain || state.loading || state.error!=='';
                state.error = '';
            })
            .addCase(fetchQuizAttempts.fulfilled , (state , action)=>{
                state.loading = false;
                state.attempts = action.payload.items;
                state.attemptTotal = action.payload.total;
                state.mark.counts = action.payload.counts;
            })
            .addCase(fetchQuizAttempts.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchQuizAttempt.pending , (state , action)=>{
                state.attemptError = '';
                if(state.attempt?.id!==action.meta.arg.id){
                    state.attempt = null;
                }
            })
            .addCase(fetchQuizAttempt.fulfilled , (state , action)=>{
                state.attempt = action.payload;
                const isMoved = state.attempts.some((item)=>item.id===action.payload.id && item.status!==action.payload.status);
                state.mark.edits += isMoved ? 1 : 0;
                state.attempts = state.attempts.map((item)=>item.id===action.payload.id ? action.payload : item);
            })
            .addCase(fetchQuizAttempt.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.attemptError = action.payload ?? 'something went wrong';
            })
            .addMatcher(isPending(saveQuiz) , (state)=>{
                state.saving = true;
            })
            .addMatcher(isAnyOf(isFulfilled(saveQuiz) , isRejected(saveQuiz)) , (state)=>{
                state.saving = false;
            })
            .addMatcher(isPending(deleteQuiz) , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addMatcher(isAnyOf(isFulfilled(deleteQuiz) , isRejected(deleteQuiz)) , (state)=>{
                state.savingId = null;
            })
    },
})

export default quizSlice.reducer
