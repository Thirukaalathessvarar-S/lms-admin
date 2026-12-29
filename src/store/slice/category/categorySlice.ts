import {createSlice} from '@reduxjs/toolkit'
import {fetchCategories , saveCategory , deleteCategory} from '../../asyncThunk/categoryThunk.ts'
import type {CategoryState} from '../../../interfaces/types.ts'

const initialState: CategoryState = {
    items:[],
    loading:false,
    error:'',
    saving:false
}

const categorySlice = createSlice({
    name:'category',
    initialState,
    reducers:{},
    extraReducers:(builder)=>{
        builder
            .addCase(fetchCategories.pending , (state)=>{
                state.loading = true;
                state.error = '';
            })
            .addCase(fetchCategories.fulfilled , (state , action)=>{
                state.loading = false;
                state.items = action.payload;
            })
            .addCase(fetchCategories.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(saveCategory.pending , (state)=>{
                state.saving = true;
            })
            .addCase(saveCategory.rejected , (state)=>{
                state.saving = false;
            })
            .addCase(saveCategory.fulfilled , (state , action)=>{
                state.saving = false;
                const others = state.items.filter((category)=>category.id!==action.payload.id);
                state.items = [...others , action.payload].sort((first , second)=>first.name.localeCompare(second.name));
            })
            .addCase(deleteCategory.fulfilled , (state , action)=>{
                state.items = state.items.filter((category)=>category.id!==action.payload);
            });
    }
})

export default categorySlice.reducer
