import {createSlice} from '@reduxjs/toolkit'
import {fetchMaterials , addMaterial , removeMaterial} from '../../asyncThunk/materialThunk.ts'
import type {MaterialState} from '../../../interfaces/types.ts'

const initialState: MaterialState = {
    items:[],
    loading:true,
    error:'',
    saving:false
}

const materialSlice = createSlice({
    name:'material',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchMaterials.pending , (state)=>{
                state.items = [];
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchMaterials.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchMaterials.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(addMaterial.pending , (state)=>{
                state.saving = true;
            })
            .addCase(addMaterial.fulfilled , (state , action)=>{
                state.saving = false;
                state.items.push(action.payload);
            })
            .addCase(addMaterial.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(removeMaterial.fulfilled , (state , action)=>{
                state.items = state.items.filter((item)=>item.id!==action.meta.arg.id);
            })
    },
})

export default materialSlice.reducer
