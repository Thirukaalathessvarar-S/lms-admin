import {createSlice} from '@reduxjs/toolkit'
import {fetchMyBatch} from '../../asyncThunk/batchThunk.ts'
import type {StudentBatchState} from '../../../interfaces/types.ts'

const initialState: StudentBatchState = {
    mine:null,
    loading:false,
    error:'',
    saving:false,
    savingId:null
}

const batchSlice = createSlice({
    name:'student/batch',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchMyBatch.pending , (state)=>{
                state.mine = null;
            })
            .addCase(fetchMyBatch.fulfilled , (state , action)=>{
                state.mine = action.payload;
            })
    },
})

export default batchSlice.reducer
