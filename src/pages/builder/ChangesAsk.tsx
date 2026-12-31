import toast from 'react-hot-toast'
import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchCourse} from '../../store/asyncThunk/courseThunk.ts'
import {fetchLessons} from '../../store/asyncThunk/lessonThunk.ts'
import {discardRevision , fetchCourseRevision , setRevisionStatus} from '../../store/asyncThunk/reviewThunk.ts'
import {failLine} from '../../utils/failLine.ts'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {NoteModal} from '../../components/modal/NoteModal.tsx'
import type {CourseHeadAskProps} from '../../interfaces/types.ts'

const doneWords : {[action:string]:string} = {submit:'changes sent, an admin looks at them next' , approve:'the changes are live' , reject:'note sent to the teacher' , 'request-changes':'note sent to the teacher'};

// the decisions about the open changes , one dialog at a time
export function ChangesAsk({ask , course , revision , onClose} : CourseHeadAskProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const revisionId = revision?.id ?? '';

    // the changes tab goes away with its changes , so the page lands on the lessons
    function leaveTab(){
        navigate(`/courses/${course.id}?tab=lessons` , {replace:true});
    }

    async function handleDecide(action:'submit' | 'approve' | 'reject' | 'request-changes' , what:string , label:string , reviewNote?:string){
        try{
            await dispatch(setRevisionStatus({id:revisionId , action , reviewNote , token})).unwrap();
            toast.success(doneWords[action]);
            if(action==='approve'){
                leaveTab();
            }
            else{
                onClose();
            }
            dispatch(fetchCourse({id:course.id , token}));
            dispatch(fetchLessons({id:course.id , token}));
            dispatch(fetchCourseRevision({id:course.id , token , isMissingFine:true}));
            return '';
        }
        catch(err){
            return failLine(what , err , label);
        }
    }

    async function handleDiscard(){
        try{
            await dispatch(discardRevision({id:revisionId , token})).unwrap();
            toast.success('changes thrown away');
            leaveTab();
            return '';
        }
        catch(err){
            return failLine('The changes are still here' , err , 'Discard changes');
        }
    }

    // the note dialog closes by itself , so what went wrong is told in a toast
    async function handleNote(action:'reject' | 'request-changes' , note:string){
        const message = await handleDecide(action , 'The note is not sent' , 'the button again' , note);
        if(message!==''){
            toast.error(message);
        }
    }

    if(ask==='discard'){
        return <ConfirmModal key="discard" icon="fa-trash" title="Discard These Changes?" text="The live course stays as it is. The changes cannot be brought back." label="Discard changes" actionIcon="fa-solid fa-trash" variant="btn btn-error" run={handleDiscard} onClose={onClose}></ConfirmModal>
    }
    if(ask==='send'){
        return <ConfirmModal key="send" icon="fa-paper-plane" title="Send These Changes?" text="An admin checks them first. Until then students keep seeing the course as it is now." label="Send changes" run={()=>handleDecide('submit' , 'The changes are not sent' , 'Send changes')} onClose={onClose}></ConfirmModal>
    }
    if(ask==='approve-changes'){
        return <ConfirmModal key="approve" icon="fa-check" title="Approve These Changes?" text="Students see the new version at once." label="Approve changes" run={()=>handleDecide('approve' , 'The changes are not approved' , 'Approve changes')} onClose={onClose}></ConfirmModal>
    }
    if(ask==='reject-changes'){
        return <NoteModal key="reject" title="Reject These Changes?" text="The teacher reads this note, so say why." label="Reject" action={(note)=>handleNote('reject' , note)} onClose={onClose}></NoteModal>
    }
    if(ask==='note-changes'){
        return <NoteModal key="note" title="Ask for Changes" text="The teacher reads this note, so say what has to change." label="Send note" action={(note)=>handleNote('request-changes' , note)} onClose={onClose}></NoteModal>
    }
    return null;
}
