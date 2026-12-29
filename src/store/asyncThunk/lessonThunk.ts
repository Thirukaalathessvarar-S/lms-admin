import {createAsyncThunk} from '@reduxjs/toolkit'
import {getLessons , getLesson , postLesson , updateLesson , updateLessonOrder , deleteLesson as deleteLessonRequest , postLiveClass , updateLiveClass , updateLiveClassStatus , deleteLiveClass as deleteLiveClassRequest , getDeletedLiveClasses , getMyCourses} from '../../helpers/backend_helper.ts'
import {changedFields} from '../../utils/changedFields.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {Lesson , SaveLessonQuery , SaveLiveClassQuery , IdQuery , Course , UpcomingClass , ReorderQuery} from '../../interfaces/types.ts'
import {updateProgress} from '../../helpers/backend_helper.ts'
import {fetchMyEnrollments} from './enrollmentThunk.ts'
import {fetchMyCertificates} from './certificateThunk.ts'
import type {StudentLesson , ProgressQuery , ProgressResult} from '../../interfaces/types.ts'

export const fetchLessons = createAsyncThunk<Lesson[] , IdQuery , {rejectValue:string}>('lesson/fetchLessons' , async (query , {rejectWithValue})=>{
    try{
        const data = await getLessons(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the lessons'));
    }
})

// opening a lesson also starts its progress on the server
export const fetchLesson = createAsyncThunk<Lesson , IdQuery , {rejectValue:string}>('lesson/fetchLesson' , async (query , {rejectWithValue})=>{
    try{
        const data = await getLesson(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not open the lesson'));
    }
})

export const saveLesson = createAsyncThunk<Lesson , SaveLessonQuery , {rejectValue:string}>('lesson/saveLesson' , async (query , {rejectWithValue , dispatch})=>{
    const body = changedFields(query.body , query.saved);
    if(Object.keys(body).length===0){
        return rejectWithValue('nothing was changed yet');
    }
    try{
        const data = query.id ? await updateLesson(query.id , body , query.token) : await postLesson(query.courseId , query.body , query.token);
        dispatch(fetchLessons({id:query.courseId , token:query.token}));
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the lesson'));
    }
})

export const reorderLessons = createAsyncThunk<void , ReorderQuery , {rejectValue:string}>('lesson/reorderLessons' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await updateLessonOrder(query.courseId , query.lessonIds , query.token);
        await dispatch(fetchLessons({id:query.courseId , token:query.token}));
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the order'));
    }
})

export const saveLiveClass = createAsyncThunk<Lesson , SaveLiveClassQuery , {rejectValue:string}>('lesson/saveLiveClass' , async (query , {rejectWithValue , dispatch})=>{
    try{
        const data = query.id ? await updateLiveClass(query.id , query.body , query.token) : await postLiveClass(query.courseId , query.body , query.token);
        dispatch(fetchLessons({id:query.courseId , token:query.token}));
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the live class'));
    }
})

export const cancelLiveClass = createAsyncThunk<Lesson , IdQuery & {courseId:string} , {rejectValue:string}>('lesson/cancelLiveClass' , async (query , {rejectWithValue , dispatch})=>{
    try{
        const data = await updateLiveClassStatus(query.id , 'cancel' , query.token);
        dispatch(fetchLessons({id:query.courseId , token:query.token}));
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not cancel the live class'));
    }
})

export const deleteLesson = createAsyncThunk<string , IdQuery & {courseId:string} , {rejectValue:string}>('lesson/deleteLesson' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await deleteLessonRequest(query.id , query.token);
        dispatch(fetchLessons({id:query.courseId , token:query.token}));
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the lesson'));
    }
})

export const deleteLiveClass = createAsyncThunk<string , IdQuery & {courseId:string} , {rejectValue:string}>('lesson/deleteLiveClass' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await deleteLiveClassRequest(query.id , query.token);
        dispatch(fetchLessons({id:query.courseId , token:query.token}));
        dispatch(fetchDeletedLiveClasses({id:query.courseId , token:query.token}));
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the live class'));
    }
})

export const fetchDeletedLiveClasses = createAsyncThunk<Lesson[] , IdQuery , {rejectValue:string}>('lesson/fetchDeletedLiveClasses' , async (query , {rejectWithValue})=>{
    try{
        const data = await getDeletedLiveClasses(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the deleted live classes'));
    }
})

// a restored class goes back in its place , so the lesson list loads again
export const restoreLiveClass = createAsyncThunk<string , IdQuery & {courseId:string} , {rejectValue:string}>('lesson/restoreLiveClass' , async (query , {rejectWithValue , dispatch})=>{
    try{
        await updateLiveClassStatus(query.id , 'restore' , query.token);
        dispatch(fetchLessons({id:query.courseId , token:query.token}));
        dispatch(fetchDeletedLiveClasses({id:query.courseId , token:query.token}));
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not restore the live class'));
    }
})

// the next live classes of the newest live courses , five courses keep it quick
export const fetchUpcomingClasses = createAsyncThunk<UpcomingClass[] , string , {rejectValue:string}>('lesson/fetchUpcomingClasses' , async (token , {rejectWithValue})=>{
    try{
        const mine = await getMyCourses(0 , 50 , token);
        const liveCourses: Course[] = mine.data.filter((course:Course)=>course.status==='approved').slice(0 , 5);
        const lists = await Promise.all(liveCourses.map((course)=>getLessons(course.id , token)));
        const upcoming: UpcomingClass[] = [];
        lists.forEach((list , index)=>{
            list.data.forEach((lesson:Lesson)=>{
                const end = new Date(lesson.startsAt ?? 0).getTime() + (lesson.durationMinutes ?? 0) * 60 * 1000;
                if(lesson.type==='live' && !lesson.cancelledAt && end > Date.now()){
                    upcoming.push({lesson , courseTitle:liveCourses[index].title});
                }
            });
        });
        return upcoming.sort((a , b)=>String(a.lesson.startsAt).localeCompare(String(b.lesson.startsAt)));
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the live classes'));
    }
})

// student side
export const studentFetchLessons = createAsyncThunk<StudentLesson[] , IdQuery , {rejectValue:string}>('student/lesson/fetchLessons' , async (query , {rejectWithValue})=>{
    try{
        const data = await getLessons(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the lessons'));
    }
})

// opening a lesson also starts its progress on the server
export const studentFetchLesson = createAsyncThunk<StudentLesson , IdQuery , {rejectValue:string}>('student/lesson/fetchLesson' , async (query , {rejectWithValue})=>{
    try{
        const data = await getLesson(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not open the lesson'));
    }
})

// a finished video unlocks the next lesson and can finish the course , so those load again
export const saveProgress = createAsyncThunk<ProgressResult , ProgressQuery , {rejectValue:string}>('lesson/saveProgress' , async (query , {rejectWithValue , dispatch})=>{
    try{
        const data = await updateProgress(query.lessonId , query.fromSeconds , query.toSeconds , query.token);
        if(data.data.completedAt){
            dispatch(studentFetchLessons({id:query.courseId , token:query.token}));
            dispatch(fetchMyEnrollments({skip:0 , limit:50 , token:query.token}));
            dispatch(fetchMyCertificates({skip:0 , limit:50 , token:query.token}));
        }
        return {lessonId:query.lessonId , progress:data.data};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the progress'));
    }
})
