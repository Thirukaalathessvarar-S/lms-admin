import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteCourse , setCourseStatus} from '../../store/asyncThunk/courseThunk.ts'
import {failLine} from '../../utils/failLine.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {CourseModal} from '../../components/modal/CourseModal.tsx'
import type {CourseAskProps} from '../../interfaces/types.ts'

// the dialogs of the course list , one at a time
export function CourseAsk({ask , course , onAsk , onClose} : CourseAskProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';

    async function handleUnpublish(){
        try{
            await dispatch(setCourseStatus({id:course?.id ?? '' , action:'unpublish' , token})).unwrap();
            toast.success(`course unpublished: ${shortTitle(course?.title ?? '')}`);
            onClose();
            return '';
        }
        catch(err){
            return failLine('The course is still live' , err , 'Unpublish');
        }
    }

    async function handleDelete(){
        try{
            await dispatch(deleteCourse({id:course?.id ?? '' , token})).unwrap();
            toast.success(`course deleted: ${shortTitle(course?.title ?? '')}`);
            onClose();
            return '';
        }
        catch(err){
            // students keep what they joined , so the api only allows hiding it
            if(typeof err==='string' && err.includes('Unpublish') && course?.status==='approved'){
                onAsk('unpublish' , course.id , true);
                return '';
            }
            return failLine('The course is not deleted' , err , 'Delete course');
        }
    }

    if(ask==='new-course'){
        return <CourseModal course={null} onClose={onClose}></CourseModal>
    }
    if(!course){
        return null;
    }
    if(ask==='edit'){
        return <CourseModal course={course} onClose={onClose}></CourseModal>
    }
    if(ask==='delete'){
        return <ConfirmModal key="delete" icon="fa-trash" title="Delete This Course?" text={`"${course.title}" and everything in it goes away. This cannot be undone.`} label="Delete course" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDelete} onClose={onClose}></ConfirmModal>
    }
    if(ask==='unpublish'){
        return <ConfirmModal key="unpublish" icon="fa-eye-slash" title="Unpublish This Course?" text={`New students cannot find or join "${course.title}" any more. Students who already joined keep their access. You can publish it again later.`} label="Unpublish" actionIcon="fa-solid fa-eye-slash" run={handleUnpublish} onClose={onClose}></ConfirmModal>
    }
    return null;
}
