import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchDashboard} from '../../store/asyncThunk/dashboardThunk.ts'
import {shortTitle} from '../../utils/actionLabel.ts'
import {countWord , glue , timeAgo} from '../../utils/format.ts'
import {FailNote} from '../../components/common/FailNote.tsx'
import {LinkButton} from '../../components/common/LinkButton.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'

export function MarkingList(){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {summary , loading , error} = useSelector((state:RootState)=>state.dashboard);
    const marking = summary?.marking;
    const total = marking ? marking.examAttempts + marking.submissions : 0;
    const more = total - (marking?.items.length ?? 0);
    const isReady = !loading && error==='' && marking;

    return(
        <section id="marking" className="flex flex-col gap-[20px]">
            <ListHead title="To Mark" count={isReady && total > 0 ? glue(`${total} waiting`) : undefined} text={isReady && total > 0 ? `${countWord(marking.examAttempts , 'exam')} and ${countWord(marking.submissions , 'assignment')}, the longest wait first` : undefined}></ListHead>
            {loading && <Loader kind="list" count={3}></Loader>}
            {!loading && error!=='' && <FailNote message="Your answers to mark, numbers and classes did not load." onRetry={()=>dispatch(fetchDashboard(token))}></FailNote>}
            {isReady && total===0 && <p>Exams and assignments that students hand in show up here. None is waiting now.</p>}
            {isReady && total > 0 &&
                <div className="work-list">
                    {marking.items.map((item , index)=>(
                        <div key={item.id} className="list-row">
                            <span className="icon-box"><i className={item.kind==='exam' ? 'fa-solid fa-graduation-cap' : 'fa-solid fa-file-pen'}></i></span>
                            <div className="list-body">
                                <div className="list-text">
                                    <p title={item.title} className="card-title line-clamp-2 wrap-anywhere">{item.title}</p>
                                    <p className="meta-line">
                                        <span><i className="fa-solid fa-user meta-icon"></i> {item.studentName}</span>
                                        <span className="line-clamp-2"><i className="fa-solid fa-book-open meta-icon"></i> {item.courseTitle}</span>
                                        <span><i className="fa-solid fa-clock meta-icon"></i> {glue(timeAgo(item.submittedAt))}</span>
                                    </p>
                                </div>
                                <div className="list-action"><LinkButton to={item.kind==='exam' ? `/exam-attempts/${item.id}` : `/submissions/${item.id}`} label={`Mark ${shortTitle(item.studentName.split(' ')[0])}'s work`} variant={index===0 ? 'btn' : 'btn-line'}></LinkButton></div>
                            </div>
                        </div>
                    ))}
                    {more > 0 && <p className="small-text">{more} more, on the course pages under Exams and Assignments.</p>}
                </div>
            }
        </section>
    )
}
