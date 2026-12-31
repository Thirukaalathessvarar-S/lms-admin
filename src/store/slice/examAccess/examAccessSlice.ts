import {createSlice} from '@reduxjs/toolkit'
import {fetchExamBatches , saveExamBatch , removeExamBatch , fetchOverrides , saveOverride , removeOverride} from '../../asyncThunk/examAccessThunk.ts'
import type {ExamAccessState} from '../../../interfaces/types.ts'

const initialState: ExamAccessState = {
    batches:[],
    overrides:[],
    overrideTotal:0,
    loading:true,
    error:'',
    saving:false,
    savingId:null
}

const examAccessSlice = createSlice({
    name:'examAccess',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchExamBatches.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchExamBatches.fulfilled , (state , action)=>{
                state.loading = false;
                state.batches = action.payload;
            })
            .addCase(fetchExamBatches.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveExamBatch.pending , (state)=>{
                state.saving = true;
            })
            .addCase(saveExamBatch.fulfilled , (state , action)=>{
                state.saving = false;
                state.batches = [...state.batches.filter((item)=>item.batchId!==action.payload.batchId) , action.payload];
            })
            .addCase(saveExamBatch.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(removeExamBatch.pending , (state , action)=>{
                state.savingId = action.meta.arg.batchId;
            })
            .addCase(removeExamBatch.fulfilled , (state , action)=>{
                state.savingId = null;
                state.batches = state.batches.filter((item)=>item.batchId!==action.payload);
            })
            .addCase(removeExamBatch.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(fetchOverrides.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchOverrides.fulfilled , (state , action)=>{
                state.loading = false;
                state.overrides = action.payload.items;
                state.overrideTotal = action.payload.total;
            })
            .addCase(fetchOverrides.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveOverride.pending , (state)=>{
                state.saving = true;
            })
            .addCase(saveOverride.fulfilled , (state , action)=>{
                state.saving = false;
                const isNew = !state.overrides.some((item)=>item.id===action.payload.id);
                state.overrideTotal += isNew ? 1 : 0;
                state.overrides = isNew ? [...state.overrides , action.payload] : state.overrides.map((item)=>item.id===action.payload.id ? action.payload : item);
            })
            .addCase(saveOverride.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(removeOverride.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(removeOverride.fulfilled , (state , action)=>{
                state.savingId = null;
                state.overrideTotal -= 1;
                state.overrides = state.overrides.filter((item)=>item.id!==action.payload);
            })
            .addCase(removeOverride.rejected , (state)=>{
                state.savingId = null;
            })
    },
})

export default examAccessSlice.reducer
