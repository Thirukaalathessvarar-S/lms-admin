import {useNavigate} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {readNotification} from '../../store/asyncThunk/notificationThunk.ts'
import {NoticeRow} from './NoticeRow.tsx'
import type {NewsRowProps} from '../../interfaces/types.ts'

export function NewsRow({notification} : NewsRowProps){
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const isNew = !notification.readAt;

    // opening it marks it read and follows its link
    function handleOpen(){
        if(isNew){
            dispatch(readNotification({id:notification.id , token}));
        }
        if(notification.link){
            navigate(notification.link);
        }
    }

    return(
        <NoticeRow title={notification.title} body={notification.body} event={notification.event} createdAt={notification.createdAt} isNew={isNew} hasLink={!!notification.link} onOpen={handleOpen}></NoticeRow>
    )
}
