import {createSlice} from '@reduxjs/toolkit'
import {fetchComments , fetchReplies , addComment , deleteComment , likeComment , editComment} from '../../asyncThunk/commentThunk.ts'
import {openList} from '../../../utils/openList.ts'
import type {CommentState} from '../../../interfaces/types.ts'

const initialState: CommentState = {
    items:[],
    total:0,
    mark:{id:'' , key:'' , counts:{} , edits:0},
    replies:[],
    repliesLoading:false,
    repliesError:'',
    loading:true,
    error:'',
    saving:false
}

const commentSlice = createSlice({
    name:'comment',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchComments.pending , (state , action)=>{
                const isAgain = openList(state.mark , action.meta.arg.id , action.meta.arg);
                state.loading = !isAgain || state.loading || state.error!=='';
                state.error = '';
            })
            .addCase(fetchComments.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload.items;
                state.total = action.payload.total;
                state.mark.counts = action.payload.counts;
            })
            .addCase(fetchComments.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchReplies.pending , (state)=>{
                state.replies = [];
                state.repliesLoading = true;
                state.repliesError = '';
            })
            .addCase(fetchReplies.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.repliesLoading = false;
                state.repliesError = action.payload ?? 'something went wrong';
            })
            .addCase(fetchReplies.fulfilled , (state , action)=>{
                state.repliesLoading = false;
                state.replies = action.payload;
            })
            .addCase(addComment.pending , (state)=>{
                state.saving = true;
            })
            // a reply joins the open replies , a new question goes first
            .addCase(addComment.fulfilled , (state , action)=>{
                state.saving = false;
                if(action.payload.parentId){
                    state.replies.push(action.payload);
                    // an answer from the staff shows the question to the class
                    state.items = state.items.map((item)=>item.id===action.payload.parentId ? {...item , isApproved:true} : item);
                    state.mark.edits += 1;
                    return;
                }
                state.items.unshift(action.payload);
                state.total += 1;
                state.mark.edits += 1;
            })
            .addCase(addComment.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(deleteComment.fulfilled , (state , action)=>{
                state.total -= state.items.some((item)=>item.id===action.payload) ? 1 : 0;
                state.items = state.items.filter((item)=>item.id!==action.payload);
                state.replies = state.replies.filter((item)=>item.id!==action.payload);
                state.mark.edits += 1;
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
