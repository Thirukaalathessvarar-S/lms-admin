import {useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {setUserStatus} from '../../store/asyncThunk/userThunk.ts'
import {formatDate} from '../../utils/format.ts'
import {fullName} from '../../utils/names.ts'
import {hasRole , roleLabel} from '../../utils/roles.ts'
import {Avatar} from '../common/Avatar.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import {ConfirmModal} from '../modal/ConfirmModal.tsx'
import type {MenuAction , UserRowProps} from '../../interfaces/types.ts'

export function UserRow({user} : UserRowProps){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const [isConfirming , setConfirming] = useState<boolean>(false);
    const isActive = user.status==='active';
    // the api only lets a higher role change a lower one
    const canChange = !!auth.user && !hasRole(user.role , auth.user.role);
    const actions: MenuAction[] = canChange ? [{label:isActive ? 'Suspend' : 'Let back in' , icon:isActive ? 'fa-solid fa-ban' : 'fa-solid fa-rotate-left' , onPick:()=>setConfirming(true)}] : [];

    async function handleStatus(){
        try{
            await dispatch(setUserStatus({id:user.id , action:isActive ? 'suspend' : 'reactivate' , token:auth.accessToken ?? ''})).unwrap();
            toast.success(isActive ? 'account suspended' : 'account is active again');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not change the account');
        }
    }

    return(
        <div className="data-row">
            <div className="data-cell w-[40%] flex items-center gap-[12px]">
                <Avatar name={fullName(user)} url={user.avatarUrl}></Avatar>
                <div className="w-[82%] overflow-hidden"><p className="card-title truncate">{fullName(user)}</p><p title={user.email} className="small-text truncate">{user.email}</p></div>
            </div>
            <div className="data-cell w-[13%]"><p className="label">{roleLabel(user.role)}</p></div>
            <div className="data-cell w-[14%]"><p className="small-text"><i className={user.isEmailVerified ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}></i> {user.isEmailVerified ? 'Confirmed' : 'Not confirmed'}</p></div>
            <div className="data-cell w-[11%]"><p className="small-text">{formatDate(user.createdAt)}</p></div>
            <div className="data-cell w-[12%]"><StatusBadge status={user.status} isDot></StatusBadge></div>
            <div className="data-menu"><RowMenu title={`Actions for ${fullName(user)}`} actions={actions}></RowMenu></div>
            {isConfirming && <ConfirmModal icon={isActive ? 'fa-ban' : 'fa-rotate-left'} title={isActive ? 'Suspend This Account?' : 'Let Them Back In?'} text={isActive ? `${fullName(user)} is logged out and cannot log in until you let them back in.` : `${fullName(user)} can log in again.`} label={isActive ? 'Suspend' : 'Let back in'} variant={isActive ? 'btn-danger' : 'btn'} action={handleStatus} onClose={()=>setConfirming(false)}></ConfirmModal>}
        </div>
    )
}
