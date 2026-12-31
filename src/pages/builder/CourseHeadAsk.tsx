import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {setCourseStatus} from '../../store/asyncThunk/courseThunk.ts'
import {setRevisionStatus} from '../../store/asyncThunk/reviewThunk.ts'
import {failLine} from '../../utils/failLine.ts'
import {hasRole} from '../../utils/roles.ts'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import {CourseModal} from '../../components/modal/CourseModal.tsx'
import {NoteModal} from '../../components/modal/NoteModal.tsx'
import type {CourseAction , CourseHeadAskProps} from '../../interfaces/types.ts'

const doneWords : {[action:string]:string} = {submit:'course sent, an admin looks at it next' , publish:'course sent for review' , unpublish:'course unpublished' , approve:'course is live' , reject:'note sent to the teacher' , 'request-changes':'note sent to the teacher'};

// the dialogs of the course head , one at a time
export function CourseHeadAsk({ask , course , revision , onClose} : CourseHeadAskProps){
    const dispatch = useDispatch<AppDispatch>();
    const {accessToken , user} = useSelector((state:RootState)=>state.auth);
    const token = accessToken ?? '';
    const isAdmin = hasRole(user?.role , 'admin');

    async function handleStatus(action:CourseAction , what:string , label:string , reviewNote?:string){
        try{
            await dispatch(setCourseStatus({id:course.id , action , reviewNote , token})).unwrap();
            // a teacher publishing again goes to review , an admin makes it live at once
            toast.success(action==='publish' && isAdmin ? 'the course is live again' : doneWords[action]);
            onClose();
            return '';
        }
        catch(err){
            return failLine(what , err , label);
        }
    }

    async function handleSendChanges(){
        try{
            await dispatch(setRevisionStatus({id:revision?.id ?? '' , action:'submit' , token})).unwrap();
            toast.success('changes sent, an admin looks at them next');
            onClose();
            return '';
        }
        catch(err){
            return failLine('The changes are not sent' , err , 'Send changes');
        }
    }

    // the note dialog closes by itself , so what went wrong is told in a toast
    async function handleNote(action:'reject' | 'request-changes' , note:string){
        const message = await handleStatus(action , 'The note is not sent' , 'the button again' , note);
        if(message!==''){
            toast.error(message);
        }
    }

    if(ask==='edit-course'){
        return <CourseModal course={course} waiting={revision?.course} onClose={onClose}></CourseModal>
    }
    if(ask==='send-course'){
        return <ConfirmModal key="send" icon="fa-paper-plane" title="Send for Approval?" text="An admin checks the course first. After that students can find and join it." label="Send for approval" run={()=>handleStatus('submit' , 'The course is not sent' , 'Send for approval')} onClose={onClose}></ConfirmModal>
    }
    if(ask==='approve-course'){
        return <ConfirmModal key="approve" icon="fa-check" title="Approve This Course?" text="Students can find and join it at once." label="Approve course" run={()=>handleStatus('approve' , 'The course is not approved' , 'Approve course')} onClose={onClose}></ConfirmModal>
    }
    if(ask==='publish-course'){
        return <ConfirmModal key="publish" icon="fa-eye" title="Publish Again?" text={isAdmin ? 'New students can find and join it at once.' : 'An admin checks the course first. After that new students can find and join it.'} label="Publish again" run={()=>handleStatus('publish' , 'The course is still unpublished' , 'Publish again')} onClose={onClose}></ConfirmModal>
    }
    if(ask==='unpublish-course'){
        return <ConfirmModal key="unpublish" icon="fa-eye-slash" title="Unpublish This Course?" text="New students cannot find or join it any more. Students who already joined keep their access. You can publish it again later." label="Unpublish" actionIcon="fa-solid fa-eye-slash" run={()=>handleStatus('unpublish' , 'The course is still live' , 'Unpublish')} onClose={onClose}></ConfirmModal>
    }
    if(ask==='send-changes'){
        return <ConfirmModal key="changes" icon="fa-paper-plane" title="Send These Changes?" text="An admin checks them first. Until then students keep seeing the course as it is now." label="Send changes" run={handleSendChanges} onClose={onClose}></ConfirmModal>
    }
    if(ask==='reject-course'){
        return <NoteModal key="reject" title="Reject This Course?" text="The teacher reads this note, so say why." label="Reject" action={(note)=>handleNote('reject' , note)} onClose={onClose}></NoteModal>
    }
    if(ask==='note-course'){
        return <NoteModal key="note" title="Ask for Changes" text="The teacher reads this note, so say what has to change." label="Send note" action={(note)=>handleNote('request-changes' , note)} onClose={onClose}></NoteModal>
    }
    return null;
}
