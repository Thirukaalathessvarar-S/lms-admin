import {createAsyncThunk} from '@reduxjs/toolkit'
import {getMaterials , postMaterialUpload , postMaterial , getMaterialFile , deleteMaterial} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import {uploadFile} from './uploadFile.ts'
import type {IdQuery , LessonMaterial , MaterialUploadQuery} from '../../interfaces/types.ts'

export const fetchMaterials = createAsyncThunk<LessonMaterial[] , IdQuery , {rejectValue:string}>('material/fetchMaterials' , async (query , {rejectWithValue})=>{
    try{
        const data = await getMaterials(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the files'));
    }
})

export const addMaterial = createAsyncThunk<LessonMaterial , MaterialUploadQuery , {rejectValue:string}>('material/addMaterial' , async (query , {rejectWithValue})=>{
    try{
        const file = await uploadFile(query.file , (announced)=>postMaterialUpload(query.id , announced , query.token));
        const data = await postMaterial(query.id , file , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not add the file'));
    }
})

// a short-lived signed link , asked for only when somebody downloads
export const downloadMaterial = createAsyncThunk<void , IdQuery , {rejectValue:string}>('material/downloadMaterial' , async (query , {rejectWithValue})=>{
    try{
        const data = await getMaterialFile(query.id , query.token);
        window.open(data.data.downloadUrl , '_blank');
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not download the file'));
    }
})

export const removeMaterial = createAsyncThunk<void , IdQuery , {rejectValue:string}>('material/removeMaterial' , async (query , {rejectWithValue})=>{
    try{
        await deleteMaterial(query.id , query.token);
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not delete the file'));
    }
})
