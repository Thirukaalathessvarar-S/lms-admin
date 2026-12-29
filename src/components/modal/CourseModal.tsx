import {useEffect , useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveCourse} from '../../store/asyncThunk/courseThunk.ts'
import {fetchCategories} from '../../store/asyncThunk/categoryThunk.ts'
import {courseSchema} from '../../validation/courseSchema.ts'
import {collectErrors} from '../../utils/collectErrors.ts'
import {checkFiles , MAX_COVER_BYTES} from '../../utils/fileCheck.ts'
import {levelOptions} from '../../constants/menuProps.ts'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {Select} from '../common/Select.tsx'
import {SearchSelect} from '../common/SearchSelect.tsx'
import {Button} from '../common/Button.tsx'
import {FileInput} from '../common/FileInput.tsx'
import {CourseCover} from '../common/CourseCover.tsx'
import type {CourseErrors , CourseField , CourseModalProps , CourseValues} from '../../interfaces/types.ts'

const LONG_LIST = 15;

export function CourseModal({course , waiting , onClose} : CourseModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const saving = useSelector((state:RootState)=>state.course.saving);
    const {items:categories , loading:categoriesLoading} = useSelector((state:RootState)=>state.category);
    const start = {...course , ...Object.fromEntries(Object.entries(waiting ?? {}).filter((entry)=>entry[1]!==null))};
    const [errors , setErrors] = useState<CourseErrors>({});
    const [title , setTitle] = useState<string>(start.title ?? '');
    const [category , setCategory] = useState<string>(start.category ?? '');
    const [cover , setCover] = useState<string>(start.thumbnailUrl ?? '');
    const [coverFile , setCoverFile] = useState<File | null>(null);
    const [preview , setPreview] = useState<string>('');
    const [fileError , setFileError] = useState<string>('');
    const categoryOptions = categories.map((item)=>({value:item.name , label:item.name}));
    // an older course may spell its category with other capitals
    const listedCategory = categories.find((item)=>item.name.toLowerCase()===category.toLowerCase())?.name ?? '';
    const needsApproval = user?.role==='teacher' && (course?.status==='approved' || course?.status==='unpublished');

    useEffect(()=>{
        const request = dispatch(fetchCategories(accessToken ?? ''));
        return ()=>{
            request.abort();
        };
    },[])

    // frees the preview of a picture that was replaced or removed
    useEffect(()=>{
        return ()=>{
            URL.revokeObjectURL(preview);
        };
    },[preview])

    function handlePickFile(files:File[]){
        if(files.length===0){
            return;
        }
        const message = checkFiles(files , ['jpg' , 'png'] , MAX_COVER_BYTES);
        setFileError(message);
        if(message!==''){
            return;
        }
        setCoverFile(files[0]);
        setPreview(URL.createObjectURL(files[0]));
    }

    function handleRemoveFile(){
        setCoverFile(null);
        setPreview('');
    }

    function clearError(field:CourseField){
        setErrors((prev)=>({...prev , [field]:''}));
    }

    function handlePickCategory(name:string){
        setCategory(name);
        clearError('category');
    }

    async function handleSubmit(formElement:HTMLFormElement){
        const data = Object.fromEntries(new FormData(formElement));
        try{
            const values: CourseValues = await courseSchema.validate(data , {abortEarly:false});
            setErrors({});
            const thumbnailUrl = values.thumbnailUrl ?? '';
            const body = {title:values.title , description:values.description , category:values.category , level:values.level , price:values.price};
            const saved = await dispatch(saveCourse({id:course?.id , body:thumbnailUrl==='' && (!course || course.status!=='draft') ? body : {...body , thumbnailUrl} , coverFile , token:accessToken ?? ''})).unwrap();
            toast.success(saved.revisionId ? 'change saved, send it for approval when ready' : 'course saved');
            onClose();
            if(!course){
                navigate(`/courses/${saved.id}`);
            }
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setErrors(collectErrors(err));
                return;
            }
            const message = typeof err==='string' ? err : 'could not save the course';
            if(message.includes('title already')){
                setErrors({title:message});
                return;
            }
            toast.error(message);
        }
    }

    return(
        <Modal title={course ? 'Edit Course Details' : 'New Course'} isWide={true} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit(event.currentTarget)}} className="flex flex-col gap-[24px]">
                {needsApproval && <p className="label"><i className="fa-solid fa-circle-info"></i> Students see the change after an admin approves it.</p>}
                <div className="flex max-md:flex-col justify-between items-start gap-y-[20px]">
                    <div className="w-[60%] max-md:w-[100%] flex flex-col gap-[18px]">
                        <Input label="Title" name="title" defaultValue={title} isRequired={true} error={errors.title} onChange={(value)=>{setTitle(value);clearError('title')}}></Input>
                        <Input label="Description" name="description" defaultValue={start.description} isTextarea={true} isRequired={true} error={errors.description} onChange={()=>clearError('description')}></Input>
                        <div key={`category-${categories.length}`} className="flex flex-col gap-[8px]">
                            {categories.length > LONG_LIST ?
                                <SearchSelect label="Category" name="category" options={categoryOptions} defaultValue={listedCategory} isRequired={true} error={errors.category} onChange={handlePickCategory}></SearchSelect>
                                : <Select label="Category" name="category" options={categoryOptions} defaultValue={listedCategory} isRequired={true} error={errors.category} onChange={handlePickCategory}></Select>
                            }
                            {!categoriesLoading && categories.length===0 && <p className="small-text">No categories yet. An admin adds them on the Categories page.</p>}
                        </div>
                    </div>
                    <div className="w-[36%] max-md:w-[100%] flex flex-col gap-[18px]">
                        <CourseCover title={title || 'Course title'} category={category} url={preview || cover}></CourseCover>
                        <FileInput label="Cover picture, JPG or PNG up to 2 MB" accept=".jpg,.jpeg,.png" isDisabled={saving} error={fileError} onChange={handlePickFile}></FileInput>
                        {coverFile ?
                            <div className="flex justify-between items-center gap-[12px]"><p className="label wrap-anywhere">{coverFile.name} is uploaded when you save.</p><Button label="Remove" variant="btn-quiet" onClick={handleRemoveFile}></Button></div>
                            : <Input label="Or a cover picture link" name="thumbnailUrl" type="url" inputMode="url" defaultValue={cover} placeholder="https://" help="Leave both empty for the cover above." error={errors.thumbnailUrl} onChange={(value)=>{setCover(value);clearError('thumbnailUrl')}}></Input>
                        }
                        <div className="flex justify-between items-start">
                            <div className="w-[56%]"><Select label="Level" name="level" options={levelOptions} defaultValue={start.level} isRequired={true} error={errors.level} onChange={()=>clearError('level')}></Select></div>
                            <div className="w-[40%]"><Input label="Price in ₹" name="price" inputMode="decimal" defaultValue={start.price ?? 0} help="0 = free. Only shown, nobody pays now." isRequired={true} error={errors.price} onChange={()=>clearError('price')}></Input></div>
                        </div>
                    </div>
                </div>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label={course ? 'Save details' : 'Create course'} type="submit" isLoading={saving}></Button>
                </div>
            </form>
        </Modal>
    )
}
