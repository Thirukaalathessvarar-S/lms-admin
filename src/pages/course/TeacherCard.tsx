import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {countWord} from '../../utils/format.ts'
import {Avatar} from '../../components/common/Avatar.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'

export function TeacherCard(){
    const teacher = useSelector((state:RootState)=>state.public.detail?.teacher);

    if(!teacher){
        return null;
    }
    return(
        <div data-aos="fade-right" data-aos-once={true} data-aos-offset={200} data-aos-duration={1300} className="flex flex-col gap-[16px]">
            <ListHead title="Your Teacher"></ListHead>
            <div className="flex items-start gap-[18px]">
                <Avatar name={teacher.name} url={teacher.avatarUrl} isLarge={true}></Avatar>
                <div className="flex-1 flex flex-col gap-[4px]">
                    <h3>{teacher.name}</h3>
                    {!!teacher.yearsOfExperience && <p className="small-text">{countWord(teacher.yearsOfExperience , 'year')} of experience</p>}
                    {teacher.bio && <p className="body-text line-clamp-3">{teacher.bio}</p>}
                    <div><LinkButton to={`/teachers/${teacher.id}`} label="All courses by this teacher" variant="tap-link"></LinkButton></div>
                </div>
            </div>
        </div>
    )
}
