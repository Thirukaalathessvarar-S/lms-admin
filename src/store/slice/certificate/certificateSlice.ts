import {createSlice} from '@reduxjs/toolkit'
import {fetchVerifiedCertificate , revokeCertificate} from '../../asyncThunk/certificateThunk.ts'
import type {CertificateState} from '../../../interfaces/types.ts'

const initialState: CertificateState = {
    verified:null,
    loading:false,
    error:'',
    savingId:null
}

const certificateSlice = createSlice({
    name:'certificate',
    initialState,
    reducers:{
        closeCertificate(state){
            state.verified = null;
            state.error = '';
        }
    },
    extraReducers:(builder)=>{
        builder
            .addCase(fetchVerifiedCertificate.pending , (state)=>{
                state.loading = true;
                state.error = '';
                state.verified = null;
            })
            .addCase(fetchVerifiedCertificate.fulfilled , (state , action)=>{
                state.loading = false;
                state.verified = action.payload;
            })
            .addCase(fetchVerifiedCertificate.rejected , (state , action)=>{
                if(action.meta.aborted){
                    return;      // a newer request is already loading
                }
                state.loading = false;
                state.error = action.payload ?? 'something went wrong';
            })
            .addCase(revokeCertificate.pending , (state , action)=>{
                state.savingId = action.meta.arg.code;
            })
            .addCase(revokeCertificate.fulfilled , (state)=>{
                state.savingId = null;
                if(state.verified){
                    state.verified.validity = 'revoked';
                }
            })
            .addCase(revokeCertificate.rejected , (state)=>{
                state.savingId = null;
            })
    },
})

export const {closeCertificate} = certificateSlice.actions
export default certificateSlice.reducer
