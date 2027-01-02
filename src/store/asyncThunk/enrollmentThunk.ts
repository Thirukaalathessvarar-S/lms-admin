import {createAsyncThunk} from '@reduxjs/toolkit'
import {getCourseStudents , deleteCourseStudent} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {CountedPage , ListQuery , CourseStudent , IdQuery , RemoveStudentQuery} from '../../interfaces/types.ts'
import {cancelEnrollment as cancelEnrollmentRequest} from '../../helpers/backend_helper.ts'
import {getCourse , getLessons , getAssignments , getExams , postEnrollment , getMyEnrollments , getMyExamAttempts , getMySubmission , getQuizzes , getMyQuizAttempts} from '../../helpers/backend_helper.ts'
import {assignmentWork , examWork , lessonQuiz} from '../../utils/workState.ts'
import type {StudentEnrollment , EnrollmentQuery , Course , CourseOutlook , IdListQuery , ApiError , StudentAssignment , StudentExam , StudentQuiz , WorkState , LessonQuiz , LessonQuizQuery} from '../../interfaces/types.ts'

const MAX_NAMES = 1000;

export const fetchCourseStudents = createAsyncThunk<CountedPage<CourseStudent> , ListQuery , {rejectValue:string}>('enrollment/fetchCourseStudents' , async (query , {rejectWithValue})=>{
    try{
        const data = await getCourseStudents(query);
        return {items:data.data , total:data.total ?? 0 , counts:data.counts ?? {}};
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
            const data = await getCourseStudents({id:query.id , skip , limit:50 , token:query.token});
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

// an assignment without a submission answers with 404
async function readSubmission(assignment:StudentAssignment , token:string){
    try{
        const saved = await getMySubmission(assignment.id , token);
        return assignmentWork(assignment , saved.data ?? null);
    }
    catch(err){
        if((err as ApiError).response?.status===404){
            return assignmentWork(assignment , null);
        }
        throw err;
    }
}

async function readTries(exam:StudentExam , token:string){
    const tries = await getMyExamAttempts(exam.id , token);
    return examWork(exam , tries.data);
}

// lessons , work and exams of the courses with the student's own state , a course that fails is left out
export const fetchCourseOutlook = createAsyncThunk<CourseOutlook[] , IdListQuery , {rejectValue:string}>('enrollment/fetchCourseOutlook' , async (query , {rejectWithValue})=>{
    try{
        const results = await Promise.allSettled(query.ids.map(async (id)=>{
            const [lessons , assignments , exams] = await Promise.all([getLessons(id , query.token) , getAssignments(id , query.token) , getExams(id , query.token)]);
            const works: WorkState[] = await Promise.all([
                ...assignments.data.map((assignment:StudentAssignment)=>readSubmission(assignment , query.token)),
                ...exams.data.map((exam:StudentExam)=>readTries(exam , query.token))
            ]);
            return {courseId:id , lessons:lessons.data , assignments:assignments.data , exams:exams.data , works};
        }));
        const outlooks: CourseOutlook[] = [];
        results.forEach((result)=>{
            if(result.status==='fulfilled'){
                outlooks.push(result.value);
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

// the quizzes of the lessons that are open to the student , each with the best try
export const fetchLessonQuizzes = createAsyncThunk<LessonQuiz[] , LessonQuizQuery , {rejectValue:string}>('enrollment/fetchLessonQuizzes' , async (query , {rejectWithValue})=>{
    try{
        const lists = await Promise.all(query.lessonIds.map((id)=>getQuizzes(id , query.token)));
        const quizzes: StudentQuiz[] = lists.flatMap((list)=>list.data);
        return await Promise.all(quizzes.map(async (quiz)=>{
            const tries = await getMyQuizAttempts(quiz.id , query.token);
            return lessonQuiz(quiz , tries.data);
        }));
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the quizzes'));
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
