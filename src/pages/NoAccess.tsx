import usePageTitle from '../hooks/UsePageTitle.ts'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'

export function NoAccess(){
    usePageTitle('No access');

    return(
        <div className="staff-page">
            <EmptyState icon="fa-solid fa-lock" title="You Cannot Open This Page" text="It is only for admins. Ask an admin if you need something from it.">
                <LinkButton to="/" label="Back to the dashboard"></LinkButton>
            </EmptyState>
        </div>
    )
}
