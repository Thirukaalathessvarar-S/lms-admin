import {createSlice} from '@reduxjs/toolkit'
import {fetchCodeAnswers , flagAnswer , fetchPenaltyLogs , savePenalty , removePenalty , markAnswer , fetchRerunList , rerunAnswers} from '../../asyncThunk/markingThunk.ts'
import type {MarkingState , ReviewAnswer} from '../../../interfaces/types.ts'

const initialState: MarkingState = {
    answers:[],
    toRerun:[],
    rerunLoading:true,
    rerunError:'',
    logs:[],
    logsId:'',
    loading:true,
    error:'',
    savingId:null,
    isRerunning:false
}

// a changed answer replaces its old copy in the code list
function replaceAnswer(state:MarkingState , answer:ReviewAnswer){
    state.answers = state.answers.map((item)=>item.id===answer.id ? answer : item);
}

const markingSlice = createSlice({
    name:'marking',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchCodeAnswers.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchCodeAnswers.fulfilled , (state , action)=>{
                state.loading = false;
                state.answers = action.payload;
            })
            .addCase(fetchCodeAnswers.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(flagAnswer.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(flagAnswer.fulfilled , (state , action)=>{
                state.savingId = null;
                replaceAnswer(state , action.payload);
            })
            .addCase(flagAnswer.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(fetchPenaltyLogs.pending , (state , action)=>{
                if(state.logsId!==action.meta.arg.id){
                    state.logs = [];
                }
                state.logsId = action.meta.arg.id;
            })
            .addCase(fetchPenaltyLogs.fulfilled , (state , action)=>{
                state.logs = action.payload;
            })
            .addCase(savePenalty.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(savePenalty.fulfilled , (state , action)=>{
                state.savingId = null;
                replaceAnswer(state , action.payload);
            })
            .addCase(savePenalty.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(removePenalty.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(removePenalty.fulfilled , (state , action)=>{
                state.savingId = null;
                replaceAnswer(state , action.payload);
            })
            .addCase(removePenalty.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(markAnswer.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(markAnswer.fulfilled , (state , action)=>{
                state.savingId = null;
                replaceAnswer(state , action.payload);
            })
            .addCase(markAnswer.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(fetchRerunList.pending , (state)=>{
                state.rerunLoading = true;
                state.rerunError = '';
            })
            .addCase(fetchRerunList.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.rerunLoading = false;
                state.rerunError = action.payload ?? 'something went wrong';
            })
            .addCase(fetchRerunList.fulfilled , (state , action)=>{
                state.rerunLoading = false;
                state.toRerun = action.payload;
            })
            .addCase(rerunAnswers.pending , (state)=>{
                state.isRerunning = true;
            })
            .addCase(rerunAnswers.fulfilled , (state)=>{
                state.isRerunning = false;
            })
            .addCase(rerunAnswers.rejected , (state)=>{
                state.isRerunning = false;
            })
    },
})

export default markingSlice.reducer
