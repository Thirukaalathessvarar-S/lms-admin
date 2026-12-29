import {createAsyncThunk} from '@reduxjs/toolkit'
import {getCourseStudents , deleteCourseStudent} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {ListQuery , CourseStudent , IdQuery , RemoveStudentQuery} from '../../interfaces/types.ts'
import {cancelEnrollment as cancelEnrollmentRequest} from '../../helpers/backend_helper.ts'
import {getCourse , getLessons , getAssignments , getExams , postEnrollment , getMyEnrollments} from '../../helpers/backend_helper.ts'
import type {StudentEnrollment , EnrollmentQuery , Course , CourseOutlook , IdListQuery} from '../../interfaces/types.ts'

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

// student side
export const fetchMyEnrollments = createAsyncThunk<{items:StudentEnrollment[]; total:number} , EnrollmentQuery , {rejectValue:string}>('enrollment/fetchMyEnrollments' , async (query , {rejectWithValue})=>{
    try{
        const data = await getMyEnrollments(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load your courses'));
    }
})

// the enrollments carry only course ids , so each course is read for its title and picture
export const fetchEnrolledCourses = createAsyncThunk<{[courseId:string]:Course | null} , IdListQuery , {rejectValue:string}>('enrollment/fetchEnrolledCourses' , async (query , {rejectWithValue})=>{
    try{
        const results = await Promise.allSettled(query.ids.map((id)=>getCourse(id , query.token)));
        const courses: {[courseId:string]:Course | null} = {};
        results.forEach((result , index)=>{
            courses[query.ids[index]] = result.status==='fulfilled' ? result.value.data : null;
        });
        return courses;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load your courses'));
    }
})

// lessons , assignments and exams of a few courses , a course that fails is left out
export const fetchCourseOutlook = createAsyncThunk<CourseOutlook[] , IdListQuery , {rejectValue:string}>('enrollment/fetchCourseOutlook' , async (query , {rejectWithValue})=>{
    try{
        const results = await Promise.allSettled(query.ids.map((id)=>Promise.all([getLessons(id , query.token) , getAssignments(id , query.token) , getExams(id , query.token)])));
        const outlooks: CourseOutlook[] = [];
        results.forEach((result , index)=>{
            if(result.status==='fulfilled'){
                const [lessons , assignments , exams] = result.value;
                outlooks.push({courseId:query.ids[index] , lessons:lessons.data , assignments:assignments.data , exams:exams.data});
            }
        });
        if(outlooks.length===0 && query.ids.length > 0){
            return rejectWithValue('could not load what comes next');
        }
        return outlooks;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load what comes next'));
    }
})

export const enrollCourse = createAsyncThunk<StudentEnrollment , IdQuery , {rejectValue:string}>('enrollment/enrollCourse' , async (query , {rejectWithValue})=>{
    try{
        const data = await postEnrollment(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not enroll'));
    }
})

export const cancelEnrollment = createAsyncThunk<void , IdQuery , {rejectValue:string}>('enrollment/cancelEnrollment' , async (query , {rejectWithValue})=>{
    try{
        await cancelEnrollmentRequest(query.id , query.token);
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not cancel the enrollment'));
    }
})

// the row stays with its new status , so the list is read again
export const removeCourseStudent = createAsyncThunk<void , RemoveStudentQuery , {rejectValue:string}>('enrollment/removeCourseStudent' , async (query , {dispatch , rejectWithValue})=>{
    try{
        await deleteCourseStudent(query.id , query.studentId , query.token);
        dispatch(fetchCourseStudents(query));
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not remove the student'));
    }
})
