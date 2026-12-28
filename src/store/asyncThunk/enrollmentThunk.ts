import {createAsyncThunk} from '@reduxjs/toolkit'
import {getCourseStudents} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {ListQuery , CourseStudent , IdQuery} from '../../interfaces/types.ts'

const MAX_NAMES = 1000;

export const fetchCourseStudents = createAsyncThunk<{items:CourseStudent[]; total:number} , ListQuery , {rejectValue:string}>('enrollment/fetchCourseStudents' , async (query , {rejectWithValue})=>{
    try{
        const data = await getCourseStudents(query.id , query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the students'));
    }
})

// submissions and attempts carry only a student id , so the names of the course are read once
export const fetchStudentNames = createAsyncThunk<{[studentId:string]:string} , IdQuery , {rejectValue:string}>('enrollment/fetchStudentNames' , async (query , {rejectWithValue})=>{
    try{
        const names: {[studentId:string]:string} = {};
        let skip = 0;
        let hasMore = true;
        while(hasMore && skip < MAX_NAMES){
            const data = await getCourseStudents(query.id , skip , 50 , query.token);
            data.data.forEach((student:CourseStudent)=>{
                names[student.studentId] = student.studentName;
            });
            skip += 50;
            hasMore = data.hasMore ?? false;
        }
        return names;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the student names'));
    }
})
