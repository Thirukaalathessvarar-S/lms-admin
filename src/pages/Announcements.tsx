import usePageTitle from '../hooks/UsePageTitle.ts'
import {PageHead} from '../components/common/PageHead.tsx'
import {AnnouncementForm} from './announcements/AnnouncementForm.tsx'
import {SentList} from './announcements/SentList.tsx'

export function Announcements(){
    usePageTitle('Announcements');

    return(
        <div className="flex flex-col gap-[32px]">
            <PageHead title="Announcements" text="Send one message to many people, in the app and by email."></PageHead>
            <AnnouncementForm></AnnouncementForm>
            <SentList></SentList>
        </div>
    )
}
