import {createSlice} from '@reduxjs/toolkit'
import {fetchActivity , searchPeople} from '../../asyncThunk/activityThunk.ts'
import type {ActivityState} from '../../../interfaces/types.ts'

const initialState: ActivityState = {
    items:[],
    total:0,
    loading:true,
    error:'',
    people:[],
    searching:false
}

const activitySlice = createSlice({
    name:'activity',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchActivity.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchActivity.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload.items;
                state.total = action.payload.total;
            })
            .addCase(fetchActivity.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(searchPeople.pending , (state)=>{
                state.searching = true;
                state.people = [];
            })
            .addCase(searchPeople.fulfilled , (state , action)=>{
                state.searching = false;
                state.people = action.payload;
            })
            .addCase(searchPeople.rejected , (state , action)=>{
                if(!action.meta.aborted){
                    state.searching = false;
                }
            })
    },
})

export default activitySlice.reducer
