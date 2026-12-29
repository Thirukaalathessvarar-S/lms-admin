import {createSlice} from '@reduxjs/toolkit'
import {fetchPendingTestimonials , setTestimonialStatus} from '../../asyncThunk/testimonialThunk.ts'
import type {TestimonialState} from '../../../interfaces/types.ts'

const initialState: TestimonialState = {
    pending:[],
    pendingTotal:0,
    loading:true,
    error:'',
    savingId:null
}

const testimonialSlice = createSlice({
    name:'testimonial',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchPendingTestimonials.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchPendingTestimonials.fulfilled , (state , action)=>{
                state.loading = false;
                state.pending = action.payload.items;
                state.pendingTotal = action.payload.total;
            })
            .addCase(fetchPendingTestimonials.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(setTestimonialStatus.pending , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addCase(setTestimonialStatus.fulfilled , (state , action)=>{
                state.savingId = null;
                state.pendingTotal -= state.pending.some((item)=>item.id===action.payload) ? 1 : 0;
                state.pending = state.pending.filter((item)=>item.id!==action.payload);
            })
            .addCase(setTestimonialStatus.rejected , (state)=>{
                state.savingId = null;
            })
    },
})

export default testimonialSlice.reducer
