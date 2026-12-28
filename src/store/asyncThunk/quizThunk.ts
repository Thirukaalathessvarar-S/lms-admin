import {createAsyncThunk} from '@reduxjs/toolkit'
import {getQuizzes , getQuiz , postQuiz , updateQuiz , deleteQuiz as deleteQuizRequest , getQuizAttempts , getQuizAttempt} from '../../helpers/backend_helper.ts'
import {changedFields} from '../../utils/changedFields.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {ListQuery , Quiz , QuizAttempt , SaveQuizQuery , IdQuery} from '../../interfaces/types.ts'

export const fetchQuizzes = createAsyncThunk<Quiz[] , IdQuery , {rejectValue:string}>('quiz/fetchQuizzes' , async (query , {rejectWithValue})=>{
    try{
        const data = await getQuizzes(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the quizzes'));
    }
})

export const saveQuiz = createAsyncThunk<Quiz , SaveQuizQuery , {rejectValue:string}>('quiz/saveQuiz' , async (query , {rejectWithValue , dispatch})=>{
    const body = changedFields(query.body , query.saved);
    if(Object.keys(body).length===0){
        return rejectWithValue('nothing was changed yet');
    }
    try{
        const data = query.id ? await updateQuiz(query.id , body , query.token) : await postQuiz(query.lessonId , query.body , query.token);
        dispatch(fetchQuizzes({id:query.lessonId , token:query.token}));
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the quiz'));
    }
})

export const deleteQuiz = createAsyncThunk<string , IdQuery & {lessonId:string} , {rejectValue:string}>('quiz/deleteQuiz' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await deleteQuizRequest(query.id , query.token);
        dispatch(fetchQuizzes({id:query.lessonId , token:query.token}));
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the quiz'));
    }
})

export const fetchQuizAttempts = createAsyncThunk<{items:QuizAttempt[]; total:number} , ListQuery , {rejectValue:string}>('quiz/fetchQuizAttempts' , async (query , {rejectWithValue})=>{
    try{
        const data = await getQuizAttempts(query.id , query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the attempts'));
    }
})

// the teacher gets the questions with the right answers , a student gets only the summary
export const fetchQuiz = createAsyncThunk<Quiz , IdQuery , {rejectValue:string}>('quiz/fetchQuiz' , async (query , {rejectWithValue})=>{
    try{
        const data = await getQuiz(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the quiz'));
    }
})

export const fetchQuizAttempt = createAsyncThunk<QuizAttempt , IdQuery , {rejectValue:string}>('quiz/fetchQuizAttempt' , async (query , {rejectWithValue})=>{
    try{
        const data = await getQuizAttempt(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the attempt'));
    }
})
