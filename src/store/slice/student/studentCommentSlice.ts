import {createSlice} from '@reduxjs/toolkit'
import {studentFetchComments , studentFetchReplies , addComment , deleteComment , likeComment , editComment} from '../../asyncThunk/commentThunk.ts'
import type {StudentCommentState} from '../../../interfaces/types.ts'

const initialState: StudentCommentState = {
    items:[],
    replies:[],
    loading:false,
    error:'',
    repliesLoading:false,
    repliesError:'',
    saving:false
}

const commentSlice = createSlice({
    name:'student/comment',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(studentFetchComments.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(studentFetchComments.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(studentFetchComments.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(studentFetchReplies.pending , (state)=>{
                state.repliesLoading = true;
                state.repliesError = '';
            })
            .addCase(studentFetchReplies.fulfilled , (state , action)=>{
                state.repliesLoading = false;
                state.replies = action.payload;
            })
            .addCase(studentFetchReplies.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // the answers were closed or changed
                }
                state.repliesLoading = false;
                state.repliesError = action.payload ?? 'something went wrong';
            })
            .addCase(addComment.pending , (state)=>{
                state.saving = true;
            })
            // a reply joins the open replies , a new question goes first
            .addCase(addComment.fulfilled , (state , action)=>{
                state.saving = false;
                if(action.payload.parentId){
                    state.replies.push(action.payload);
                    return;
                }
                state.items.unshift(action.payload);
            })
            .addCase(addComment.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(deleteComment.fulfilled , (state , action)=>{
                state.items = state.items.filter((item)=>item.id!==action.payload);
                state.replies = state.replies.filter((item)=>item.id!==action.payload);
            })
            .addCase(editComment.pending , (state)=>{
                state.saving = true;
            })
            .addCase(editComment.fulfilled , (state , action)=>{
                state.saving = false;
                state.items = state.items.map((item)=>item.id===action.payload.id ? action.payload : item);
                state.replies = state.replies.map((item)=>item.id===action.payload.id ? action.payload : item);
            })
            .addCase(editComment.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(likeComment.fulfilled , (state , action)=>{
                state.items = state.items.map((item)=>item.id===action.payload.id ? {...item , likesCount:action.payload.likesCount} : item);
            })
    },
})

export default commentSlice.reducer
