import {createAsyncThunk} from '@reduxjs/toolkit'
import {getRecipientCount , getAnnouncements , postAnnouncement} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {PageQuery , Announcement , AnnouncementAudience , AnnouncementBody} from '../../interfaces/types.ts'

export const fetchAnnouncements = createAsyncThunk<{items:Announcement[]; total:number} , PageQuery , {rejectValue:string}>('announcement/fetchAnnouncements' , async (query , {rejectWithValue})=>{
    try{
        const data = await getAnnouncements(query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the announcements'));
    }
})

export const fetchRecipientCount = createAsyncThunk<number , {audience:AnnouncementAudience; token:string} , {rejectValue:string}>('announcement/fetchRecipientCount' , async (query , {rejectWithValue})=>{
    try{
        const data = await getRecipientCount(query.audience , query.token);
        return data.data.recipientCount;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not count who would get it'));
    }
})

export const sendAnnouncement = createAsyncThunk<Announcement , {body:AnnouncementBody; token:string} , {rejectValue:string}>('announcement/sendAnnouncement' , async (query , {rejectWithValue})=>{
    try{
        const data = await postAnnouncement(query.body , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not send the announcement'));
    }
})
