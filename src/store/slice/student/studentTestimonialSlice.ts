import {createSlice , isAnyOf} from '@reduxjs/toolkit'
import {fetchMyTestimonial , saveTestimonial , removeTestimonial} from '../../asyncThunk/testimonialThunk.ts'
import type {StudentTestimonialState} from '../../../interfaces/types.ts'

const initialState: StudentTestimonialState = {
    mine:null,
    canWrite:false,
    loading:true,
    error:'',
    saving:false
}

const testimonialSlice = createSlice({
    name:'student/testimonial',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchMyTestimonial.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchMyTestimonial.fulfilled , (state , action)=>{
                state.loading = false;
                state.mine = action.payload.testimonial;
                state.canWrite = action.payload.canWrite;
            })
            .addCase(fetchMyTestimonial.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveTestimonial.pending , (state)=>{
                state.saving = true;
            })
            .addCase(saveTestimonial.fulfilled , (state , action)=>{
                state.mine = action.payload;
            })
            .addCase(removeTestimonial.fulfilled , (state)=>{
                state.mine = null;
            })
            .addMatcher(isAnyOf(saveTestimonial.fulfilled , saveTestimonial.rejected) , (state)=>{
                state.saving = false;
            })
    },
})

export default testimonialSlice.reducer
