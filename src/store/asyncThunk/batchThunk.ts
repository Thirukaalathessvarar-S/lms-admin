import {createAsyncThunk} from '@reduxjs/toolkit'
import {getBatches , postBatch , postBatchSplit , getBatch , updateBatch , deleteBatch as deleteBatchRequest , getBatchStudents , putBatchStudent , deleteBatchStudent} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Batch , BatchStudent , BatchQuery , BatchStudentQuery , IdQuery} from '../../interfaces/types.ts'
import {getMyBatch} from '../../helpers/backend_helper.ts'
import type {ApiError} from '../../interfaces/types.ts'

export const fetchBatches = createAsyncThunk<Batch[] , IdQuery , {rejectValue:string}>('batch/fetchBatches' , async (query , {rejectWithValue})=>{
    try{
        const data = await getBatches(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the batches'));
    }
})

export const saveBatch = createAsyncThunk<Batch , BatchQuery , {rejectValue:string}>('batch/saveBatch' , async (query , {rejectWithValue})=>{
    try{
        const data = query.id ? await updateBatch(query.id , query.name , query.token) : await postBatch(query.courseId , query.name , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the batch'));
    }
})

export const deleteBatch = createAsyncThunk<string , IdQuery , {rejectValue:string}>('batch/deleteBatch' , async (query , {rejectWithValue})=>{
    try{
        await deleteBatchRequest(query.id , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the batch'));
    }
})

// the students without a batch are spread over the batches , so the open list loads again
export const splitBatches = createAsyncThunk<string , IdQuery & {openId:string} , {rejectValue:string}>('batch/splitBatches' , async (query , {rejectWithValue , dispatch})=>{
    try{
        const data = await postBatchSplit(query.id , query.token);
        if(query.openId!==''){
            dispatch(fetchBatchStudents({id:query.openId , token:query.token}));
        }
        return data.message ?? 'students divided over the batches';
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not split the students'));
    }
})

// the batch itself is read again with its students , so a renamed batch shows its new name
export const fetchBatchStudents = createAsyncThunk<{batch:Batch; students:BatchStudent[]} , IdQuery , {rejectValue:string}>('batch/fetchBatchStudents' , async (query , {rejectWithValue})=>{
    try{
        const [batch , students] = await Promise.all([getBatch(query.id , query.token) , getBatchStudents(query.id , query.token)]);
        return {batch:batch.data , students:students.data};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the students of the batch'));
    }
})

// a student is in one batch only , adding moves them , so the open list loads again
export const addBatchStudent = createAsyncThunk<string , BatchStudentQuery , {rejectValue:string}>('batch/addBatchStudent' , async (query , {rejectWithValue , dispatch})=>{
    try{
        const data = await putBatchStudent(query.batchId , query.studentId , query.token);
        dispatch(fetchBatchStudents({id:query.batchId , token:query.token}));
        return data.message ?? 'student added to batch';
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not add the student'));
    }
})

export const removeBatchStudent = createAsyncThunk<string , BatchStudentQuery , {rejectValue:string}>('batch/removeBatchStudent' , async (query , {rejectWithValue})=>{
    try{
        await deleteBatchStudent(query.batchId , query.studentId , query.token);
        return query.studentId;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not remove the student'));
    }
})

// student side
export const fetchMyBatch = createAsyncThunk<Batch | null , IdQuery , {rejectValue:string}>('batch/fetchMyBatch' , async (query , {rejectWithValue})=>{
    try{
        const data = await getMyBatch(query.id , query.token);
        return data.data ?? null;
    }
    catch(err){
        if((err as ApiError).response?.status===404){
            return null;      // not in a batch yet , that is not an error
        }
        return rejectWithValue(errorMessage(err , 'could not load your batch'));
    }
})
