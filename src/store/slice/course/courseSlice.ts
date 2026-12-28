import {createSlice , isAnyOf , isFulfilled , isPending , isRejected} from '@reduxjs/toolkit'
import {fetchCourses , fetchMyCourses , fetchPendingCourses , fetchCourse , saveCourse , deleteCourse , setCourseStatus , fetchCategories , fetchTotals , fetchWaiting} from '../../asyncThunk/courseThunk.ts'
import {fetchPendingReviews , fetchPendingRevisions , setReviewStatus , setRevisionStatus} from '../../asyncThunk/reviewThunk.ts'
import type {CourseState} from '../../../interfaces/types.ts'

const initialState: CourseState = {
    items:[],
    total:0,
    mine:[],
    mineTotal:0,
    pending:[],
    pendingTotal:0,
    categories:[],
    totals:null,
    waiting:{courses:0 , changes:0 , reviews:0},
    detail:null,
    loading:true,
    error:'',
    saving:false,
    savingId:null
}

const courseSlice = createSlice({
    name:'course',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchCourses.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchCourses.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload.items;
                state.total = action.payload.total;
            })
            .addCase(fetchCourses.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchMyCourses.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchMyCourses.fulfilled , (state , action)=>{
                state.loading = false;
                state.mine = action.payload.items;
                state.mineTotal = action.payload.total;
            })
            .addCase(fetchMyCourses.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchPendingCourses.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchPendingCourses.fulfilled , (state , action)=>{
                state.loading = false;
                state.pending = action.payload.items;
                state.pendingTotal = action.payload.total;
                state.waiting.courses = action.payload.total;
            })
            .addCase(fetchPendingCourses.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchCourse.pending , (state , action)=>{
                state.error = '';
                if(state.detail?.id!==action.meta.arg.id){
                    state.detail = null;
                }
            })
            .addCase(fetchCourse.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(fetchCourse.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchCategories.fulfilled , (state , action)=>{
                state.categories = action.payload;
            })
            .addCase(fetchWaiting.fulfilled , (state , action)=>{
                state.waiting = action.payload;
            })
            .addCase(fetchPendingRevisions.fulfilled , (state , action)=>{
                state.waiting.changes = action.payload.total;
            })
            .addCase(fetchPendingReviews.fulfilled , (state , action)=>{
                state.waiting.reviews = action.payload.total;
            })
            .addCase(setRevisionStatus.fulfilled , (state , action)=>{
                if(action.meta.arg.action!=='submit'){
                    state.waiting.changes = Math.max(0 , state.waiting.changes - 1);
                }
            })
            .addCase(setReviewStatus.fulfilled , (state)=>{
                state.waiting.reviews = Math.max(0 , state.waiting.reviews - 1);
            })
            .addCase(fetchTotals.fulfilled , (state , action)=>{
                state.totals = action.payload;
            })
            // changes of a live course come back with a revision id , the live values stay on screen until an admin approves
            .addCase(saveCourse.fulfilled , (state , action)=>{
                if(action.payload.revisionId){
                    return;
                }
                if(!action.meta.arg.id){
                    state.mine.unshift(action.payload);
                    state.mineTotal += 1;
                    return;
                }
                state.mine = state.mine.map((item)=>item.id===action.payload.id ? action.payload : item);
                state.items = state.items.map((item)=>item.id===action.payload.id ? action.payload : item);
                if(state.detail?.id===action.payload.id){
                    state.detail = action.payload;
                }
            })
            .addCase(deleteCourse.fulfilled , (state , action)=>{
                state.mineTotal -= state.mine.some((item)=>item.id===action.payload) ? 1 : 0;
                state.mine = state.mine.filter((item)=>item.id!==action.payload);
                state.items = state.items.filter((item)=>item.id!==action.payload);
                state.pending = state.pending.filter((item)=>item.id!==action.payload);
            })
            // the new status shows in every list , a decided course leaves the waiting list and the counts
            .addCase(setCourseStatus.fulfilled , (state , action)=>{
                const course = action.payload;
                if(state.pending.some((item)=>item.id===course.id)){
                    state.pendingTotal -= 1;
                    state.waiting.courses = state.pendingTotal;
                }
                state.pending = state.pending.filter((item)=>item.id!==course.id);
                state.mine = state.mine.map((item)=>item.id===course.id ? course : item);
                state.items = state.items.map((item)=>item.id===course.id ? course : item);
                if(state.detail?.id===course.id){
                    state.detail = course;
                }
                if(state.totals && action.meta.arg.action==='approve'){
                    state.totals.courses += 1;
                }
            })
            .addMatcher(isPending(saveCourse) , (state)=>{
                state.saving = true;
            })
            .addMatcher(isAnyOf(isFulfilled(saveCourse) , isRejected(saveCourse)) , (state)=>{
                state.saving = false;
            })
            .addMatcher(isPending(deleteCourse , setCourseStatus) , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addMatcher(isAnyOf(isFulfilled(deleteCourse , setCourseStatus) , isRejected(deleteCourse , setCourseStatus)) , (state)=>{
                state.savingId = null;
            })
    },
})

export default courseSlice.reducer
