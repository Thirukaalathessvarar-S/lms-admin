import {useState} from 'react'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {hasRole} from '../../utils/roles.ts'
import {CourseModal} from '../../components/modal/CourseModal.tsx'
import {StaffModal} from '../../components/modal/StaffModal.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'

export function WelcomeBanner(){
    const user = useSelector((state:RootState)=>state.auth.user);
    const [openModal , setOpenModal] = useState<'course' | 'staff' | ''>('');
    const isAdmin = hasRole(user?.role , 'admin');

    return(
        <section id="welcome" className="flex flex-wrap justify-between items-center gap-[20px] rounded-[20px] dark-band on-dark py-[28px] px-[32px] max-sm:px-[20px]">
            <div>
                <h1 className="on-dark-title">Hello, {user?.firstName}</h1>
                <p className="mt-[6px]">{isAdmin ? 'Here is what waits for a decision.' : 'Here is what your courses need today.'}</p>
            </div>
            <div className="flex flex-wrap gap-[12px]">
                {isAdmin ? <LinkButton to="/approvals" label="Open approvals" variant="btn-cream"></LinkButton> : <Button label="Create course" icon="fa-solid fa-plus" variant="btn-cream" onClick={()=>setOpenModal('course')}></Button>}
                {hasRole(user?.role , 'admin') && <Button label="Add staff" icon="fa-solid fa-user-plus" variant="btn-cream" onClick={()=>setOpenModal('staff')}></Button>}
            </div>
            {openModal==='course' && <CourseModal course={null} onClose={()=>setOpenModal('')}></CourseModal>}
            {openModal==='staff' && <StaffModal onClose={()=>setOpenModal('')}></StaffModal>}
        </section>
    )
}
