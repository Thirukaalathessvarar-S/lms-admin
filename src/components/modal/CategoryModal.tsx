import {useEffect , useState} from 'react'
import * as yup from 'yup'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveCategory} from '../../store/asyncThunk/categoryThunk.ts'
import {categorySchema} from '../../validation/courseSchema.ts'
import {checkFiles , MAX_COVER_BYTES} from '../../utils/fileCheck.ts'
import {Modal} from './Modal.tsx'
import {Input} from '../common/Input.tsx'
import {Button} from '../common/Button.tsx'
import {FileInput} from '../common/FileInput.tsx'
import {CourseCover} from '../common/CourseCover.tsx'
import type {CategoryModalProps , CategoryValues} from '../../interfaces/types.ts'

export function CategoryModal({category , onClose} : CategoryModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saving = useSelector((state:RootState)=>state.category.saving);
    const [name , setName] = useState<string>(category?.name ?? '');
    const [nameError , setNameError] = useState<string>('');
    const [coverFile , setCoverFile] = useState<File | null>(null);
    const [preview , setPreview] = useState<string>('');
    const [fileError , setFileError] = useState<string>('');

    // frees the preview of a picture that was replaced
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

    async function handleSubmit(){
        if(category && !coverFile){
            setFileError('Pick a picture first');
            return;
        }
        try{
            const values: CategoryValues = await categorySchema.validate({name});
            await dispatch(saveCategory({id:category?.id , name:values.name , coverFile , token})).unwrap();
            toast.success(category ? 'cover saved' : 'category added');
            onClose();
        }
        catch(err){
            if(err instanceof yup.ValidationError){
                setNameError(err.message);
                return;
            }
            const message = typeof err==='string' ? err : 'could not save the category';
            if(message.includes('already exists')){
                setNameError(message);
                return;
            }
            toast.error(message);
        }
    }

    return(
        <Modal title={category ? `Cover of ${category.name}` : 'New Category'} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSubmit()}} className="flex flex-col gap-[18px]">
                {!category && <Input label="Category name" name="name" placeholder="Programming" isRequired={true} error={nameError} onChange={(value)=>{setName(value);setNameError('')}}></Input>}
                <div className="category-cover w-[48%] mx-auto max-sm:w-[72%]"><CourseCover title={name || 'Category'} category={name} url={preview || (category?.coverUrl ?? '')} isPlain={true}></CourseCover></div>
                <FileInput label="Cover picture, JPG or PNG up to 2 MB" accept=".jpg,.jpeg,.png" isDisabled={saving} error={fileError} onChange={handlePickFile}></FileInput>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label={category ? 'Save cover' : 'Add category'} type="submit" isLoading={saving}></Button>
                </div>
            </form>
        </Modal>
    )
}
