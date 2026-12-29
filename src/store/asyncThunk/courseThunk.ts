import {createAsyncThunk} from '@reduxjs/toolkit'
import {getCourses , getMyCourses , getPendingCourses , getCourse , postCourse , updateCourse , deleteCourse as deleteCourseRequest , updateCourseStatus , postCoverUpload , putStorageFile , getUsers ,  getPendingReviews , getPendingRevisions , getPublicCourses} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {fileTypeOf} from '../../utils/fileCheck.ts'
import type {PageQuery , Course , SaveCourseQuery , CourseActionQuery , IdQuery , WaitingCounts , CoverUploadLink , SchoolCounts} from '../../interfaces/types.ts'

export const fetchCourses = createAsyncThunk<{items:Course[]; total:number} , PageQuery , {rejectValue:string}>('course/fetchCourses' , async (query , {rejectWithValue})=>{
    try{
        const data = await getCourses(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the courses'));
    }
})

export const fetchMyCourses = createAsyncThunk<{items:Course[]; total:number} , PageQuery , {rejectValue:string}>('course/fetchMyCourses' , async (query , {rejectWithValue})=>{
    try{
        const data = await getMyCourses(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load your courses'));
    }
})

export const fetchPendingCourses = createAsyncThunk<{items:Course[]; total:number} , PageQuery , {rejectValue:string}>('course/fetchPendingCourses' , async (query , {rejectWithValue})=>{
    try{
        const data = await getPendingCourses(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the waiting courses'));
    }
})

export const fetchCourse = createAsyncThunk<Course , IdQuery , {rejectValue:string}>('course/fetchCourse' , async (query , {rejectWithValue})=>{
    try{
        const data = await getCourse(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the course'));
    }
})

export const saveCourse = createAsyncThunk<Course , SaveCourseQuery , {rejectValue:string}>('course/saveCourse' , async (query , {rejectWithValue})=>{
    let body = query.body;
    if(query.coverFile){
        try{
            const announced = {name:query.coverFile.name , type:fileTypeOf(query.coverFile) ?? '' , sizeBytes:query.coverFile.size};
            const link: CoverUploadLink = (await postCoverUpload(announced , query.token)).data;
            await putStorageFile(link.uploadUrl , query.coverFile , link.contentType);
            body = {...body , thumbnailUrl:link.coverUrl};
        }
        catch(err){
            return rejectWithValue(errorMessage(err , 'could not upload the cover picture'));
        }
    }
    try{
        const data = query.id ? await updateCourse(query.id , body , query.token) : await postCourse(body , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the course'));
    }
})

export const deleteCourse = createAsyncThunk<string , IdQuery , {rejectValue:string}>('course/deleteCourse' , async (query , {rejectWithValue})=>{
    try{
        await deleteCourseRequest(query.id , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the course'));
    }
})

// submit , publish , unpublish , approve , reject , request-changes : the course comes back with its new status
export const setCourseStatus = createAsyncThunk<Course , CourseActionQuery , {rejectValue:string}>('course/setCourseStatus' , async (query , {rejectWithValue})=>{
    try{
        const data = await updateCourseStatus(query.id , query.action , query.reviewNote , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , `could not ${query.action} the course`));
    }
})

// only the totals of the first page are used , the api has no route for counts
export const fetchTotals = createAsyncThunk<SchoolCounts , string , {rejectValue:string}>('course/fetchTotals' , async (token , {rejectWithValue})=>{
    try{
        const [courses , free , paid , users , students , teachers] = await Promise.all([
            getCourses(0 , 1 , token),
            getPublicCourses({isFree:'true' , limit:1}),
            getPublicCourses({isFree:'false' , limit:1}),
            getUsers(0 , 1 , undefined , undefined , token),
            getUsers(0 , 1 , undefined , 'student' , token),
            getUsers(0 , 1 , undefined , 'teacher' , token)
        ]);
        return {courses:courses.total ?? 0 , free:free.total ?? 0 , paid:paid.total ?? 0 , users:users.total ?? 0 , students:students.total ?? 0 , teachers:teachers.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the totals'));
    }
})

// what waits for an admin , the number next to Approvals
export const fetchWaiting = createAsyncThunk<WaitingCounts , string , {rejectValue:string}>('course/fetchWaiting' , async (token , {rejectWithValue})=>{
    try{
        const [courses , changes , reviews] = await Promise.all([getPendingCourses(0 , 1 , token) , getPendingRevisions(0 , 1 , token) , getPendingReviews(0 , 1 , token)]);
        return {courses:courses.total ?? 0 , changes:changes.total ?? 0 , reviews:reviews.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load what waits'));
    }
})
