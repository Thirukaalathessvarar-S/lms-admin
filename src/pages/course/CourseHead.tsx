import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {countWord , formatLength , levelWord} from '../../utils/format.ts'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import {Rating} from '../../components/common/Rating.tsx'
import {FactList} from '../../components/common/FactList.tsx'

export function CourseHead(){
    const course = useSelector((state:RootState)=>state.public.detail);

    if(!course){
        return null;
    }
    return(
        <section id="course-head" className="pt-[32px] pb-[24px]">
            <div className="container flex flex-col gap-[14px]">
                <Breadcrumb links={[{to:'/courses' , label:'Courses'} , {to:`/courses?category=${encodeURIComponent(course.category)}` , label:course.category}]} current={course.title}></Breadcrumb>
                <div className="panel">
                    <h1>{course.title}</h1>
                    <div className="flex flex-wrap items-center gap-x-[20px] gap-y-[8px]">
                        <Rating average={course.ratingAverage} count={course.ratingCount}></Rating>
                        <FactList facts={[{icon:'fa-solid fa-signal' , text:levelWord(course.level)} , {icon:'fa-solid fa-circle-play' , text:countWord(course.lessonCount , 'lesson')} , {icon:'fa-solid fa-clock' , text:formatLength(course.totalDurationSeconds)}]}></FactList>
                        <span className="small-text">By <Link to={`/teachers/${course.teacher.id}`} className="link">{course.teacher.name}</Link></span>
                    </div>
                </div>
            </div>
        </section>
    )
}
