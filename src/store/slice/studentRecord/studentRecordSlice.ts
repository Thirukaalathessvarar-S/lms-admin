import {createSlice} from '@reduxjs/toolkit'
import {fetchStudentAccount , fetchStudentList , downloadStudentCertificate} from '../../asyncThunk/studentRecordThunk.ts'
import type {StudentRecordState} from '../../../interfaces/types.ts'

const initialState: StudentRecordState = {
    detail:null,
    error:'',
    lists:{},
    downloadingId:null
}

const studentRecordSlice = createSlice({
    name:'studentRecord',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchStudentAccount.pending , (state)=>{
                state.error = '';
            })
            .addCase(fetchStudentAccount.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(fetchStudentAccount.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchStudentList.pending , (state , action)=>{
                state.lists[action.meta.arg.part] = {items:[] , total:0 , loading:true , error:''};
            })
            .addCase(fetchStudentList.fulfilled , (state , action)=>{
                state.lists[action.meta.arg.part] = {...action.payload , loading:false , error:''};
            })
            .addCase(fetchStudentList.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.lists[action.meta.arg.part] = {items:[] , total:0 , loading:false , error:action.payload ?? 'something went wrong'};
            })
            .addCase(downloadStudentCertificate.pending , (state , action)=>{
                state.downloadingId = action.meta.arg.id;
            })
            .addCase(downloadStudentCertificate.fulfilled , (state)=>{
                state.downloadingId = null;
            })
            .addCase(downloadStudentCertificate.rejected , (state)=>{
                state.downloadingId = null;
            })
    },
})

export default studentRecordSlice.reducer
