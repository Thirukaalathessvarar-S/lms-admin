import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {readNotification} from '../../store/asyncThunk/notificationThunk.ts'
import {studentNotice} from '../../utils/notificationText.ts'
import {fullName} from '../../utils/names.ts'
import {NoticeRow} from './NoticeRow.tsx'
import type {NewsRowProps} from '../../interfaces/types.ts'

export function StudentNewsRow({notification} : NewsRowProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const user = useSelector((state:RootState)=>state.auth.user);
    const notice = studentNotice(notification , fullName(user));
    const isNew = !notification.readAt;

    // opening it marks it read and follows its link
    function handleOpen(){
        if(isNew){
            dispatch(readNotification({id:notification.id , token}));
        }
        if(notice.link){
            navigate(notice.link);
        }
    }

    return(
        <NoticeRow title={notice.title} body={notice.body} event={notification.event} createdAt={notification.createdAt} isNew={isNew} hasLink={!!notice.link} onOpen={handleOpen}></NoticeRow>
    )
}
