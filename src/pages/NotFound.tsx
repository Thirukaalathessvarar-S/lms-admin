import {useSelector} from 'react-redux'
import type {RootState} from '../store/store.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'

export function NotFound(){
    usePageTitle('Page not found');
    const isStudent = useSelector((state:RootState)=>state.auth.user?.role==='student');

    return(
        <div className={isStudent ? '' : 'staff-page'}>
            <EmptyState icon="fa-solid fa-map" title="This Page Does Not Exist" text="The link may be old, or the item was deleted.">
                <LinkButton to="/" label="Back to the dashboard"></LinkButton>
                <LinkButton to="/courses" label={isStudent ? 'All courses' : 'See your courses'} variant={isStudent ? 'btn-quiet' : 'btn-line'}></LinkButton>
            </EmptyState>
        </div>
    )
}
