import {useEffect , useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {addReview , deleteReview , editReview , fetchMyReview} from '../../store/asyncThunk/reviewThunk.ts'
import {reviewSchema} from '../../validation/courseSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {StarInput} from '../../components/common/StarInput.tsx'
import {Input} from '../../components/common/Input.tsx'
import {Button} from '../../components/common/Button.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {StudentStatusBadge} from '../../components/common/StudentStatusBadge.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {CoursePanelProps , ReviewErrors , ReviewField , ReviewValues} from '../../interfaces/types.ts'

const stateTexts : {[status:string]:string} = {
    pending:'Your review is being checked. It shows on the course page after that. You can write it again until then.',
    approved:'Your review is on the course page. A change is checked again first.',
    rejected:'Your review was not published. You can write it again.'
};

export function MyReview({courseId} : CoursePanelProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {mine , loading , error , saving} = useSelector((state:RootState)=>state.studentReview);
    const [errors , setErrors] = useState<ReviewErrors>({});
    const [isDeleting , setDeleting] = useState<boolean>(false);

    useEffect(()=>{
        const request = dispatch(fetchMyReview({id:courseId , token}));
        return ()=>{
            request.abort();
        };
    },[courseId , token])

    function clearError(field:ReviewField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: ReviewValues = await reviewSchema.validate(data , {abortEarly:false});
            setErrors({});
            if(mine){
                await dispatch(editReview({id:mine.id , rating:values.rating , body:values.body , token})).unwrap();
            }
            else{
                await dispatch(addReview({body:{courseId , rating:values.rating , body:values.body} , token})).unwrap();
            }
            toast.success('review sent, it shows after a check');
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            toast.error(typeof err==='string' ? err : 'could not send the review');
        }
    }

    async function handleDelete(){
        try{
            await dispatch(deleteReview({id:mine?.id ?? '' , token})).unwrap();
            toast.success('review deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the review');
        }
    }

    if(loading || error!==''){
        return <div className="flex flex-col gap-[28px]"><h1>Your Review</h1>{loading ? <Loader kind="panel"></Loader> : <FailNote message={`Your review did not load: ${error}.`} onRetry={()=>dispatch(fetchMyReview({id:courseId , token}))}></FailNote>}</div>
    }
    return(
        <div className="flex flex-col gap-[28px]">
            <div><h1>Your Review</h1><p className="mt-[4px]">{mine ? 'What you wrote about this course.' : 'Tell other students what this course is like.'}</p></div>
            {mine && <div className="flex flex-col items-start gap-[8px]"><StudentStatusBadge status={mine.status}></StudentStatusBadge><p className="body-text">{stateTexts[mine.status]}</p></div>}
            <form key={`${mine?.id}-${mine?.status}`} noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[20px]">
                <StarInput name="rating" defaultValue={mine?.rating ?? 0} error={errors.rating} onChange={()=>clearError('rating')}></StarInput>
                <Input label="Review" name="body" defaultValue={mine?.body ?? ''} placeholder="What helped you? What could be better?" isRequired={true} isTextarea={true} error={errors.body} onChange={()=>clearError('body')}></Input>
                <div className="flex justify-end">
                    <Button label={mine ? 'Send again' : 'Send review'} icon="fa-solid fa-paper-plane" type="submit" variant="btn btn-main" isLoading={saving}></Button>
                </div>
                {mine && <div><Button label="Delete review" icon="fa-solid fa-trash" variant="tap-link tap-link-error" onClick={()=>setDeleting(true)}></Button></div>}
            </form>
            {isDeleting && <ConfirmModal icon="fa-trash" title="Delete Your Review?" text="It disappears from the course page. You can write a new one later." label="Delete review" variant="btn btn-error" action={handleDelete} onClose={()=>setDeleting(false)}></ConfirmModal>}
        </div>
    )
}
