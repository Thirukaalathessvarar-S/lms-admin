import {createAsyncThunk} from '@reduxjs/toolkit'
import {getVerifiedCertificate , updateRevokeCertificate} from '../../helpers/backend_helper.ts'
import {errorMessage} from '../../utils/errorMessage.ts'
import type {VerifiedCertificate , RevokeQuery} from '../../interfaces/types.ts'

export const fetchVerifiedCertificate = createAsyncThunk<VerifiedCertificate , string , {rejectValue:string}>('certificate/fetchVerifiedCertificate' , async (code , {rejectWithValue})=>{
    try{
        const data = await getVerifiedCertificate(code);
        return data.data;
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'no certificate with this code'));
    }
})

export const revokeCertificate = createAsyncThunk<string , RevokeQuery , {rejectValue:string}>('certificate/revokeCertificate' , async (query , {rejectWithValue})=>{
    try{
        const data = await updateRevokeCertificate(query.code , query.reason , query.token);
        return data.message ?? 'certificate revoked';
    }
    catch(err){
        return rejectWithValue(errorMessage(err , 'could not revoke the certificate'));
    }
})
