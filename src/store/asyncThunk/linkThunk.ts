import {createAsyncThunk} from '@reduxjs/toolkit'
import {getExamAttempt , getLesson , getQuizAttempt , getRevision , getSubmission} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {LinkQuery} from '../../interfaces/types.ts'

// the page of the admin site for one linked item
export const findLink = createAsyncThunk<string , LinkQuery , {rejectValue:string}>('link/findLink' , async (query , {rejectWithValue})=>{
    try{
        const {kind , id , token} = query;
        if(kind==='lesson'){
            const {data} = await getLesson(id , token);
            return `/courses/${data.courseId}/lessons/${id}?tab=questions`;
        }
        if(kind==='submission'){
            const {data} = await getSubmission(id , token);
            return `/assignments/${data.assignmentId}/submissions?open=${id}`;
        }
        if(kind==='revision'){
            const {data} = await getRevision(id , token);
            return `/courses/${data.courseId}?tab=changes`;
        }
        if(kind==='examAttempt'){
            const {data} = await getExamAttempt(id , token);
            return `/exams/${data.examId}/manage?attempt=${id}`;
        }
        const {data} = await getQuizAttempt(id , token);
        return `/quizzes/${data.quizId}/review?attempt=${id}`;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not open this link'));
    }
})
