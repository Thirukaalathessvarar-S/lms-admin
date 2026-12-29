import {createSlice , isAnyOf} from '@reduxjs/toolkit'
import {fetchAnnouncements , fetchRecipientCount , sendAnnouncement} from '../../asyncThunk/announcementThunk.ts'
import type {AnnouncementState} from '../../../interfaces/types.ts'

const initialState: AnnouncementState = {
    items:[],
    total:0,
    loading:true,
    error:'',
    busy:false,
    sentCount:0
}

const announcementSlice = createSlice({
    name:'announcement',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchAnnouncements.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchAnnouncements.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload.items;
                state.total = action.payload.total;
            })
            .addCase(fetchAnnouncements.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(sendAnnouncement.fulfilled , (state)=>{
                state.sentCount += 1;
            })
            .addMatcher(isAnyOf(fetchRecipientCount.pending , sendAnnouncement.pending) , (state)=>{
                state.busy = true;
            })
            .addMatcher(isAnyOf(fetchRecipientCount.fulfilled , fetchRecipientCount.rejected , sendAnnouncement.fulfilled , sendAnnouncement.rejected) , (state)=>{
                state.busy = false;
            })
    },
})

export default announcementSlice.reducer
