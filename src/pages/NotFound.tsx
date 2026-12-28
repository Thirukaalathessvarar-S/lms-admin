import usePageTitle from '../hooks/UsePageTitle.ts'
import {EmptyState} from '../components/common/EmptyState.tsx'
import {LinkButton} from '../components/common/LinkButton.tsx'

export function NotFound(){
    usePageTitle('Page not found');

    return(
        <EmptyState icon="fa-solid fa-map" title="This Page Does Not Exist" text="The link may be old, or the item was deleted.">
            <div className="flex flex-wrap justify-center gap-[12px]"><LinkButton to="/" label="Back to the dashboard"></LinkButton><LinkButton to="/courses" label="All courses" variant="btn-quiet"></LinkButton></div>
        </EmptyState>
    )
}
