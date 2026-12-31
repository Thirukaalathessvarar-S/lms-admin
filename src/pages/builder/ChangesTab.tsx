import {useEffect} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchAssignments , fetchDeletedAssignments} from '../../store/asyncThunk/assignmentThunk.ts'
import {fetchDeletedExams , fetchExams} from '../../store/asyncThunk/examThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {hasRole} from '../../utils/roles.ts'
import {ChangeCard} from '../../components/card/ChangeCard.tsx'
import {Button} from '../../components/common/Button.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {ChangesAsk} from './ChangesAsk.tsx'
import type {ChangesTabProps , RevisionItem} from '../../interfaces/types.ts'

export function ChangesTab({course , revision} : ChangesTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const lessons = useSelector((state:RootState)=>state.lesson.items);
    const assignment = useSelector((state:RootState)=>state.assignment);
    const exam = useSelector((state:RootState)=>state.exam);
    const token = accessToken ?? '';
    const isPending = revision.status==='pending';
    const canJudge = isPending && hasRole(user?.role , 'admin');
    // on a live course the head of the page has this button
    const canSendHere = !isPending && course.status!=='approved';
    const courseContent = Object.fromEntries(Object.entries(revision.course).filter((entry)=>entry[1]!==null));
    const allowed = canJudge ? ['approve-changes' , 'reject-changes' , 'note-changes'] : isPending ? [] : ['discard' , 'send'];
    const {ask , openAsk , closeAsk} = useAsk(true , (name)=>headAsks.includes(name) || allowed.includes(name));
    const groups = [
        {icon:'fa-solid fa-circle-play' , word:'Lesson' , items:revision.lessons , live:lessons},
        {icon:'fa-solid fa-circle-question' , word:'Quiz' , items:revision.quizzes , live:[]},
        {icon:'fa-solid fa-file-pen' , word:'Assignment' , items:revision.assignments , live:[...assignment.items , ...assignment.deleted]},
        {icon:'fa-solid fa-graduation-cap' , word:'Exam' , items:revision.exams , live:[...exam.items , ...exam.deleted]}
    ];

    useEffect(()=>{
        const query = {id:course.id , token};
        const requests = [dispatch(fetchAssignments(query)) , dispatch(fetchDeletedAssignments(query)) , dispatch(fetchExams(query)) , dispatch(fetchDeletedExams(query))];
        return ()=>{
            requests.forEach((request)=>request.abort());
        };
    },[course.id , token])

    function itemStatus(item:RevisionItem){
        if(item.action==='delete'){
            return 'will_delete';
        }
        if(item.action==='restore'){
            return 'will_restore';
        }
        return item.isNew ? 'new_waiting' : 'change_waiting';
    }

    return(
        <section id="changes" className="flex flex-col gap-[24px]">
            <ListHead title="Changes" text="Students still see the old version until an admin approves this.">
                <div className="btn-group">
                    <StatusBadge status={revision.status}></StatusBadge>
                    {canJudge && <Button label="Approve changes" icon="fa-solid fa-check" onClick={()=>openAsk('approve-changes')}></Button>}
                    {canJudge && <RowMenu title="More for these changes" label="More for these changes" actions={[{label:'Ask for changes' , icon:'fa-solid fa-comment-dots' , onPick:()=>openAsk('note-changes')} , {label:'Reject' , icon:'fa-solid fa-circle-xmark' , onPick:()=>openAsk('reject-changes')}]}></RowMenu>}
                    {canSendHere && <Button label="Send changes" icon="fa-solid fa-paper-plane" variant="btn-line" onClick={()=>openAsk('send')}></Button>}
                </div>
            </ListHead>
            {revision.reviewNote && !isPending && <div className="flex items-start gap-[14px]"><span className="icon-box"><i className="fa-solid fa-comment-dots"></i></span><div className="flex-1"><p className="label">Note from the admin</p><p className="wrap-anywhere whitespace-pre-line">{revision.reviewNote}</p></div></div>}
            {Object.keys(courseContent).length > 0 && <ChangeCard icon="fa-solid fa-book-open" title="Course details" status="change_waiting" live={{...course}} content={courseContent}></ChangeCard>}
            {groups.map((group)=>group.items.map((item)=>{
                const live = group.live.find((row)=>row.id===item.id);
                return <ChangeCard key={item.id} icon={group.icon} title={`${group.word}: ${item.content.title ?? live?.title ?? 'saved item'}`} status={itemStatus(item)} live={item.isNew ? null : {...live}} content={item.content}></ChangeCard>
            }))}
            {!isPending && <div><Button label="Discard changes" icon="fa-solid fa-trash" variant="tap-link tap-link-error" onClick={()=>openAsk('discard')}></Button></div>}
            <ChangesAsk ask={ask} course={course} revision={revision} onClose={closeAsk}></ChangesAsk>
        </section>
    )
}
