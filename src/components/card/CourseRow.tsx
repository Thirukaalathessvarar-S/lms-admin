import {useState} from 'react'
import toast from 'react-hot-toast'
import {Link , useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {deleteCourse , setCourseStatus} from '../../store/asyncThunk/courseThunk.ts'
import {formatDate , formatPrice} from '../../utils/format.ts'
import {hasRole} from '../../utils/roles.ts'
import {CourseCover} from '../common/CourseCover.tsx'
import {Rating} from '../common/Rating.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import {ConfirmModal} from '../modal/ConfirmModal.tsx'
import {CourseModal} from '../modal/CourseModal.tsx'
import type {CourseRowProps , MenuAction} from '../../interfaces/types.ts'

export function CourseRow({course} : CourseRowProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const [openModal , setOpenModal] = useState<'edit' | 'delete' | 'unpublish' | ''>('');
    const canEdit = course.teacherId===user?.id || hasRole(user?.role , 'admin');
    const actions: MenuAction[] = [{label:'Open' , icon:'fa-solid fa-folder-open' , onPick:()=>navigate(`/courses/${course.id}`)}];
    if(canEdit){
        actions.push({label:'Edit details' , icon:'fa-solid fa-pen' , onPick:()=>setOpenModal('edit')});
    }
    if(canEdit && course.status==='approved'){
        actions.push({label:'Unpublish' , icon:'fa-solid fa-eye-slash' , onPick:()=>setOpenModal('unpublish')});
    }
    if(canEdit){
        actions.push({label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>setOpenModal('delete')});
    }

    async function handleUnpublish(){
        try{
            await dispatch(setCourseStatus({id:course.id , action:'unpublish' , token:accessToken ?? ''})).unwrap();
            toast.success('course unpublished');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not unpublish the course');
        }
    }

    async function handleDelete(){
        try{
            await dispatch(deleteCourse({id:course.id , token:accessToken ?? ''})).unwrap();
            toast.success('course deleted');
        }
        catch(err){
            const message = typeof err==='string' ? err : 'could not delete the course';
            toast.error(message);
            // students keep what they joined , so the api only allows hiding it
            if(message.includes('Unpublish') && course.status==='approved'){
                setOpenModal('unpublish');
            }
        }
    }

    return(
        <div className="data-row">
            <div className="data-cell w-[37%] flex items-center gap-[14px]">
                <div className="w-[26%] max-sm:w-[32%]"><CourseCover title={course.title} category={course.category} url={course.thumbnailUrl} isPlain={true}></CourseCover></div>
                <div className="w-[70%] max-sm:w-[64%]"><Link to={`/courses/${course.id}`} className="card-title link">{course.title}</Link><p className="small-text truncate">{course.category}</p></div>
            </div>
            <div className="data-cell w-[10%]"><p className="label">{formatPrice(course.price)}</p></div>
            <div className="data-cell w-[14%]"><Rating average={course.ratingAverage} count={course.ratingCount}></Rating></div>
            <div className="data-cell w-[11%]"><p className="small-text">{formatDate(course.createdAt)}</p></div>
            <div className="data-cell w-[17%]"><StatusBadge status={course.status}></StatusBadge></div>
            <div className="data-menu"><RowMenu title={`Actions for ${course.title}`} actions={actions}></RowMenu></div>
            {openModal==='edit' && <CourseModal course={course} onClose={()=>setOpenModal('')}></CourseModal>}
            {openModal==='delete' && <ConfirmModal icon="fa-trash" title="Delete This Course?" text={`"${course.title}" and everything in it goes away. This cannot be undone.`} label="Delete course" variant="btn-danger" action={handleDelete} onClose={()=>setOpenModal('')}></ConfirmModal>}
            {openModal==='unpublish' && <ConfirmModal icon="fa-eye-slash" title="Unpublish This Course?" text="New students cannot find or join it any more. Students who already joined keep their access. You can publish it again later." label="Unpublish" variant="btn-danger" action={handleUnpublish} onClose={()=>setOpenModal('')}></ConfirmModal>}
        </div>
    )
}
