import {useState} from 'react'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {StaffModal} from '../../components/modal/StaffModal.tsx'
import {PageHead} from '../../components/common/PageHead.tsx'
import {Button} from '../../components/common/Button.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'

export function WelcomeBanner(){
    const user = useSelector((state:RootState)=>state.auth.user);
    const [isAdding , setAdding] = useState<boolean>(false);

    return(
        <section id="welcome">
            <PageHead title={`Hello, ${user?.firstName ?? ''}`} text="Here is what waits for a decision.">
                <LinkButton to="/approvals" label="Open approvals" variant="btn"></LinkButton>
                <Button label="Add staff" icon="fa-solid fa-user-plus" variant="btn-quiet" onClick={()=>setAdding(true)}></Button>
            </PageHead>
            {isAdding && <StaffModal onClose={()=>setAdding(false)}></StaffModal>}
        </section>
    )
}
