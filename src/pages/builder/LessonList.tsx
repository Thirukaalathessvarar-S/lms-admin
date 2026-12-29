import {useState} from 'react'
import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {reorderLessons} from '../../store/asyncThunk/lessonThunk.ts'
import {groupBySection} from '../../utils/sections.ts'
import {formatLength} from '../../utils/format.ts'
import {ContentRow} from '../../components/card/ContentRow.tsx'
import {Badge} from '../../components/common/Badge.tsx'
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
    const [isMoving , setMoving] = useState<boolean>(false);
    const editorPath = `/courses/${courseId}/lessons`;

    async function move(id:string , toIndex:number){
        const ids = rows.map((row)=>row.id);
        const fromIndex = ids.indexOf(id);
        if(isMoving || fromIndex < 0 || toIndex < 0 || toIndex >= ids.length || toIndex===fromIndex){
            return;
        }
        ids.splice(fromIndex , 1);
        ids.splice(toIndex , 0 , id);
        setMoving(true);
        try{
            await dispatch(reorderLessons({courseId , lessonIds:ids , token})).unwrap();
            toast.success(isWaiting ? 'new order saved, send it for approval when ready' : 'order saved');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not save the order');
        }
        setMoving(false);
    }

    function actionsOf(row:LessonRowItem){
        const path = row.isLive ? `/courses/${courseId}?tab=live` : `${editorPath}/${row.id}`;
        const actions: MenuAction[] = [{label:row.isLive ? 'Open live classes' : 'Edit' , icon:'fa-solid fa-pen' , onPick:()=>navigate(path)}];
        if(!row.isNew){
            actions.push({label:'Student questions' , icon:'fa-solid fa-comments' , onPick:()=>navigate(`${editorPath}/${row.id}?tab=questions`)});
        }
        const index = rows.findIndex((item)=>item.id===row.id);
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
            {groupBySection(shown , (row)=>row.section).map((group)=>(
                <div key={group.key} className="flex flex-col gap-[10px]">
                    {group.name!=='' && <p className="eyebrow">{group.name}</p>}
                    {group.items.map((row)=>(
                        <div key={row.id} draggable={canMove} onDragStart={()=>setDraggedId(row.id)} onDragOver={(event)=>{if(canMove){event.preventDefault()}}} onDrop={()=>move(draggedId , rows.findIndex((item)=>item.id===row.id))} onDragEnd={()=>setDraggedId('')} className={`${canMove ? 'cursor-grab' : ''} ${draggedId===row.id ? 'drag-source' : ''}`}>
                            <ContentRow icon={row.isLive ? 'fa-solid fa-video' : 'fa-solid fa-circle-play'} title={row.title} to={row.isLive ? `/courses/${courseId}?tab=live` : `${editorPath}/${row.id}`} text={row.isLive ? `Live class · ${row.minutes} min` : `Video · ${formatLength(row.seconds)}`} statuses={row.statuses} actions={actionsOf(row)}>
                                {row.isDraft && <Badge label="Draft" icon="fa-solid fa-eye-slash" variant="badge-mustard"></Badge>}
                                {!row.isRequired && <Badge label="Optional" icon="fa-solid fa-feather"></Badge>}
                                {row.isFreePreview && <Badge label="Free preview" icon="fa-solid fa-eye" variant="badge-slate"></Badge>}
                            </ContentRow>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    )
}
