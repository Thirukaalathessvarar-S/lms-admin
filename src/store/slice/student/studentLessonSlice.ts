import {createSlice} from '@reduxjs/toolkit'
import {studentFetchLessons , studentFetchLesson , saveProgress} from '../../asyncThunk/lessonThunk.ts'
import type {StudentLessonState} from '../../../interfaces/types.ts'

const initialState: StudentLessonState = {
    items:[],
    detail:null,
    loading:false,
    error:'',
    saving:false,
    savingId:null
}

const lessonSlice = createSlice({
    name:'student/lesson',
    initialState,
    reducers:{
        closeLesson(state){
            state.detail = null;
            state.error = '';
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(studentFetchLessons.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(studentFetchLessons.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(studentFetchLessons.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(studentFetchLesson.pending , (state)=>{
                state.error = '';
            })
            .addCase(studentFetchLesson.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(studentFetchLesson.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveProgress.pending , (state)=>{
                state.saving = true;
            })
            // the open lesson and its row in the list show the new progress
            .addCase(saveProgress.fulfilled , (state , action)=>{
                state.saving = false;
                state.items = state.items.map((item)=>item.id===action.payload.lessonId ? {...item , isCompleted:action.payload.progress.completedAt!==null} : item);
                if(state.detail?.id===action.payload.lessonId){
                    state.detail.progress = action.payload.progress;
                }
            })
            .addCase(saveProgress.rejected , (state)=>{
                state.saving = false;
            })
    },
})

export const {closeLesson} = lessonSlice.actions
export default lessonSlice.reducer
