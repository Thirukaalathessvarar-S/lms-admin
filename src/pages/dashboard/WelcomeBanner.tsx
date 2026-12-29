import {useState} from 'react'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {hasRole} from '../../utils/roles.ts'
import {CourseModal} from '../../components/modal/CourseModal.tsx'
import {StaffModal} from '../../components/modal/StaffModal.tsx'
import {PageHead} from '../../components/common/PageHead.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'

export function WelcomeBanner(){
    const user = useSelector((state:RootState)=>state.auth.user);
    const [openModal , setOpenModal] = useState<'course' | 'staff' | ''>('');
    const isAdmin = hasRole(user?.role , 'admin');

    return(
        <section id="welcome">
            <PageHead title={`Hello, ${user?.firstName ?? ''}`} text={isAdmin ? 'Here is what waits for a decision.' : 'Here is what your courses need today.'}>
                {isAdmin ? <LinkButton to="/approvals" label="Open approvals" variant="btn"></LinkButton> : <Button label="Create course" icon="fa-solid fa-plus" onClick={()=>setOpenModal('course')}></Button>}
                {isAdmin && <Button label="Add staff" icon="fa-solid fa-user-plus" variant="btn-quiet" onClick={()=>setOpenModal('staff')}></Button>}
            </PageHead>
            {openModal==='course' && <CourseModal course={null} onClose={()=>setOpenModal('')}></CourseModal>}
            {openModal==='staff' && <StaffModal onClose={()=>setOpenModal('')}></StaffModal>}
        </section>
    )
}
