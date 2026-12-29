import {useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {setUserStatus} from '../../store/asyncThunk/userThunk.ts'
import {fetchStudentAccount} from '../../store/asyncThunk/studentRecordThunk.ts'
import {formatDate , formatDateTime} from '../../utils/format.ts'
import {Avatar} from '../../components/common/Avatar.tsx'
import {Button} from '../../components/common/Button.tsx'
import {InfoRows} from '../../components/common/InfoRows.tsx'
import {StatusBadge} from '../../components/common/StatusBadge.tsx'
import {ConfirmModal} from '../../components/modal/ConfirmModal.tsx'
import type {StudentHeadProps} from '../../interfaces/types.ts'

export function StudentHead({detail} : StudentHeadProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [isConfirming , setConfirming] = useState<boolean>(false);
    const {account , erasedAt , counts} = detail;
    const name = `${account.firstName} ${account.lastName}`;
    const isActive = account.status==='active';
    const canChange = account.status!=='removed' && !erasedAt;
    const rows = [
        {label:'Email address' , value:account.isEmailVerified ? 'Confirmed' : 'Not confirmed'},
        {label:'Joined' , value:formatDate(account.createdAt)},
        {label:'Last log in' , value:formatDateTime(account.lastLoginAt)},
        {label:'Courses' , value:counts.courses},
        {label:'Courses completed' , value:counts.completedCourses},
        {label:'Certificates' , value:counts.certificates}
    ];
    if(erasedAt){
        rows.push({label:'Details erased' , value:formatDate(erasedAt)});
    }

    async function handleStatus(){
        try{
            await dispatch(setUserStatus({id:account.id , action:isActive ? 'suspend' : 'reactivate' , token})).unwrap();
            await dispatch(fetchStudentAccount({id:account.id , token})).unwrap();
            toast.success(isActive ? 'account suspended' : 'account is active again');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not change the account');
        }
    }

    return(
        <section id="student-head" className="flex flex-col gap-[16px]">
            <div className="fact-panel">
                <div className="flex flex-wrap items-center gap-[12px]">
                    <Avatar name={name} url={account.avatarUrl}></Avatar>
                    <div className="flex flex-col overflow-hidden"><h1 className="wrap-anywhere">{name}</h1><p className="small-text wrap-anywhere">{account.email}</p></div>
                    <StatusBadge status={account.status}></StatusBadge>
                    {canChange && <span className="ml-auto"><Button label={isActive ? 'Block' : 'Unblock'} icon={isActive ? 'fa-solid fa-ban' : 'fa-solid fa-rotate-left'} variant="btn-quiet" onClick={()=>setConfirming(true)}></Button></span>}
                </div>
                <InfoRows rows={rows}></InfoRows>
            </div>
            {isConfirming && <ConfirmModal icon={isActive ? 'fa-ban' : 'fa-rotate-left'} title={isActive ? 'Block This Account?' : 'Let Them Back In?'} text={isActive ? `${name} is logged out and cannot log in until you unblock them.` : `${name} can log in again.`} label={isActive ? 'Block' : 'Unblock'} variant={isActive ? 'btn-danger' : 'btn'} action={handleStatus} onClose={()=>setConfirming(false)}></ConfirmModal>}
        </section>
    )
}
