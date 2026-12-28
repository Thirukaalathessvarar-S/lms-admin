import {createSlice , isAnyOf , isFulfilled , isPending , isRejected} from '@reduxjs/toolkit'
import {fetchLessons , fetchLesson , saveLesson , saveLiveClass , cancelLiveClass , deleteLesson , deleteLiveClass , fetchDeletedLiveClasses , restoreLiveClass , fetchUpcomingClasses} from '../../asyncThunk/lessonThunk.ts'
import type {LessonState} from '../../../interfaces/types.ts'

const initialState: LessonState = {
    listId:'',
    items:[],
    deleted:[],
    upcoming:[],
    detail:null,
    loading:true,
    error:'',
    saving:false,
    savingId:null
}

const lessonSlice = createSlice({
    name:'lesson',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchLessons.pending , (state , action)=>{
                // the same list read again keeps its rows on screen
                state.loading = state.listId!==action.meta.arg.id || state.error!=='';
                if(state.listId!==action.meta.arg.id){
                    state.items = [];
                    state.listId = action.meta.arg.id;
                }
                state.error = '';
            })
            .addCase(fetchLessons.fulfilled , (state , action)=>{
                state.loading = false;
                state.listId = action.meta.arg.id;
                state.items = action.payload;
            })
            .addCase(fetchLessons.rejected , (state , action)=>{
                if(action.meta.aborted){
                    state.listId = '';
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchLesson.pending , (state , action)=>{
                state.error = '';
                if(state.detail?.id!==action.meta.arg.id){
                    state.detail = null;
                }
            })
            .addCase(fetchLesson.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(fetchLesson.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveLesson.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(fetchDeletedLiveClasses.fulfilled , (state , action)=>{
                state.deleted = action.payload;
            })
            .addCase(fetchUpcomingClasses.fulfilled , (state , action)=>{
                state.upcoming = action.payload;
            })
            .addMatcher(isPending(saveLesson , saveLiveClass) , (state)=>{
                state.saving = true;
            })
            .addMatcher(isAnyOf(isFulfilled(saveLesson , saveLiveClass) , isRejected(saveLesson , saveLiveClass)) , (state)=>{
                state.saving = false;
            })
            .addMatcher(isPending(cancelLiveClass , deleteLesson , deleteLiveClass , restoreLiveClass) , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addMatcher(isAnyOf(isFulfilled(cancelLiveClass , deleteLesson , deleteLiveClass , restoreLiveClass) , isRejected(cancelLiveClass , deleteLesson , deleteLiveClass , restoreLiveClass)) , (state)=>{
                state.savingId = null;
            })
    },
})

export default lessonSlice.reducer
