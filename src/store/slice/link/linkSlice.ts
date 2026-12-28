import {createSlice} from '@reduxjs/toolkit'
import {findLink} from '../../asyncThunk/linkThunk.ts'
import type {LinkState} from '../../../interfaces/types.ts'

const initialState: LinkState = {
    key:'',
    path:'',
    error:''
}

const linkSlice = createSlice({
    name:'link',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(findLink.pending , (state)=>{
                state.path = '';
                state.error = '';
            })
            .addCase(findLink.fulfilled , (state , action)=>{
                state.key = `${action.meta.arg.kind}/${action.meta.arg.id}`;
                state.path = action.payload;
            })
            .addCase(findLink.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.error = action.payload ?? 'something went wrong';
            })
    },
})

export default linkSlice.reducer
