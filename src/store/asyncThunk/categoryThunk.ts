import {createAsyncThunk} from '@reduxjs/toolkit'
import {getCategories , postCategory , updateCategory , deleteCategory as deleteCategoryRequest , postCategoryCoverUpload , putStorageFile} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {fileTypeOf} from '../../utils/fileCheck.ts'
import type {Category , SaveCategoryQuery , IdQuery , CoverUploadLink} from '../../interfaces/types.ts'

export const fetchCategories = createAsyncThunk<Category[] , string , {rejectValue:string}>('category/fetchCategories' , async (token , {rejectWithValue})=>{
    try{
        const data = await getCategories(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the categories'));
    }
})

export const saveCategory = createAsyncThunk<Category , SaveCategoryQuery , {rejectValue:string}>('category/saveCategory' , async (query , {rejectWithValue})=>{
    let coverUrl: string | undefined;
    if(query.coverFile){
        try{
            const announced = {name:query.coverFile.name , type:fileTypeOf(query.coverFile) ?? '' , sizeBytes:query.coverFile.size};
            const link: CoverUploadLink = (await postCategoryCoverUpload(announced , query.token)).data;
            await putStorageFile(link.uploadUrl , query.coverFile , link.contentType);
            coverUrl = link.coverUrl;
        }
        catch(err){
            return rejectWithValue(errorMessage(err , 'could not upload the cover picture'));
        }
    }
    try{
        const data = query.id ? await updateCategory(query.id , {coverUrl} , query.token) : await postCategory({name:query.name , coverUrl} , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the category'));
    }
})

export const deleteCategory = createAsyncThunk<string , IdQuery , {rejectValue:string}>('category/deleteCategory' , async (query , {rejectWithValue})=>{
    try{
        await deleteCategoryRequest(query.id , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the category'));
    }
})
