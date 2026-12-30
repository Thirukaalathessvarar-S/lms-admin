import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {cancelLiveClass , deleteLiveClass , fetchDeletedLiveClasses , fetchLessons , restoreLiveClass} from '../../store/asyncThunk/lessonThunk.ts'
import {classEnd , formatDateTime , isPast} from '../../utils/format.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {DeletedList} from '../../components/card/DeletedList.tsx'
import {Badge} from '../../components/common/Badge.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {SectionHead} from '../../components/common/SectionHead.tsx'
import {FilterSelect} from '../../components/common/FilterSelect.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {ErrorState} from '../../components/common/ErrorState.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {LiveClassModal} from '../../components/modal/LiveClassModal.tsx'
import type {CourseTabProps , Lesson , MenuAction} from '../../interfaces/types.ts'

export function LiveTab({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , deleted , loading , error , savingId} = useSelector((state:RootState)=>state.lesson);
    const [view , setView] = useState<string>('upcoming');
    const [picked , setPicked] = useState<Lesson | null>(null);
    const [openModal , setOpenModal] = useState<'edit' | 'cancel' | 'delete' | ''>('');
    const classes = items.filter((lesson)=>lesson.type==='live').sort((a , b)=>String(a.startsAt).localeCompare(String(b.startsAt)));
    const upcoming = classes.filter((lesson)=>!lesson.cancelledAt && !isPast(classEnd(lesson)));
    const past = classes.filter((lesson)=>!lesson.cancelledAt && isPast(classEnd(lesson)));
    const cancelled = classes.filter((lesson)=>!!lesson.cancelledAt);
    const shown = view==='past' ? past : view==='cancelled' ? cancelled : upcoming;
    const nextOrder = Math.max(0 , ...items.map((lesson)=>lesson.order)) + 1;

    useEffect(()=>{
        const request = dispatch(fetchDeletedLiveClasses({id:course.id , token}));
        return ()=>{
            request.abort();
        };
    },[course.id , token])

    function handleOpen(modal:'edit' | 'cancel' | 'delete' , lesson:Lesson | null){
        setPicked(lesson);
        setOpenModal(modal);
    }

    function rowActions(lesson:Lesson){
        const actions: MenuAction[] = [{label:view==='past' ? 'Add recording or edit' : 'Edit' , icon:'fa-solid fa-pen' , onPick:()=>handleOpen('edit' , lesson)}];
        if(view==='upcoming'){
            actions.push({label:'Cancel class' , icon:'fa-solid fa-ban' , onPick:()=>handleOpen('cancel' , lesson)});
        }
        return [...actions , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>handleOpen('delete' , lesson)}];
    }

    async function handleCancel(){
        try{
            await dispatch(cancelLiveClass({id:picked?.id ?? '' , courseId:course.id , token})).unwrap();
            toast.success('class cancelled, students get a message');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not cancel the class');
        }
    }

    async function handleDelete(){
        try{
            await dispatch(deleteLiveClass({id:picked?.id ?? '' , courseId:course.id , token})).unwrap();
            toast.success('class deleted, you can restore it');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the class');
        }
    }

    async function handleRestore(id:string){
        try{
            await dispatch(restoreLiveClass({id , courseId:course.id , token})).unwrap();
            toast.success('class restored');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not restore the class');
        }
    }

    return(
        <section id="live-classes" className="flex flex-col gap-[20px]">
            <SectionHead title="Live Classes" text="A meeting link and a time. Changes here are live at once."><Button label="Add live class" icon="fa-solid fa-plus" variant="btn-add" onClick={()=>handleOpen('edit' , null)}></Button></SectionHead>
            {classes.length + deleted.length > 0 && <div className="ml-auto"><FilterSelect items={[{id:'upcoming' , label:'Upcoming' , count:upcoming.length} , {id:'past' , label:'Past' , count:past.length} , {id:'cancelled' , label:'Cancelled' , count:cancelled.length} , {id:'deleted' , label:'Deleted' , count:deleted.length}]} activeId={view} onPick={setView}></FilterSelect></div>}
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchLessons({id:course.id , token}))}></ErrorState>}
            {view==='deleted' && <DeletedList items={deleted} waitingIds={[]} savingId={savingId} onRestore={handleRestore}></DeletedList>}
            {view!=='deleted' && !loading && error==='' && shown.length===0 && <EmptyState icon="fa-solid fa-video" title={view==='upcoming' ? 'No Class Planned' : 'Nothing Here'} text={view==='upcoming' ? 'Live classes you add show up here.' : 'Pick another filter to see the other classes.'}></EmptyState>}
            {view!=='deleted' && !loading && shown.length > 0 &&
                <div className="flex flex-col gap-[10px]">
                    {shown.map((lesson)=>(
                        <ContentRow key={lesson.id} icon="fa-solid fa-video" title={lesson.title} text={`${formatDateTime(lesson.startsAt)} · ${lesson.durationMinutes} min`} statuses={lesson.cancelledAt ? ['cancelled'] : []} actions={rowActions(lesson)}>
                            {view==='upcoming' && lesson.meetingUrl && <LinkButton to={lesson.meetingUrl} label="Start the class" icon="fa-solid fa-video" variant="btn btn-small" isOutside={true}></LinkButton>}
                            {view==='past' && <Badge label={lesson.recordingUrl ? 'Recording added' : 'No recording yet'} icon={lesson.recordingUrl ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'} variant={lesson.recordingUrl ? 'badge-green' : 'badge-mustard'}></Badge>}
                        </ContentRow>
                    ))}
                </div>
            }
            {openModal==='edit' && <LiveClassModal courseId={course.id} lesson={picked} nextOrder={nextOrder} onClose={()=>setOpenModal('')}></LiveClassModal>}
            {openModal==='cancel' && <ConfirmModal icon="fa-ban" title="Cancel This Class?" text="Every student of the course gets a message. This cannot be undone." label="Cancel class" variant="btn-danger" action={handleCancel} onClose={()=>setOpenModal('')}></ConfirmModal>}
            {openModal==='delete' && <ConfirmModal icon="fa-trash" title="Delete This Class?" text="It leaves the course. You can restore it from the Deleted list." label="Delete class" variant="btn-danger" action={handleDelete} onClose={()=>setOpenModal('')}></ConfirmModal>}
        </section>
    )
}
