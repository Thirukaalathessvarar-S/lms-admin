import {createAsyncThunk} from '@reduxjs/toolkit'
import {getCodeAnswers , updateAnswerFlag , getPenaltyLogs , putPenalty , deletePenalty , getExamRerunList , putExamRerun , updateExamMarks , getExamAnswerFile} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {csvToTable , runProgram , runSql} from '../../utils/codeRunner.ts'
import {fetchExamAttempt} from './examThunk.ts'
import {fetchQuizAttempt} from './quizThunk.ts'
import type {RootState} from '../store.ts'
import type {ReviewAnswer , PenaltyLog , CodeAnswerQuery , AnswerActionQuery , FlagQuery , PenaltyQuery , MarkQuery , RerunQuery , FileLinkQuery} from '../../interfaces/types.ts'

export const fetchCodeAnswers = createAsyncThunk<ReviewAnswer[] , CodeAnswerQuery , {rejectValue:string}>('marking/fetchCodeAnswers' , async (query , {rejectWithValue})=>{
    try{
        const data = await getCodeAnswers(query.kind , query.id , query.selection , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the code answers'));
    }
})

// an attempt open on the page shows the flag too , so it loads again
export const flagAnswer = createAsyncThunk<ReviewAnswer , FlagQuery , {rejectValue:string; state:RootState}>('marking/flagAnswer' , async (query , {rejectWithValue , dispatch , getState})=>{
    try{
        const data = await updateAnswerFlag(query.kind , query.id , query.isFlagged , query.token);
        const {exam , quiz} = getState();
        if(query.kind==='exam' && exam.attempt){
            dispatch(fetchExamAttempt({id:exam.attempt.id , token:query.token}));
        }
        if(query.kind==='quiz' && quiz.attempt){
            dispatch(fetchQuizAttempt({id:quiz.attempt.id , token:query.token}));
        }
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the flag'));
    }
})

export const fetchPenaltyLogs = createAsyncThunk<PenaltyLog[] , AnswerActionQuery , {rejectValue:string}>('marking/fetchPenaltyLogs' , async (query , {rejectWithValue})=>{
    try{
        const data = await getPenaltyLogs(query.kind , query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the penalty history'));
    }
})

// a penalty changes the score of the attempt , so the open attempt and its history load again
export const savePenalty = createAsyncThunk<ReviewAnswer , PenaltyQuery , {rejectValue:string; state:RootState}>('marking/savePenalty' , async (query , {rejectWithValue , dispatch , getState})=>{
    try{
        const data = await putPenalty(query.kind , query.id , query.isSuggestion , {penaltyPoints:query.penaltyPoints , reason:query.reason} , query.token);
        dispatch(fetchPenaltyLogs({kind:query.kind , id:query.id , token:query.token}));
        const {exam , quiz} = getState();
        if(query.kind==='exam' && exam.attempt){
            dispatch(fetchExamAttempt({id:exam.attempt.id , token:query.token}));
        }
        if(query.kind==='quiz' && quiz.attempt){
            dispatch(fetchQuizAttempt({id:quiz.attempt.id , token:query.token}));
        }
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , query.isSuggestion ? 'could not suggest the penalty' : 'could not apply the penalty'));
    }
})

export const removePenalty = createAsyncThunk<ReviewAnswer , AnswerActionQuery & {isSuggestion:boolean} , {rejectValue:string; state:RootState}>('marking/removePenalty' , async (query , {rejectWithValue , dispatch , getState})=>{
    try{
        const data = await deletePenalty(query.kind , query.id , query.isSuggestion , query.token);
        dispatch(fetchPenaltyLogs({kind:query.kind , id:query.id , token:query.token}));
        const {exam , quiz} = getState();
        if(query.kind==='exam' && exam.attempt){
            dispatch(fetchExamAttempt({id:exam.attempt.id , token:query.token}));
        }
        if(query.kind==='quiz' && quiz.attempt){
            dispatch(fetchQuizAttempt({id:quiz.attempt.id , token:query.token}));
        }
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , query.isSuggestion ? 'could not reject the suggestion' : 'could not remove the penalty'));
    }
})

// essay and file answers get their marks by hand , the attempt's score changes with them
export const markAnswer = createAsyncThunk<ReviewAnswer , MarkQuery , {rejectValue:string; state:RootState}>('marking/markAnswer' , async (query , {rejectWithValue , dispatch , getState})=>{
    try{
        const data = await updateExamMarks(query.id , {points:query.points , feedback:query.feedback} , query.token);
        const attempt = getState().exam.attempt;
        if(attempt){
            dispatch(fetchExamAttempt({id:attempt.id , token:query.token}));
        }
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the marks'));
    }
})

export const fetchRerunList = createAsyncThunk<ReviewAnswer[] , {examId:string; token:string} , {rejectValue:string}>('marking/fetchRerunList' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExamRerunList(query.examId , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the answers to run again'));
    }
})

// the staff's browser runs every listed code answer again with all tests , hidden ones too , and sends what passed
// the api gives no link to the csv of a question , so its answers wait until the same file is picked here
export const rerunAnswers = createAsyncThunk<{count:number; waiting:number} , RerunQuery , {rejectValue:string; state:RootState}>('marking/rerunAnswers' , async (query , {rejectWithValue , dispatch , getState})=>{
    try{
        let count = 0;
        let list: ReviewAnswer[] = (await getExamRerunList(query.examId , query.token)).data;
        let ready = list.filter((answer)=>!answer.questionSettings.csvFile || query.csvFiles[answer.questionId]);
        while(ready.length > 0){
            for(const answer of ready){
                const settings = answer.questionSettings;
                const code = answer.answer?.code ?? '';
                let passedTests: boolean[] = [];
                if(settings.language==='sql'){
                    const csvFile = query.csvFiles[answer.questionId];
                    const table = csvFile ? csvToTable(await csvFile.text()) : getState().code.samples.find((sample)=>sample.name===settings.sampleDatabase);
                    if(!table){
                        return rejectWithValue('the sample databases are not loaded yet');
                    }
                    const result = await runSql(code , table , settings.expectedRows ?? [] , settings.isOrderImportant ?? false);
                    passedTests = [result.isPassed];
                }
                else{
                    const tests = await runProgram(settings.language ?? 'javascript' , code , settings.testCases ?? []);
                    passedTests = tests.map((test)=>test.isPassed);
                }
                await putExamRerun(answer.id , passedTests , query.token);
                count += 1;
            }
            list = (await getExamRerunList(query.examId , query.token)).data;
            ready = list.filter((answer)=>!answer.questionSettings.csvFile || query.csvFiles[answer.questionId]);
        }
        const attempt = getState().exam.attempt;
        if(attempt){
            dispatch(fetchExamAttempt({id:attempt.id , token:query.token}));
        }
        dispatch(fetchRerunList({examId:query.examId , token:query.token}));
        return {count , waiting:list.length};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not run the answers again'));
    }
})

// a handed in file opens through a short-lived signed link
export const openExamAnswerFile = createAsyncThunk<string , FileLinkQuery , {rejectValue:string}>('marking/openExamAnswerFile' , async (query , {rejectWithValue})=>{
    try{
        const data = await getExamAnswerFile(query.id , query.file.key , query.token);
        window.open(data.data.downloadUrl , '_blank');
        return data.data.downloadUrl;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not open the file'));
    }
})
