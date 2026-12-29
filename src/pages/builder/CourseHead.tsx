import {useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {setCourseStatus} from '../../store/asyncThunk/courseThunk.ts'
import {setRevisionStatus} from '../../store/asyncThunk/reviewThunk.ts'
import {formatPrice , levelWord} from '../../utils/format.ts'
import {useNavigate} from 'react-router'
import {hasRole} from '../../utils/roles.ts'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import {Button} from '../../components/common/Button.tsx'
import {CourseCover} from '../../components/common/CourseCover.tsx'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {CourseModal} from '../../components/modal/CourseModal.tsx'
import {NoteModal} from '../../components/modal/NoteModal.tsx'
import type {CourseAction , CourseHeadProps , MenuAction} from '../../interfaces/types.ts'

const doneMessages : {[action:string]:string} = {submit:'sent, an admin looks at it next' , publish:'sent for review' , unpublish:'course unpublished' , approve:'course is live' , reject:'note sent to the teacher' , 'request-changes':'note sent to the teacher'};

export function CourseHead({course , revision} : CourseHeadProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const isBusy = useSelector((state:RootState)=>state.course.savingId===course.id || (revision!==null && state.revision.savingId===revision.id));
    const [openModal , setOpenModal] = useState<'edit' | 'unpublish' | 'reject' | 'request-changes' | ''>('');
    const navigate = useNavigate();
    const isAdmin = hasRole(user?.role , 'admin');
    const isOpenForEdit = ['draft' , 'rejected' , 'changes_requested'].includes(course.status);
    const canSend = revision!==null && ['draft' , 'rejected' , 'changes_requested'].includes(revision.status);
    const note = course.status!=='approved' ? course.reviewNote : null;
    const actions: MenuAction[] = [{label:'Edit details' , icon:'fa-solid fa-pen' , onPick:()=>setOpenModal('edit')}];
    if(course.status==='approved'){
        actions.push({label:'See it as a student' , icon:'fa-solid fa-arrow-up-right-from-square' , onPick:()=>navigate(`/course-page/${course.slug}`)} , {label:'Unpublish' , icon:'fa-solid fa-eye-slash' , onPick:()=>setOpenModal('unpublish')});
    }
    if(course.status==='pending' && isAdmin){
        actions.push({label:'Ask for changes' , icon:'fa-solid fa-comment-dots' , onPick:()=>setOpenModal('request-changes')} , {label:'Reject' , icon:'fa-solid fa-circle-xmark' , onPick:()=>setOpenModal('reject')});
    }

    async function handleStatus(action:CourseAction , reviewNote?:string){
        try{
            await dispatch(setCourseStatus({id:course.id , action , reviewNote , token:accessToken ?? ''})).unwrap();
            // a teacher publishing again goes to review , an admin makes it live at once
            toast.success(action==='publish' && isAdmin ? 'the course is live again' : doneMessages[action]);
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not change the course');
        }
    }

    async function handleSendChanges(){
        try{
            await dispatch(setRevisionStatus({id:revision?.id ?? '' , action:'submit' , token:accessToken ?? ''})).unwrap();
            toast.success('changes sent, an admin looks at them next');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not send the changes');
        }
    }

    return(
        <section id="course-head" className="flex flex-col gap-[16px]">
            <Breadcrumb links={[{to:'/courses' , label:'Courses'}]} current={course.title}></Breadcrumb>
            <div className="flex max-md:flex-col justify-between items-center max-md:items-start gap-[20px]">
                <div className="w-[70%] max-md:w-[100%] flex items-center gap-[20px]">
                    <div className="w-[24%] max-sm:hidden"><CourseCover title={course.title} category={course.category} url={course.thumbnailUrl} isPlain={true}></CourseCover></div>
                    <div className="w-[72%] max-sm:w-[100%] flex flex-col items-start gap-[8px]">
                        <h1>{course.title}</h1>
                        <p className="small-text">{course.category} · {levelWord(course.level)} · {formatPrice(course.price)}</p>
                        <StatusBadge status={course.status}></StatusBadge>
                    </div>
                </div>
                <div className="flex items-center gap-[8px]">
                    {isOpenForEdit && <Button label="Send for approval" icon="fa-solid fa-paper-plane" isLoading={isBusy} onClick={()=>handleStatus('submit')}></Button>}
                    {course.status==='pending' && isAdmin && <Button label="Approve" icon="fa-solid fa-check" isLoading={isBusy} onClick={()=>handleStatus('approve')}></Button>}
                    {course.status==='unpublished' && <Button label="Publish again" icon="fa-solid fa-eye" isLoading={isBusy} onClick={()=>handleStatus('publish')}></Button>}
                    {course.status==='approved' && canSend && !isAdmin && <Button label="Send changes" icon="fa-solid fa-paper-plane" isLoading={isBusy} onClick={handleSendChanges}></Button>}
                    <RowMenu title="More actions" actions={actions}></RowMenu>
                </div>
            </div>
            {note && <div className="fact-panel fact-panel-row"><span className="icon-box"><i className="fa-solid fa-comment-dots"></i></span><div className="w-[88%]"><p className="label">Note from the admin</p><p className="wrap-anywhere whitespace-pre-line">{note}</p></div></div>}
            {openModal==='edit' && <CourseModal course={course} waiting={revision?.course} onClose={()=>setOpenModal('')}></CourseModal>}
            {openModal==='unpublish' && <ConfirmModal icon="fa-eye-slash" title="Unpublish This Course?" text="New students cannot find or join it any more. Students who already joined keep their access. You can publish it again later." label="Unpublish" variant="btn-danger" action={()=>handleStatus('unpublish')} onClose={()=>setOpenModal('')}></ConfirmModal>}
            {openModal==='reject' && <NoteModal title="Reject This Course?" text="The teacher reads this note, so say why." label="Reject" action={(message)=>handleStatus('reject' , message)} onClose={()=>setOpenModal('')}></NoteModal>}
            {openModal==='request-changes' && <NoteModal title="Ask for Changes" text="The teacher reads this note, so say what has to change." label="Send note" action={(message)=>handleStatus('request-changes' , message)} onClose={()=>setOpenModal('')}></NoteModal>}
        </section>
    )
}
