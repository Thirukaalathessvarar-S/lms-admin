import {createAsyncThunk} from '@reduxjs/toolkit'
import {getStudentAccount , getStudentRecords , getStudentCertificateFile} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {IdQuery , StudentAccount , StudentListQuery , StudentRecordRow , StudentFileQuery} from '../../interfaces/types.ts'

export const fetchStudentAccount = createAsyncThunk<StudentAccount , IdQuery , {rejectValue:string}>('studentRecord/fetchStudentAccount' , async (query , {rejectWithValue})=>{
    try{
        const data = await getStudentAccount(query.id , query.token);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the student'));
    }
})

export const fetchStudentList = createAsyncThunk<{items:StudentRecordRow[]; total:number} , StudentListQuery , {rejectValue:string}>('studentRecord/fetchStudentList' , async (query , {rejectWithValue})=>{
    try{
        const data = await getStudentRecords(query.id , query.part , query.skip , query.limit , query.token);
        return {items:data.data , total:data.total ?? 0};
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not load the list'));
    }
})

export const downloadStudentCertificate = createAsyncThunk<void , StudentFileQuery , {rejectValue:string}>('studentRecord/downloadStudentCertificate' , async (query , {rejectWithValue})=>{
    try{
        const file = await getStudentCertificateFile(query.studentId , query.id , query.token);
        const link = document.createElement('a');
        link.href = URL.createObjectURL(file);
        link.download = `certificate-${query.code}.pdf`;
        link.click();
        URL.revokeObjectURL(link.href);
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not download the certificate'));
    }
})
