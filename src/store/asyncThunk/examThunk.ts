import {createAsyncThunk} from '@reduxjs/toolkit'
import {getExams , getExam , postExam , updateExam , deleteExam as deleteExamRequest , getDeletedExams , updateRestoreExam , getExamAttempts , getExamAttempt , postExamAttemptPublish , postExamResults , getCourses , getMyCourses} from '../../helpers/backend_helper.ts'
import {changedFields} from '../../utils/changedFields.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {CountedPage , ListQuery , Exam , ExamAttempt , SaveExamQuery , IdQuery , ApiError , Course} from '../../interfaces/types.ts'
import {getMyEnrollments , postExamAttempt , getMyExamAttempts , putExamAnswer , studentGetExamAnswerFile , postExamAnswerUpload , postExamSubmit , getLessons , getAssignments , getMySubmission} from '../../helpers/backend_helper.ts'
import {uploadFile} from './uploadFile.ts'
import type {StudentExam , ExamAnswerQuery , ExamFileQuery , FileLinkQuery , ExamChecklist , ChecklistItem , StudentLesson , StudentAssignment , Submission} from '../../interfaces/types.ts'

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

export const fetchExamAttempts = createAsyncThunk<CountedPage<ExamAttempt> , ListQuery , {rejectValue:string}>('exam/fetchExamAttempts' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExamAttempts(query);
        return {items:data.data , total:data.total ?? 0 , counts:data.counts ?? {}};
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
        const mine = await getMyCourses({skip:0 , limit:50 , token:query.token});
        const live = await getCourses({skip:0 , limit:50 , token:query.token});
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

// student side
export const studentFetchExams = createAsyncThunk<StudentExam[] , IdQuery , {rejectValue:string}>('student/exam/fetchExams' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExams(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the exams'));
    }
})

// the start gives only the summary , the questions come with the attempt itself
export const startExam = createAsyncThunk<ExamAttempt , IdQuery , {rejectValue:string}>('exam/startExam' , async (query , {rejectWithValue})=>{
    try{
        const started = await postExamAttempt(query.id , query.token);
        const data = await getExamAttempt(started.data.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not start the exam'));
    }
})

export const fetchMyExamAttempts = createAsyncThunk<ExamAttempt[] , IdQuery , {rejectValue:string}>('exam/fetchMyExamAttempts' , async (query , {rejectWithValue})=>{
    try{
        const data = await getMyExamAttempts(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load your attempts'));
    }
})

// each answer is saved on the server as soon as it is picked
export const saveExamAnswer = createAsyncThunk<ExamAnswerQuery , ExamAnswerQuery , {rejectValue:string}>('exam/saveExamAnswer' , async (query , {rejectWithValue})=>{
    try{
        await putExamAnswer(query.attemptId , query.questionId , query.answer , query.token);
        return query;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the answer'));
    }
})

export const submitExam = createAsyncThunk<ExamAttempt , IdQuery , {rejectValue:string}>('exam/submitExam' , async (query , {rejectWithValue})=>{
    try{
        const data = await postExamSubmit(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not submit the exam'));
    }
})

// the staff get the pool with the right answers , a student gets when it opens for them
export const studentFetchExam = createAsyncThunk<StudentExam , IdQuery , {rejectValue:string}>('student/exam/fetchExam' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExam(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the exam'));
    }
})

// new files go to the bucket first , then the answer holds the kept and the new ones
export const saveExamFiles = createAsyncThunk<ExamAnswerQuery , ExamFileQuery , {rejectValue:string}>('exam/saveExamFiles' , async (query , {rejectWithValue})=>{
    try{
        const uploaded = [];
        for(const file of query.newFiles){
            uploaded.push(await uploadFile(file , (announced)=>postExamAnswerUpload(query.attemptId , query.questionId , announced , query.token)));
        }
        const answer = {files:[...query.files , ...uploaded]};
        await putExamAnswer(query.attemptId , query.questionId , answer , query.token);
        return {attemptId:query.attemptId , questionId:query.questionId , answer , token:query.token};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not upload the file'));
    }
})

export const openExamFile = createAsyncThunk<string , FileLinkQuery , {rejectValue:string}>('exam/openExamFile' , async (query , {rejectWithValue})=>{
    try{
        const data = await studentGetExamAnswerFile(query.id , query.file.key , query.token);
        window.open(data.data.downloadUrl , '_blank');
        return data.data.downloadUrl;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not open the file'));
    }
})

// an exam opened from a notification does not say its course , the joined courses are searched one by one
// what still stands between the student and a locked exam : lessons not done and required work not passed
export const fetchExamChecklist = createAsyncThunk<ExamChecklist , IdQuery , {rejectValue:string}>('exam/fetchExamChecklist' , async (query , {rejectWithValue})=>{
    try{
        const [lessons , assignments] = await Promise.all([getLessons(query.id , query.token) , getAssignments(query.id , query.token)]);
        const items: ChecklistItem[] = lessons.data
            .filter((lesson:StudentLesson)=>!lesson.isCompleted && !lesson.cancelledAt)
            .map((lesson:StudentLesson)=>({id:lesson.id , title:lesson.title , note:lesson.type==='live' ? 'Join the live class' : 'Finish the video and any required quiz' , to:`/learn/${query.id}?lesson=${lesson.id}`}));
        for(const assignment of assignments.data.filter((item:StudentAssignment)=>item.isRequired)){
            let submission: Submission | null = null;
            try{
                const saved = await getMySubmission(assignment.id , query.token);
                submission = saved.data ?? null;
            }
            catch(err){
                if((err as ApiError).response?.status!==404){
                    throw err;
                }
            }
            const isPassed = submission?.status==='returned' && (submission.marks ?? 0) >= assignment.passMarks;
            if(!isPassed){
                const note = !submission || submission.status==='draft' ? 'Hand it in' : submission.status==='returned' ? 'Not passed yet' : 'Waiting for your teacher to mark it';
                items.push({id:assignment.id , title:assignment.title , note , to:`/assignments/${assignment.id}`});
            }
        }
        return {courseId:query.id , items};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load what is still open'));
    }
})

export const studentFindExamCourse = createAsyncThunk<string , IdQuery , {rejectValue:string}>('student/exam/findExamCourse' , async (query , {rejectWithValue})=>{
    try{
        const enrollments = await getMyEnrollments(0 , 50 , query.token);
        for(const enrollment of enrollments.data){
            const exams = await getExams(enrollment.courseId , query.token);
            if(exams.data.some((exam:StudentExam)=>exam.id===query.id)){
                return enrollment.courseId;
            }
        }
        return '';
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not find the course of this exam'));
    }
})
