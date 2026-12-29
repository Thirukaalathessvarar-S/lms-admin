import {Link} from 'react-router'
import {useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {setUserStatus , changeUserRole , removeUser} from '../../store/asyncThunk/userThunk.ts'
import {formatDate} from '../../utils/format.ts'
import {fullName} from '../../utils/names.ts'
import {hasRole , roleLabel} from '../../utils/roles.ts'
import {Avatar} from '../common/Avatar.tsx'
import {RowMenu} from '../common/RowMenu.tsx'
import {StatusBadge} from '../common/StatusBadge.tsx'
import {ConfirmModal} from '../modal/ConfirmModal.tsx'
import {RefusalModal} from '../modal/RefusalModal.tsx'
import {EraseModal} from '../modal/EraseModal.tsx'
import type {MenuAction , UserRowProps} from '../../interfaces/types.ts'

export function UserRow({user} : UserRowProps){
    const dispatch = useDispatch<AppDispatch>();
    const auth = useSelector((state:RootState)=>state.auth);
    const [confirming , setConfirming] = useState<'status' | 'role' | 'remove' | 'erase' | null>(null);
    const [refusal , setRefusal] = useState<string>('');
    const token = auth.accessToken ?? '';
    const name = fullName(user);
    const isActive = user.status==='active';
    const newRole = user.role==='teacher' ? 'admin' : 'teacher';
    // the api only lets a higher role change a lower one , and a removed account stays removed
    const isLower = !!auth.user && !hasRole(user.role , auth.user.role);
    const canChange = isLower && user.status!=='removed';
    const isSuperAdmin = auth.user?.role==='super_admin';

    const actions: MenuAction[] = [];
    if(canChange){
        actions.push({label:isActive ? 'Suspend' : 'Let back in' , icon:isActive ? 'fa-solid fa-ban' : 'fa-solid fa-rotate-left' , onPick:()=>setConfirming('status')});
    }
    if(canChange && isSuperAdmin && user.role!=='student'){
        actions.push({label:newRole==='admin' ? 'Make admin' : 'Make teacher' , icon:'fa-solid fa-user-gear' , onPick:()=>setConfirming('role')});
    }
    if(canChange && isSuperAdmin){
        actions.push({label:'Remove' , icon:'fa-solid fa-user-slash' , onPick:()=>setConfirming('remove')});
    }
    // a removed account can still be erased
    if(isLower && isSuperAdmin){
        actions.push({label:'Erase personal details' , icon:'fa-solid fa-eraser' , onPick:()=>setConfirming('erase')});
    }

    async function handleStatus(){
        try{
            await dispatch(setUserStatus({id:user.id , action:isActive ? 'suspend' : 'reactivate' , token})).unwrap();
            toast.success(isActive ? 'account suspended' : 'account is active again');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not change the account');
        }
    }

    async function handleRole(){
        try{
            await dispatch(changeUserRole({id:user.id , role:newRole , token})).unwrap();
            toast.success('role changed');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not change the role');
        }
    }

    async function handleRemove(){
        try{
            await dispatch(removeUser({id:user.id , token})).unwrap();
            toast.success('user removed');
        }
        catch(err){
            const message = typeof err==='string' ? err : 'could not remove the user';
            if(message.startsWith('Unpublish')){
                setRefusal(message);
                return;
            }
            toast.error(message);
        }
    }

    return(
        <div className="data-row">
            <div className="data-cell w-[40%] flex items-center gap-[12px]">
                <Avatar name={name} url={user.avatarUrl}></Avatar>
                <div className="w-[82%] overflow-hidden">{user.role==='student' ? <Link to={`/students/${user.id}`} className="card-title truncate block hover:underline">{name}</Link> : <p className="card-title truncate">{name}</p>}<p title={user.email} className="small-text truncate">{user.email}</p></div>
            </div>
            <div className="data-cell w-[13%]"><p className="label">{roleLabel(user.role)}</p></div>
            <div className="data-cell w-[14%]"><p className="small-text"><i className={user.isEmailVerified ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'}></i> {user.isEmailVerified ? 'Confirmed' : 'Not confirmed'}</p></div>
            <div className="data-cell w-[11%]"><p className="small-text">{formatDate(user.createdAt)}</p></div>
            <div className="data-cell w-[12%]"><StatusBadge status={user.status} isDot></StatusBadge></div>
            <div className="data-menu">{actions.length > 0 && <RowMenu title={`Actions for ${name}`} actions={actions}></RowMenu>}</div>
            {confirming==='status' && <ConfirmModal icon={isActive ? 'fa-ban' : 'fa-rotate-left'} title={isActive ? 'Suspend This Account?' : 'Let Them Back In?'} text={isActive ? `${name} is logged out and cannot log in until you let them back in.` : `${name} can log in again.`} label={isActive ? 'Suspend' : 'Let back in'} variant={isActive ? 'btn-danger' : 'btn'} action={handleStatus} onClose={()=>setConfirming(null)}></ConfirmModal>}
            {confirming==='role' && <ConfirmModal icon="fa-user-gear" title="Change the Role?" text={newRole==='admin' ? `${name} becomes an admin and can manage courses and people.` : `${name} becomes a teacher and loses the admin pages.`} label={newRole==='admin' ? 'Make admin' : 'Make teacher'} action={handleRole} onClose={()=>setConfirming(null)}></ConfirmModal>}
            {confirming==='remove' && <ConfirmModal icon="fa-user-slash" title="Remove This Account?" text="They cannot log in any more and leave this list. Their courses, marks and certificates stay. This cannot be undone here." label="Remove" variant="btn-danger" action={handleRemove} onClose={()=>setConfirming(null)}></ConfirmModal>}
            {confirming==='erase' && <EraseModal user={user} onRefusal={setRefusal} onClose={()=>setConfirming(null)}></EraseModal>}
            {refusal!=='' && <RefusalModal text={refusal} onClose={()=>setRefusal('')}></RefusalModal>}
        </div>
    )
}
