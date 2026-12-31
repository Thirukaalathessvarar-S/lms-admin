import {useSearchParams} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {Button} from '../../components/common/Button.tsx'
import {CertificateDownload} from '../../components/button/CertificateDownload.tsx'
import {LessonOutline} from './LessonOutline.tsx'
import {learnPanels} from '../../constants/learnPanels.ts'
import type {LessonOutlineProps} from '../../interfaces/types.ts'

export function LearnSide({lessonId , onPick} : LessonOutlineProps){
    const [searchParams , setSearchParams] = useSearchParams();
    const course = useSelector((state:RootState)=>state.studentCourse.detail);
    const certificate = useSelector((state:RootState)=>state.studentCertificate.items.find((item)=>item.courseId===course?.id && !item.revokedAt));
    const panel = searchParams.get('panel') ?? '';

    return(
        <aside className="w-[31%] max-lg:w-[100%] flex flex-col gap-[32px]">
            {certificate &&
                <div className="list-row">
                    <span className="icon-box"><i className="fa-solid fa-award"></i></span>
                    <div className="flex flex-col items-start gap-[8px]"><p className="card-title">Course finished. Your certificate is ready.</p><CertificateDownload certificate={certificate} variant="btn-line"></CertificateDownload></div>
                </div>
            }
            <LessonOutline lessonId={lessonId} onPick={onPick}></LessonOutline>
            <nav className="flex flex-col gap-[6px] max-lg:order-first">
                <h3 className="mb-[6px]">More in This Course</h3>
                {learnPanels.map((item)=>(
                    <Button key={item.id} label="" title={item.label} variant={item.id===panel ? 'learn-link learn-link-active' : 'learn-link'} onClick={()=>setSearchParams({panel:item.id})}>
                        <span className="icon-box"><i className={item.icon}></i></span>
                        <span className="flex-1 flex flex-col"><span className="label">{item.label}</span><span className="small-text">{item.text}</span></span>
                    </Button>
                ))}
            </nav>
        </aside>
    )
}
