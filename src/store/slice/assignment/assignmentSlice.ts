import {createSlice , isAnyOf , isFulfilled , isPending , isRejected} from '@reduxjs/toolkit'
import {fetchAssignments , fetchAssignment , saveAssignment , deleteAssignment , fetchDeletedAssignments , restoreAssignment , fetchSubmissions , fetchSubmission , gradeSubmission , returnSubmission} from '../../asyncThunk/assignmentThunk.ts'
import {openList} from '../../../utils/openList.ts'
import type {AssignmentState} from '../../../interfaces/types.ts'

const initialState: AssignmentState = {
    listId:'',
    items:[],
    deleted:[],
    detail:null,
    submissions:[],
    submissionTotal:0,
    mark:{id:'' , key:'' , counts:{} , edits:0},
    missingId:'',
    loading:true,
    error:'',
    saving:false,
    savingId:null
}

const assignmentSlice = createSlice({
    name:'assignment',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchAssignments.pending , (state , action)=>{
                // the same list read again keeps its rows on screen
                state.loading = state.listId!==action.meta.arg.id || state.error!=='';
                if(state.listId!==action.meta.arg.id){
                    state.items = [];
                    state.listId = action.meta.arg.id;
                }
                state.error = '';
            })
            .addCase(fetchAssignments.fulfilled , (state , action)=>{
                state.loading = false;
                state.listId = action.meta.arg.id;
                state.items = action.payload;
            })
            .addCase(fetchAssignments.rejected , (state , action)=>{
                if(action.meta.aborted){
                    state.listId = '';
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchAssignment.pending , (state , action)=>{
                state.error = '';
                if(state.detail?.id!==action.meta.arg.id){
                    state.detail = null;
                }
            })
            .addCase(fetchAssignment.fulfilled , (state , action)=>{
                state.detail = action.payload;
            })
            .addCase(fetchAssignment.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(fetchDeletedAssignments.fulfilled , (state , action)=>{
                state.deleted = action.payload;
            })
            .addCase(fetchSubmissions.pending , (state , action)=>{
                const isAgain = openList(state.mark , action.meta.arg.id , action.meta.arg);
                state.loading = !isAgain || state.loading || state.error!=='';
                state.error = '';
            })
            .addCase(fetchSubmissions.fulfilled , (state , action)=>{
                state.loading = false;
                // work marked just now leaves the list of its old status , but stays open beside it
                const {id , status} = action.meta.arg;
                const moved = status ? state.submissions.filter((item)=>item.assignmentId===id && item.status!==status) : [];
                state.submissions = [...action.payload.items , ...moved];
                state.submissionTotal = action.payload.total;
                state.mark.counts = action.payload.counts;
            })
            .addCase(fetchSubmissions.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            // a submission opened from a link can be on another page of the list , it then goes first
            .addCase(fetchSubmission.fulfilled , (state , action)=>{
                const isListed = state.submissions.some((item)=>item.id===action.payload.id);
                state.submissions = isListed ? state.submissions.map((item)=>item.id===action.payload.id ? action.payload : item) : [action.payload , ...state.submissions];
            })
            .addCase(fetchSubmission.rejected , (state , action)=>{
                state.missingId = action.meta.aborted ? '' : action.meta.arg.id;
            })
            .addCase(gradeSubmission.pending , (state , action)=>{
                state.savingId = action.meta.arg.submissionId;
            })
            .addMatcher(isFulfilled(gradeSubmission , returnSubmission) , (state , action)=>{
                state.savingId = null;
                state.mark.edits += 1;
                state.submissions = state.submissions.map((item)=>item.id===action.payload.id ? action.payload : item);
            })
            .addMatcher(isPending(fetchSubmission) , (state)=>{
                state.missingId = '';
            })
            .addMatcher(isRejected(gradeSubmission) , (state)=>{
                state.savingId = null;
            })
            .addMatcher(isPending(saveAssignment) , (state)=>{
                state.saving = true;
            })
            .addMatcher(isAnyOf(isFulfilled(saveAssignment) , isRejected(saveAssignment)) , (state)=>{
                state.saving = false;
            })
            .addMatcher(isPending(deleteAssignment , restoreAssignment , returnSubmission) , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addMatcher(isAnyOf(isFulfilled(deleteAssignment , restoreAssignment , returnSubmission) , isRejected(deleteAssignment , restoreAssignment , returnSubmission)) , (state)=>{
                state.savingId = null;
            })
    },
})

export default assignmentSlice.reducer
