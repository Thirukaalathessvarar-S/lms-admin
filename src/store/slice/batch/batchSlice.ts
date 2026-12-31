import {createSlice} from '@reduxjs/toolkit'
import {fetchBatches , saveBatch , deleteBatch , splitBatches , fetchBatchStudents , addBatchStudent , removeBatchStudent} from '../../asyncThunk/batchThunk.ts'
import type {BatchState} from '../../../interfaces/types.ts'

const initialState: BatchState = {
    listId:'',
    items:[],
    students:[],
    openId:'',
    studentsLoading:false,
    studentsError:'',
    loading:false,
    error:'',
    saving:false,
    savingId:null
}

const batchSlice = createSlice({
    name:'batch',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchBatches.pending , (state , action)=>{
                // the same list read again keeps its rows on screen
                state.loading = state.listId!==action.meta.arg.id || state.error!=='';
                if(state.listId!==action.meta.arg.id){
                    state.items = [];
                    state.students = [];
                    state.openId = '';
                    state.listId = action.meta.arg.id;
                }
                state.error = '';
            })
            .addCase(fetchBatches.fulfilled , (state , action)=>{
                state.loading = false;
                state.listId = action.meta.arg.id;
                state.items = action.payload;
            })
            .addCase(fetchBatches.rejected , (state , action)=>{
                if(action.meta.aborted){
                    state.listId = '';
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveBatch.pending , (state)=>{
                state.saving = true;
            })
            .addCase(saveBatch.fulfilled , (state , action)=>{
                state.saving = false;
                const isNew = !state.items.some((item)=>item.id===action.payload.id);
                state.items = isNew ? [...state.items , action.payload] : state.items.map((item)=>item.id===action.payload.id ? action.payload : item);
            })
            .addCase(saveBatch.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(deleteBatch.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(deleteBatch.fulfilled , (state , action)=>{
                state.savingId = null;
                state.items = state.items.filter((item)=>item.id!==action.payload);
                if(state.openId===action.payload){
                    state.openId = '';
                    state.students = [];
                }
            })
            .addCase(deleteBatch.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(splitBatches.pending , (state)=>{
                state.saving = true;
            })
            .addCase(splitBatches.fulfilled , (state)=>{
                state.saving = false;
            })
            .addCase(splitBatches.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(fetchBatchStudents.pending , (state , action)=>{
                // the same batch read again keeps its students on screen
                if(state.openId!==action.meta.arg.id || state.studentsError!==''){
                    state.students = [];
                    state.studentsLoading = true;
                }
                state.openId = action.meta.arg.id;
                state.studentsError = '';
            })
            .addCase(fetchBatchStudents.fulfilled , (state , action)=>{
                if(state.openId!==action.meta.arg.id){
                    return;      // another batch was opened meanwhile
                }
                state.studentsLoading = false;
                state.students = action.payload.students;
                state.items = state.items.map((item)=>item.id===action.payload.batch.id ? action.payload.batch : item);
            })
            .addCase(fetchBatchStudents.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.studentsLoading = false;
                state.studentsError = action.payload ?? 'something went wrong';
            })
            .addCase(addBatchStudent.pending , (state , action)=>{
                state.savingId = action.meta.arg.studentId;
            })
            .addCase(addBatchStudent.fulfilled , (state)=>{
                state.savingId = null;
            })
            .addCase(addBatchStudent.rejected , (state)=>{
                state.savingId = null;
            })
            .addCase(removeBatchStudent.pending , (state , action)=>{
                state.savingId = action.meta.arg.studentId;
            })
            .addCase(removeBatchStudent.fulfilled , (state , action)=>{
                state.savingId = null;
                state.students = state.students.filter((student)=>student.studentId!==action.payload);
            })
            .addCase(removeBatchStudent.rejected , (state)=>{
                state.savingId = null;
            })
    },
})

export default batchSlice.reducer
