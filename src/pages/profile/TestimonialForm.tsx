import {useEffect , useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchMyTestimonial , removeTestimonial , saveTestimonial} from '../../store/asyncThunk/testimonialThunk.ts'
import {testimonialSchema} from '../../validation/testimonialSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {Input} from '../../components/common/Input.tsx'
import {Button} from '../../components/common/Button.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorText} from '../../components/common/ErrorText.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {StudentStatusBadge} from '../../components/common/StudentStatusBadge.tsx'
import {CheckOption} from '../../components/button/CheckOption.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {TestimonialBody , TestimonialErrors} from '../../interfaces/types.ts'

const stateTexts : {[status:string]:string} = {
    pending:'Your testimonial is being checked. It shows on the website after that.',
    approved:'Your testimonial is on the website. A change is checked again first.',
    rejected:'Your testimonial was not published. You can write it again.'
};

export function TestimonialForm(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {mine , canWrite , loading , error , saving} = useSelector((state:RootState)=>state.studentTestimonial);
    const [errors , setErrors] = useState<TestimonialErrors>({});
    const [isDeleting , setDeleting] = useState<boolean>(false);

    useEffect(()=>{
        const request = dispatch(fetchMyTestimonial(token));
        return ()=>{
            request.abort();
        };
    },[token])

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: TestimonialBody = await testimonialSchema.validate(data , {abortEarly:false});
            setErrors({});
            await dispatch(saveTestimonial({body:values , isNew:!mine , token})).unwrap();
            toast.success('testimonial sent, it shows after a check');
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not send the testimonial');
        }
    }

    async function handleDelete(){
        try{
            await dispatch(removeTestimonial(token)).unwrap();
            toast.success('testimonial deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the testimonial');
        }
    }

    function renderContent(){
        if(loading){
            return <Loader kind="panel"></Loader>
        }
        if(error!==''){
            return <ErrorState message={error} onRetry={()=>dispatch(fetchMyTestimonial(token))}></ErrorState>
        }
        if(!mine && !canWrite){
            return <p>Join a course to write one.</p>
        }
        return(
            <>
                {mine && <div className="fact-panel"><div><StudentStatusBadge status={mine.status}></StudentStatusBadge></div><p>{stateTexts[mine.status]}</p></div>}
                {/* a new key empties the box , so the consent is given again each time */}
                <form key={`${mine?.id}-${mine?.consentedAt}`} noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[20px]">
                    <Input label="Testimonial" name="body" defaultValue={mine?.body ?? ''} help="20 to 500 letters" isRequired={true} isTextarea={true} error={errors.body} onChange={()=>setErrors((prev)=>({...prev , body:''}))}></Input>
                    <div>
                        <CheckOption label="I agree that my testimonial and name can be shown on the website. *" name="hasConsent"></CheckOption>
                        <ErrorText message={errors.hasConsent}></ErrorText>
                    </div>
                    <div className="flex flex-wrap justify-end gap-[12px]">
                        {mine && <Button label="Delete testimonial" icon="fa-solid fa-trash" variant="btn-quiet" onClick={()=>setDeleting(true)}></Button>}
                        <Button label={mine ? 'Send again' : 'Send testimonial'} type="submit" isLoading={saving}></Button>
                    </div>
                </form>
            </>
        )
    }

    return(
        <section id="testimonial" className="flex flex-col gap-[24px]">
            <h2>Your Testimonial</h2>
            {renderContent()}
            {isDeleting && <ConfirmModal icon="fa-trash" title="Delete Your Testimonial?" text="It disappears from the website. You can write a new one later." label="Delete" variant="btn-danger" action={handleDelete} onClose={()=>setDeleting(false)}></ConfirmModal>}
        </section>
    )
}
