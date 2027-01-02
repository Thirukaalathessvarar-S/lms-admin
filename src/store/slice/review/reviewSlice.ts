import {createSlice , isAnyOf , isFulfilled , isPending , isRejected} from '@reduxjs/toolkit'
import {fetchCourseReviews , fetchPendingReviews , deleteReview , setReviewStatus} from '../../asyncThunk/reviewThunk.ts'
import {openList} from '../../../utils/openList.ts'
import type {ReviewState} from '../../../interfaces/types.ts'

const initialState: ReviewState = {
    items:[],
    total:0,
    mark:{id:'' , key:'' , counts:{} , edits:0},
    pending:[],
    pendingTotal:0,
    loading:true,
    error:'',
    savingId:null
}

const reviewSlice = createSlice({
    name:'review',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchCourseReviews.pending , (state , action)=>{
                const isAgain = openList(state.mark , action.meta.arg.id , action.meta.arg);
                state.loading = !isAgain || state.loading || state.error!=='';
                state.error = '';
            })
            .addCase(fetchCourseReviews.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload.items;
                state.total = action.payload.total;
                state.mark.counts = action.payload.counts;
            })
            .addCase(fetchCourseReviews.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchPendingReviews.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchPendingReviews.fulfilled , (state , action)=>{
                state.loading = false;
                state.pending = action.payload.items;
                state.pendingTotal = action.payload.total;
            })
            .addCase(fetchPendingReviews.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(setReviewStatus.fulfilled , (state , action)=>{
                state.pendingTotal -= state.pending.some((item)=>item.id===action.payload) ? 1 : 0;
                state.pending = state.pending.filter((item)=>item.id!==action.payload);
            })
            .addCase(deleteReview.fulfilled , (state , action)=>{
                state.total -= state.items.some((item)=>item.id===action.payload) ? 1 : 0;
                state.items = state.items.filter((item)=>item.id!==action.payload);
                state.mark.edits += 1;
            })
            .addMatcher(isPending(setReviewStatus , deleteReview) , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addMatcher(isAnyOf(isFulfilled(setReviewStatus , deleteReview) , isRejected(setReviewStatus , deleteReview)) , (state)=>{
                state.savingId = null;
            })
    },
})

export default reviewSlice.reducer
