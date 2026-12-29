import {createSlice , type PayloadAction} from '@reduxjs/toolkit'
import {clearUser} from '../auth/authSlice.ts'
import {studentFetchQuizzes , startQuiz , fetchMyQuizAttempts , submitQuiz , studentFetchQuiz , fetchQuizAttempt} from '../../asyncThunk/quizThunk.ts'
import type {StudentQuizState , QuizDrafts , DraftAnswer} from '../../../interfaces/types.ts'

// answers of quizzes that are not handed in yet , the api keeps them only on submit
function loadDrafts(): QuizDrafts {
    try{
        return JSON.parse(localStorage.getItem('lms-admin-quiz') ?? 'null') ?? {};
    }
    catch{
        return {};
    }
}

const initialState: StudentQuizState = {
    items:[],
    detail:null,
    attempt:null,
    attempts:[],
    drafts:loadDrafts(),
    loading:false,
    error:'',
    saving:false
}

const quizSlice = createSlice({
    name:'student/quiz',
    initialState,
    reducers:{
        keepAnswer(state , action:PayloadAction<DraftAnswer>){
            const {attemptId , questionId , answer} = action.payload;
            state.drafts[attemptId] = {...state.drafts[attemptId] , [questionId]:answer};
        },
        closeAttempt(state){
            state.attempt = null;
        },
        closeQuiz(state){
            state.detail = null;
            state.attempt = null;
            state.attempts = [];
            state.error = '';
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(clearUser , (state)=>{
                state.drafts = {};
            })
            .addCase(studentFetchQuizzes.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(studentFetchQuizzes.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(studentFetchQuizzes.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(studentFetchQuiz.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(studentFetchQuiz.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchQuizAttempt.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchQuizAttempt.fulfilled , (state , action)=>{
                state.attempt = action.payload;
            })
            .addCase(startQuiz.pending , (state)=>{
                state.saving = true;
            })
            .addCase(startQuiz.fulfilled , (state , action)=>{
                state.saving = false;
                state.attempt = action.payload;
            })
            .addCase(startQuiz.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(fetchMyQuizAttempts.fulfilled , (state , action)=>{
                state.attempts = action.payload;
            })
            .addCase(submitQuiz.pending , (state)=>{
                state.saving = true;
            })
            // the marked attempt replaces the open one and joins the attempt list
            .addCase(submitQuiz.fulfilled , (state , action)=>{
                state.saving = false;
                state.attempt = action.payload;
                delete state.drafts[action.payload.id];
                state.attempts = [action.payload , ...state.attempts.filter((item)=>item.id!==action.payload.id)];
            })
            .addCase(submitQuiz.rejected , (state)=>{
                state.saving = false;
            })
    },
})

export const {closeAttempt , closeQuiz , keepAnswer} = quizSlice.actions
export default quizSlice.reducer
