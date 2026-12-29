import {createSlice , isAnyOf , isFulfilled , isPending , isRejected} from '@reduxjs/toolkit'
import {fetchUsers , createStaff , setUserStatus , saveProfile , changeUserRole , removeUser , eraseUser} from '../../asyncThunk/userThunk.ts'
import type {UserState} from '../../../interfaces/types.ts'

const initialState: UserState = {
    items:[],
    total:0,
    loading:true,
    error:'',
    saving:false,
    savingId:null
}

const userSlice = createSlice({
    name:'user',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchUsers.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchUsers.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload.items;
                state.total = action.payload.total;
            })
            .addCase(fetchUsers.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(createStaff.fulfilled , (state , action)=>{
                state.items.unshift(action.payload);
                state.total += 1;
            })
            // a removed or erased account leaves the list
            .addMatcher(isFulfilled(removeUser , eraseUser) , (state , action)=>{
                state.items = state.items.filter((item)=>item.id!==action.payload);
                state.total -= 1;
            })
            .addMatcher(isFulfilled(setUserStatus , changeUserRole) , (state , action)=>{
                state.items = state.items.map((item)=>item.id===action.payload.id ? action.payload : item);
            })
            .addMatcher(isPending(createStaff , saveProfile) , (state)=>{
                state.saving = true;
            })
            .addMatcher(isAnyOf(isFulfilled(createStaff , saveProfile) , isRejected(createStaff , saveProfile)) , (state)=>{
                state.saving = false;
            })
            .addMatcher(isPending(setUserStatus , changeUserRole , removeUser , eraseUser) , (state , action)=>{
                state.savingId = action.meta.arg.id;
            })
            .addMatcher(isAnyOf(isFulfilled(setUserStatus , changeUserRole , removeUser , eraseUser) , isRejected(setUserStatus , changeUserRole , removeUser , eraseUser)) , (state)=>{
                state.savingId = null;
            })
    },
})

export default userSlice.reducer
