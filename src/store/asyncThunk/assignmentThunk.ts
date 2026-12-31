import {createAsyncThunk} from '@reduxjs/toolkit'
import {getAssignments , getAssignment , postAssignment , updateAssignment , deleteAssignment as deleteAssignmentRequest , getDeletedAssignments , updateRestoreAssignment , getSubmissions , getSubmission , getSubmissionFile , updateGrade , updateReturn} from '../../helpers/backend_helper.ts'
import {changedFields} from '../../utils/changedFields.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {ListQuery , Assignment , Submission , SaveAssignmentQuery , GradeQuery , FileLinkQuery , IdQuery} from '../../interfaces/types.ts'
import {getMySubmission , putSubmission , postSubmissionUpload , postSubmissionSubmit} from '../../helpers/backend_helper.ts'
import {uploadFile} from './uploadFile.ts'
import type {StudentAssignment , SaveSubmissionQuery , ApiError} from '../../interfaces/types.ts'

export const fetchAssignments = createAsyncThunk<Assignment[] , IdQuery , {rejectValue:string}>('assignment/fetchAssignments' , async (query , {rejectWithValue})=>{
    try{
        const data = await getAssignments(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the assignments'));
    }
})

export const fetchAssignment = createAsyncThunk<Assignment , IdQuery , {rejectValue:string}>('assignment/fetchAssignment' , async (query , {rejectWithValue})=>{
    try{
        const data = await getAssignment(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the assignment'));
    }
})

export const saveAssignment = createAsyncThunk<Assignment , SaveAssignmentQuery , {rejectValue:string}>('assignment/saveAssignment' , async (query , {rejectWithValue , dispatch})=>{
    const body = changedFields(query.body , query.saved);
    if(Object.keys(body).length===0){
        return rejectWithValue('nothing was changed yet');
    }
    try{
        const data = query.id ? await updateAssignment(query.id , body , query.token) : await postAssignment(query.courseId , query.body , query.token);
        dispatch(fetchAssignments({id:query.courseId , token:query.token}));
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the assignment'));
    }
})

export const deleteAssignment = createAsyncThunk<string , IdQuery & {courseId:string} , {rejectValue:string}>('assignment/deleteAssignment' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await deleteAssignmentRequest(query.id , query.token);
        dispatch(fetchAssignments({id:query.courseId , token:query.token}));
        dispatch(fetchDeletedAssignments({id:query.courseId , token:query.token}));
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the assignment'));
    }
})

export const fetchSubmissions = createAsyncThunk<{items:Submission[]; total:number} , ListQuery , {rejectValue:string}>('assignment/fetchSubmissions' , async (query , {rejectWithValue})=>{
    try{
        const data = await getSubmissions(query.id , query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the submissions'));
    }
})

export const gradeSubmission = createAsyncThunk<Submission , GradeQuery , {rejectValue:string}>('assignment/gradeSubmission' , async (query , {rejectWithValue})=>{
    try{
        const data = await updateGrade(query.submissionId , query.marks , query.feedback , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not grade the submission'));
    }
})

export const returnSubmission = createAsyncThunk<Submission , IdQuery , {rejectValue:string}>('assignment/returnSubmission' , async (query , {rejectWithValue})=>{
    try{
        const data = await updateReturn(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not return the submission'));
    }
})

export const fetchDeletedAssignments = createAsyncThunk<Assignment[] , IdQuery , {rejectValue:string}>('assignment/fetchDeletedAssignments' , async (query , {rejectWithValue})=>{
    try{
        const data = await getDeletedAssignments(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the deleted assignments'));
    }
})

// the restore answers with no body , so the course's list is read again
export const restoreAssignment = createAsyncThunk<string , IdQuery & {courseId:string} , {rejectValue:string}>('assignment/restoreAssignment' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await updateRestoreAssignment(query.id , query.token);
        dispatch(fetchAssignments({id:query.courseId , token:query.token}));
        dispatch(fetchDeletedAssignments({id:query.courseId , token:query.token}));
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not restore the assignment'));
    }
})

// one submission with its files , for the teacher
export const fetchSubmission = createAsyncThunk<Submission , IdQuery , {rejectValue:string}>('assignment/fetchSubmission' , async (query , {rejectWithValue})=>{
    try{
        const data = await getSubmission(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the submission'));
    }
})

// a handed in file opens through a short-lived signed link
export const openSubmissionFile = createAsyncThunk<string , FileLinkQuery , {rejectValue:string}>('assignment/openSubmissionFile' , async (query , {rejectWithValue})=>{
    try{
        const data = await getSubmissionFile(query.id , query.file.key , query.token);
        window.open(data.data.downloadUrl , '_blank');
        return data.data.downloadUrl;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not open the file'));
    }
})

// student side
export const studentFetchAssignments = createAsyncThunk<StudentAssignment[] , IdQuery , {rejectValue:string}>('student/assignment/fetchAssignments' , async (query , {rejectWithValue})=>{
    try{
        const data = await getAssignments(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the assignments'));
    }
})

// the assignment and the student's own work on it
export const studentFetchAssignment = createAsyncThunk<{assignment:StudentAssignment; submission:Submission | null} , IdQuery & {isStudent:boolean} , {rejectValue:string}>('student/assignment/fetchAssignment' , async (query , {rejectWithValue})=>{
    try{
        const data = await getAssignment(query.id , query.token);
        let submission: Submission | null = null;
        if(query.isStudent){
            try{
                const saved = await getMySubmission(query.id , query.token);
                submission = saved.data ?? null;
            }
            catch(err){
                if((err as ApiError).response?.status!==404){
                    throw err;
                }
            }
        }
        return {assignment:data.data , submission};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the assignment'));
    }
})

// new files go to the bucket first , the draft is saved with them , then handed in when asked
export const saveSubmission = createAsyncThunk<Submission , SaveSubmissionQuery , {rejectValue:string}>('assignment/saveSubmission' , async (query , {rejectWithValue})=>{
    try{
        const uploaded = [];
        for(const [index , file] of query.newFiles.entries()){
            uploaded.push(await uploadFile(file , (announced)=>postSubmissionUpload(query.assignmentId , announced , query.token) , (percent)=>query.onProgress((index * 100 + percent) / query.newFiles.length)));
        }
        const data = await putSubmission(query.assignmentId , query.textAnswer , [...query.files , ...uploaded] , query.token);
        if(!query.isSubmit){
            return data.data;
        }
        const submitted = await postSubmissionSubmit(query.assignmentId , query.token);
        return submitted.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save your answer'));
    }
})
