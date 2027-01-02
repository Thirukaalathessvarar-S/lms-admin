import {useEffect , useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {closeCertificate} from '../store/slice/certificate/certificateSlice.ts'
import {fetchVerifiedCertificate , revokeCertificate} from '../store/asyncThunk/certificateThunk.ts'
import {codeSchema} from '../validation/courseSchema.ts'
import {failLine} from '../utils/failLine.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {VerifyResult} from '../components/card/VerifyResult.tsx'
import {NoteModal} from '../components/modal/NoteModal.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Input} from '../components/common/Input.tsx'
import {Button} from '../components/common/Button.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'

export function Certificates(){
    usePageTitle('Certificates');
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {verified , loading , error , savingId} = useSelector((state:RootState)=>state.certificate);
    const [code , setCode] = useState<string>('');
    const [codeError , setCodeError] = useState<string>('');
    const [isRevoking , setRevoking] = useState<boolean>(false);

    useEffect(()=>{
        return ()=>{
            dispatch(closeCertificate());
        };
    },[])

    async function handleFind(formElement:HTMLFormElement){
        const form = new FormData(formElement);
        try{
            const value = await codeSchema.validate(form.get('code'));
            setCodeError('');
            setCode(value);
            dispatch(fetchVerifiedCertificate(value));
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setCodeError(err.message);
                return;
            }
            throw err;
        }
    }

    async function handleRevoke(reason:string){
        try{
            await dispatch(revokeCertificate({code , reason , token})).unwrap();
            toast.success('certificate revoked');
            setRevoking(false);
            return '';
        }
        catch(err){
            return failLine('The certificate is not revoked' , err , 'Revoke');
        }
    }

    return(
        <section id="certificates" className="flex flex-col gap-[28px]">
            <PageHead title="Certificates" text="Look one up by its code. The student finds the code on the certificate."></PageHead>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleFind(event.currentTarget)}} className="flex flex-wrap items-start gap-[12px]">
                <div className="w-[40%] max-lg:w-[60%] max-sm:w-[100%]"><Input label="Certificate code" name="code" autoComplete="off" isRequired={true} error={codeError} onChange={()=>setCodeError('')}></Input></div>
                <div className="pt-[26px] max-sm:pt-[0px]"><Button label="Find" icon="fa-solid fa-magnifying-glass" type="submit" variant="btn-secondary" isLoading={loading}></Button></div>
            </form>
            {loading && <Loader kind="rows" count={2}></Loader>}
            {!loading && error!=='' && <ErrorState message={error}></ErrorState>}
            {!loading && verified &&
                <div className="w-[60%] max-lg:w-[100%] flex flex-col gap-[16px]">
                    <VerifyResult certificate={verified}></VerifyResult>
                    {verified.validity==='valid' && <div><Button label="Revoke certificate" icon="fa-solid fa-ban" variant="btn-danger" isLoading={savingId!==null} onClick={()=>setRevoking(true)}></Button></div>}
                </div>
            }
            {isRevoking && <NoteModal title="Revoke This Certificate?" text="Anyone who checks the code will see that it no longer counts. This cannot be undone. Say why:" label="Revoke" isHard={true} run={handleRevoke} onClose={()=>setRevoking(false)}></NoteModal>}
        </section>
    )
}
