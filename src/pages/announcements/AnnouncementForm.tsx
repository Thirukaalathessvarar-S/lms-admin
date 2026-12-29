import {useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchRecipientCount , sendAnnouncement} from '../../store/asyncThunk/announcementThunk.ts'
import {announcementSchema} from '../../validation/announcementSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {audienceOptions} from '../../constants/menuProps.ts'
import {Input} from '../../components/common/Input.tsx'
import {Select} from '../../components/common/Select.tsx'
import {Button} from '../../components/common/Button.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {AnnouncementBody , AnnouncementDraft , AnnouncementErrors} from '../../interfaces/types.ts'

export function AnnouncementForm(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {busy , sentCount} = useSelector((state:RootState)=>state.announcement);
    const [errors , setErrors] = useState<AnnouncementErrors>({});
    const [draft , setDraft] = useState<AnnouncementDraft | null>(null);

    function clearError(field:'title' | 'message' | 'audience'){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    // the number is asked first , so the admin knows how many get it
    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const body: AnnouncementBody = await announcementSchema.validate(data , {abortEarly:false});
            setErrors({});
            const recipientCount = await dispatch(fetchRecipientCount({audience:body.audience , token})).unwrap();
            if(recipientCount===0){
                toast.error('Nobody would receive this');
                return;
            }
            setDraft({body , recipientCount});
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not count who would get it');
        }
    }

    async function handleSend(body:AnnouncementBody){
        try{
            await dispatch(sendAnnouncement({body , token})).unwrap();
            toast.success('announcement sent');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not send the announcement');
        }
    }

    return(
        <section id="new-announcement" className="flex flex-col gap-[16px]">
            {/* a new key empties the form after each send */}
            <form key={sentCount} noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[18px]">
                <div className="flex max-sm:flex-col justify-between gap-y-[18px]">
                    <div className="w-[62%] max-sm:w-[100%]"><Input label="Title" name="title" autoComplete="off" isRequired={true} error={errors.title} onChange={()=>clearError('title')}></Input></div>
                    <div className="w-[34%] max-sm:w-[100%]"><Select label="Send to" name="audience" options={audienceOptions} isRequired={true} error={errors.audience} onChange={()=>clearError('audience')}></Select></div>
                </div>
                <Input label="Message" name="message" isRequired={true} isTextarea={true} help="10 to 1000 letters" error={errors.message} onChange={()=>clearError('message')}></Input>
                <div className="flex flex-wrap justify-between items-center gap-[12px]">
                    <p className="small-text">Emails go out in groups. A large group can take an hour or more.</p>
                    <Button label="Send" icon="fa-solid fa-paper-plane" type="submit" isLoading={busy}></Button>
                </div>
            </form>
            {draft && <ConfirmModal icon="fa-bullhorn" title="Send This Announcement?" text={`${draft.recipientCount} ${draft.recipientCount===1 ? 'person gets' : 'people get'} this in the app and by email. It cannot be taken back.`} label="Send now" action={()=>handleSend(draft.body)} onClose={()=>setDraft(null)}></ConfirmModal>}
        </section>
    )
}
