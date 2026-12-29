import {createAsyncThunk} from '@reduxjs/toolkit'
import {getCourseReviews , getPendingReviews , deleteReview as deleteReviewRequest , updateReviewStatus , getPendingRevisions , updateRevisionStatus , getCourseRevision , getRevision , deleteRevision} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {PageQuery , ListQuery , Review , ReviewActionQuery , Revision , RevisionDetail , RevisionActionQuery , CourseRevisionQuery , IdQuery , ApiError} from '../../interfaces/types.ts'
import {getMyReview , postReview , updateReview} from '../../helpers/backend_helper.ts'
import type {StudentReview , ReviewBody} from '../../interfaces/types.ts'

export const fetchCourseReviews = createAsyncThunk<{items:Review[]; total:number} , ListQuery , {rejectValue:string}>('review/fetchCourseReviews' , async (query , {rejectWithValue})=>{
    try{
        const data = await getCourseReviews(query.id , query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the reviews'));
    }
})

export const fetchPendingReviews = createAsyncThunk<{items:Review[]; total:number} , PageQuery , {rejectValue:string}>('review/fetchPendingReviews' , async (query , {rejectWithValue})=>{
    try{
        const data = await getPendingReviews(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the waiting reviews'));
    }
})

export const deleteReview = createAsyncThunk<string , IdQuery , {rejectValue:string}>('review/deleteReview' , async (query , {rejectWithValue})=>{
    try{
        await deleteReviewRequest(query.id , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the review'));
    }
})

export const setReviewStatus = createAsyncThunk<string , ReviewActionQuery , {rejectValue:string}>('review/setReviewStatus' , async (query , {rejectWithValue})=>{
    try{
        await updateReviewStatus(query.id , query.action , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , `could not ${query.action} the review`));
    }
})

export const fetchPendingRevisions = createAsyncThunk<{items:Revision[]; total:number} , PageQuery , {rejectValue:string}>('revision/fetchPendingRevisions' , async (query , {rejectWithValue})=>{
    try{
        const data = await getPendingRevisions(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the waiting changes'));
    }
})

export const setRevisionStatus = createAsyncThunk<string , RevisionActionQuery , {rejectValue:string}>('revision/setRevisionStatus' , async (query , {rejectWithValue})=>{
    try{
        await updateRevisionStatus(query.id , query.action , query.reviewNote , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , `could not ${query.action} the change`));
    }
})

// the teacher's open changes of a live course , none open is not an error
export const fetchCourseRevision = createAsyncThunk<RevisionDetail | null , CourseRevisionQuery , {rejectValue:string}>('revision/fetchCourseRevision' , async (query , {rejectWithValue})=>{
    try{
        const data = await getCourseRevision(query.id , query.token);
        return data.data;
    }
    catch(err){
        if(query.isMissingFine && (err as ApiError).response?.status===404){
            return null;
        }
        return rejectWithValue(errorMessage(err , 'could not load the open changes'));
    }
})

export const fetchRevision = createAsyncThunk<RevisionDetail , IdQuery , {rejectValue:string}>('revision/fetchRevision' , async (query , {rejectWithValue})=>{
    try{
        const data = await getRevision(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the changes'));
    }
})

// the live course stays as it is , only the waiting changes go
export const discardRevision = createAsyncThunk<string , IdQuery , {rejectValue:string}>('revision/discardRevision' , async (query , {rejectWithValue})=>{
    try{
        await deleteRevision(query.id , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not discard the changes'));
    }
})

// student side
export const fetchMyReview = createAsyncThunk<StudentReview | null , IdQuery , {rejectValue:string}>('review/fetchMyReview' , async (query , {rejectWithValue})=>{
    try{
        const data = await getMyReview(query.id , query.token);
        return data.data ?? null;
    }
    catch(err){
        if((err as ApiError).response?.status===404){
            return null;      // no review yet , that is not an error
        }
        return rejectWithValue(errorMessage(err , 'could not load your review'));
    }
})

export const addReview = createAsyncThunk<StudentReview , {body:ReviewBody; token:string} , {rejectValue:string}>('review/addReview' , async (query , {rejectWithValue})=>{
    try{
        const data = await postReview(query.body , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not send the review'));
    }
})

// a changed review waits for an admin again
export const editReview = createAsyncThunk<StudentReview , IdQuery & {rating:number; body:string} , {rejectValue:string}>('review/editReview' , async (query , {rejectWithValue})=>{
    try{
        const data = await updateReview(query.id , {rating:query.rating , body:query.body} , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not change the review'));
    }
})
