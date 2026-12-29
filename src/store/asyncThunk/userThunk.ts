import {createAsyncThunk} from '@reduxjs/toolkit'
import {getMe , updateMe , postChangePassword , getUsers , postStaffUser , updateUserStatus , patchUserRole , deleteUser , postEraseUser} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {User , ProfileBody , PasswordBody , StaffBody , UserActionQuery , UserListQuery , UserRoleQuery , IdQuery , EraseQuery} from '../../interfaces/types.ts'

export const fetchMe = createAsyncThunk<User , string , {rejectValue:string}>('user/fetchMe' , async (token , {rejectWithValue})=>{
    try{
        const data = await getMe(token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load your profile'));
    }
})

export const saveProfile = createAsyncThunk<User , {body:ProfileBody; token:string} , {rejectValue:string}>('user/saveProfile' , async (query , {rejectWithValue})=>{
    try{
        const data = await updateMe(query.body , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not save the profile'));
    }
})

export const changePassword = createAsyncThunk<string , {body:PasswordBody; token:string} , {rejectValue:string}>('user/changePassword' , async (query , {rejectWithValue})=>{
    try{
        const data = await postChangePassword(query.body , query.token);
        return data.message ?? 'password changed';
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not change the password'));
    }
})

export const fetchUsers = createAsyncThunk<{items:User[]; total:number} , UserListQuery , {rejectValue:string}>('user/fetchUsers' , async (query , {rejectWithValue})=>{
    try{
        const data = await getUsers(query.skip , query.limit , query.search , query.role , query.status , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the users'));
    }
})

export const createStaff = createAsyncThunk<User , {body:StaffBody; token:string} , {rejectValue:string}>('user/createStaff' , async (query , {rejectWithValue})=>{
    try{
        const data = await postStaffUser(query.body , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not create the user'));
    }
})

export const setUserStatus = createAsyncThunk<User , UserActionQuery , {rejectValue:string}>('user/setUserStatus' , async (query , {rejectWithValue})=>{
    try{
        const data = await updateUserStatus(query.id , query.action , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not change the user'));
    }
})

export const changeUserRole = createAsyncThunk<User , UserRoleQuery , {rejectValue:string}>('user/changeUserRole' , async (query , {rejectWithValue})=>{
    try{
        const data = await patchUserRole(query.id , query.role , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not change the role'));
    }
})

export const removeUser = createAsyncThunk<string , IdQuery , {rejectValue:string}>('user/removeUser' , async (query , {rejectWithValue})=>{
    try{
        await deleteUser(query.id , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not remove the user'));
    }
})

export const eraseUser = createAsyncThunk<string , EraseQuery , {rejectValue:string}>('user/eraseUser' , async (query , {rejectWithValue})=>{
    try{
        await postEraseUser(query.id , query.email , query.token);
        return query.id;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not erase the details'));
    }
})
