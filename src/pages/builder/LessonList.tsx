import {useState} from 'react'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {reorderLessons} from '../../store/asyncThunk/lessonThunk.ts'
import useAction from '../../hooks/UseAction.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {failLine} from '../../utils/failLine.ts'
import {formatLength , glue} from '../../utils/format.ts'
import {groupBySection} from '../../utils/sections.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {Badge} from '../../components/common/Badge.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import type {LessonListProps , LessonRowItem , MenuAction} from '../../interfaces/types.ts'

// the lessons by section , dragged or moved from the menu when the whole list is on screen
export function LessonList({courseId , rows , shown , canMove , onDelete} : LessonListProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const status = useSelector((state:RootState)=>state.course.detail?.status);
    const token = accessToken ?? '';
    // a teacher's new order of a live course waits for an admin
    const isWaiting = user?.role==='teacher' && (status==='approved' || status==='unpublished');
    const [draggedId , setDraggedId] = useState<string>('');
    const [overId , setOverId] = useState<string>('');
    const {busyId , failId , failText , runAction} = useAction();
    const listClass = useStillList(rows.length , rows.map((row)=>row.id).join());
    const editorPath = `/courses/${courseId}/lessons`;

    async function saveOrder(ids:string[]){
        try{
            await dispatch(reorderLessons({courseId , lessonIds:ids , token})).unwrap();
            toast.success(isWaiting ? 'new order saved, send it for approval when ready' : 'order saved');
            return '';
        }
        catch(err){
            return failLine('The new order is not saved' , err , 'Move up or Move down');
        }
    }

    function move(id:string , toIndex:number){
        const ids = rows.map((row)=>row.id);
        const fromIndex = ids.indexOf(id);
        if(fromIndex < 0 || toIndex < 0 || toIndex >= ids.length || toIndex===fromIndex){
            return;
        }
        ids.splice(fromIndex , 1);
        ids.splice(toIndex , 0 , id);
        runAction('order' , ()=>saveOrder(ids));
    }

    function handleDrop(id:string){
        setOverId('');
        move(draggedId , rows.findIndex((row)=>row.id===id));
    }

    function actionsOf(row:LessonRowItem , index:number){
        const actions: MenuAction[] = row.isNew ? [] : [{label:'Student questions' , icon:'fa-solid fa-comments' , onPick:()=>navigate(`${editorPath}/${row.id}?tab=questions`)}];
        if(canMove && index > 0){
            actions.push({label:'Move up' , icon:'fa-solid fa-arrow-up' , onPick:()=>move(row.id , index - 1)});
        }
        if(canMove && index < rows.length - 1){
            actions.push({label:'Move down' , icon:'fa-solid fa-arrow-down' , onPick:()=>move(row.id , index + 1)});
        }
        if(!row.isLive && row.change!=='will_delete'){
            actions.push({label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>onDelete(row.id)});
        }
        return actions;
    }

    return(
        <div className="flex flex-col gap-[20px]">
            {canMove && rows.length > 1 && busyId==='' && <p className="small-text max-lg:hidden">Drag a row, or use its More menu, to change the order.</p>}
            {busyId!=='' && <p className="small-text">Saving the new order…</p>}
            {failId!=='' && <FailNote message={failText}></FailNote>}
            {groupBySection(shown , (row)=>row.section).map((group)=>(
                <div key={group.key} className="flex flex-col gap-[14px]">
                    {group.name!=='' && <h3>{group.name}</h3>}
                    <div className={listClass}>
                        {group.items.map((row)=>{
                            const index = rows.findIndex((item)=>item.id===row.id);
                            const place = `lesson ${index + 1}`;
                            const path = row.isLive ? `/courses/${courseId}?tab=live` : `${editorPath}/${row.id}`;
                            return(
                                <div key={row.id} draggable={canMove && busyId===''} onDragStart={()=>setDraggedId(row.id)} onDragOver={(event)=>{if(canMove){event.preventDefault();setOverId(row.id)}}} onDrop={()=>handleDrop(row.id)} onDragEnd={()=>{setDraggedId('');setOverId('')}} className={`drag-row ${canMove ? 'cursor-grab' : ''} ${draggedId===row.id ? 'drag-source' : ''} ${overId===row.id && draggedId!==row.id ? (rows.findIndex((item)=>item.id===draggedId) < index ? 'drag-after' : 'drag-before') : ''}`}>
                                    <ContentRow icon={row.isLive ? 'fa-solid fa-video' : 'fa-solid fa-circle-play'} title={row.title} name={place} to={path} facts={[{icon:'fa-solid fa-list-ol' , text:glue(`Lesson ${index + 1}`)} , {icon:'fa-solid fa-clock' , text:row.isLive ? glue(`${row.minutes} min live`) : formatLength(row.seconds)}]} statuses={row.statuses} action={<LinkButton to={path} label={row.isLive ? 'Open live classes' : `Edit ${place}`} variant="btn-line"></LinkButton>} actions={actionsOf(row , index)}>
                                        {row.isDraft && <Badge label="Draft" icon="fa-solid fa-eye-slash" variant="badge-mustard"></Badge>}
                                        {!row.isRequired && <Badge label="Optional" icon="fa-solid fa-feather"></Badge>}
                                        {row.isFreePreview && <Badge label="Free preview" icon="fa-solid fa-eye" variant="badge-slate"></Badge>}
                                    </ContentRow>
                                </div>
                            )
                        })}
                    </div>
                </div>
            ))}
        </div>
    )
}
