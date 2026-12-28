import {createAsyncThunk} from '@reduxjs/toolkit'
import {getExams , getExam , postExam , updateExam , deleteExam as deleteExamRequest , getDeletedExams , updateRestoreExam , getExamAttempts , getExamAttempt , postExamAttemptPublish , postExamResults , getCourses , getMyCourses} from '../../helpers/backend_helper.ts'
import {changedFields} from '../../utils/changedFields.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {ListQuery , Exam , ExamAttempt , SaveExamQuery , IdQuery , ApiError , Course} from '../../interfaces/types.ts'

export const fetchExams = createAsyncThunk<Exam[] , IdQuery , {rejectValue:string}>('exam/fetchExams' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExams(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the exams'));
    }
})

export const saveExam = createAsyncThunk<Exam , SaveExamQuery , {rejectValue:string}>('exam/saveExam' , async (query , {rejectWithValue , dispatch})=>{
    const body = changedFields(query.body , query.saved);
    if(Object.keys(body).length===0){
        return rejectWithValue('nothing was changed yet');
    }
    try{
        const data = query.id ? await updateExam(query.id , body , query.token) : await postExam(query.courseId , query.body , query.token);
        dispatch(fetchExams({id:query.courseId , token:query.token}));
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the exam'));
    }
})

export const deleteExam = createAsyncThunk<string , IdQuery & {courseId:string} , {rejectValue:string}>('exam/deleteExam' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await deleteExamRequest(query.id , query.token);
        dispatch(fetchExams({id:query.courseId , token:query.token}));
        dispatch(fetchDeletedExams({id:query.courseId , token:query.token}));
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the exam'));
    }
})

export const fetchExamAttempt = createAsyncThunk<ExamAttempt , IdQuery , {rejectValue:string}>('exam/fetchExamAttempt' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExamAttempt(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the attempt'));
    }
})

export const fetchExamAttempts = createAsyncThunk<{items:ExamAttempt[]; total:number} , ListQuery , {rejectValue:string}>('exam/fetchExamAttempts' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExamAttempts(query.id , query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the attempts'));
    }
})

// the answer has no body , so the attempt is read again with its new status
export const publishAttempt = createAsyncThunk<string , IdQuery , {rejectValue:string}>('exam/publishAttempt' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await postExamAttemptPublish(query.id , query.token);
        await dispatch(fetchExamAttempt(query));
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not publish the result'));
    }
})

export const publishResults = createAsyncThunk<{publishedCount:number; waitingCount:number} , IdQuery , {rejectValue:string}>('exam/publishResults' , async (query , {rejectWithValue})=>{
    try{
        const data = await postExamResults(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not publish the results'));
    }
})

// the staff get the pool with the right answers , a student gets when it opens for them
export const fetchExam = createAsyncThunk<Exam , IdQuery , {rejectValue:string}>('exam/fetchExam' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExam(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the exam'));
    }
})

export const fetchDeletedExams = createAsyncThunk<Exam[] , IdQuery , {rejectValue:string}>('exam/fetchDeletedExams' , async (query , {rejectWithValue})=>{
    try{
        const data = await getDeletedExams(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the deleted exams'));
    }
})

// the restore answers with no body , so the course's list is read again
export const restoreExam = createAsyncThunk<string , IdQuery & {courseId:string} , {rejectValue:string}>('exam/restoreExam' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await updateRestoreExam(query.id , query.token);
        dispatch(fetchExams({id:query.courseId , token:query.token}));
        dispatch(fetchDeletedExams({id:query.courseId , token:query.token}));
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not restore the exam'));
    }
})

// the course id when the exam is in this course
async function hasExam(courseId:string , query:IdQuery){
    try{
        const exams = await getExams(courseId , query.token);
        return exams.data.some((exam:Exam)=>exam.id===query.id) ? courseId : '';
    }
    catch(err){
        // a teacher sees the live courses of others , but not their exams
        if((err as ApiError).response?.status===403 || (err as ApiError).response?.status===404){
            return '';
        }
        throw err;
    }
}

// an exam does not say its course , a link from a mail therefore looks through the user's courses
export const findExamCourse = createAsyncThunk<string , IdQuery , {rejectValue:string}>('exam/findExamCourse' , async (query , {rejectWithValue})=>{
    try{
        const mine = await getMyCourses(0 , 50 , query.token);
        const live = await getCourses(0 , 50 , query.token);
        const courseIds = [...new Set<string>([...mine.data , ...live.data].map((course:Course)=>course.id))];
        // a few courses at a time , one after the other takes too long
        for(let start = 0; start < courseIds.length; start += 6){
            const found = await Promise.all(courseIds.slice(start , start + 6).map((courseId)=>hasExam(courseId , query)));
            const courseId = found.find((id)=>id!=='');
            if(courseId){
                return courseId;
            }
        }
        return '';
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not find the course of this exam'));
    }
})
