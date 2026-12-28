import {createAsyncThunk} from '@reduxjs/toolkit'
import {getExamBatches , putExamBatch , deleteExamBatch , getExamOverrides , postExamOverride , updateExamOverride , deleteExamOverride} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {ListQuery , ExamBatch , ExamBatchQuery , ExamOverride , OverrideQuery , IdQuery} from '../../interfaces/types.ts'

export const fetchExamBatches = createAsyncThunk<ExamBatch[] , IdQuery , {rejectValue:string}>('examAccess/fetchExamBatches' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExamBatches(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the batch times'));
    }
})

export const saveExamBatch = createAsyncThunk<ExamBatch , ExamBatchQuery , {rejectValue:string}>('examAccess/saveExamBatch' , async (query , {rejectWithValue})=>{
    try{
        const data = await putExamBatch(query.examId , query.batchId , {opensAt:query.opensAt , closesAt:query.closesAt} , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the batch time'));
    }
})

export const removeExamBatch = createAsyncThunk<string , {examId:string; batchId:string; token:string} , {rejectValue:string}>('examAccess/removeExamBatch' , async (query , {rejectWithValue})=>{
    try{
        await deleteExamBatch(query.examId , query.batchId , query.token);
        return query.batchId;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not remove the batch'));
    }
})

export const fetchOverrides = createAsyncThunk<{items:ExamOverride[]; total:number} , ListQuery , {rejectValue:string}>('examAccess/fetchOverrides' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExamOverrides(query.id , query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the overrides'));
    }
})

export const saveOverride = createAsyncThunk<ExamOverride , OverrideQuery , {rejectValue:string}>('examAccess/saveOverride' , async (query , {rejectWithValue})=>{
    try{
        const data = query.id ? await updateExamOverride(query.id , query.body , query.token) : await postExamOverride(query.examId , query.body , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the override'));
    }
})

export const removeOverride = createAsyncThunk<string , IdQuery , {rejectValue:string}>('examAccess/removeOverride' , async (query , {rejectWithValue})=>{
    try{
        await deleteExamOverride(query.id , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not remove the override'));
    }
})
