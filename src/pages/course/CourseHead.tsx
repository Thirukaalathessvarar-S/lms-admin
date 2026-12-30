import {Link} from 'react-router'
import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import {Rating} from '../../components/common/Rating.tsx'

export function CourseHead(){
    const course = useSelector((state:RootState)=>state.public.detail);

    if(!course){
        return null;
    }
    return(
        <section id="course-head">
            <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600} className="flex flex-col gap-[6px]">
                <Breadcrumb links={[{to:'/courses' , label:'Courses'} , {to:`/courses?category=${encodeURIComponent(course.category)}` , label:course.category}]} current=""></Breadcrumb>
                <h1>{course.title}</h1>
                <div className="flex flex-wrap items-center gap-x-[20px]">
                    <Rating average={course.ratingAverage} count={course.ratingCount}></Rating>
                    <Link to={`/teachers/${course.teacher.id}`} className="tap-link"><i className="fa-solid fa-user meta-icon"></i>{course.teacher.name}</Link>
                </div>
            </div>
        </section>
    )
}
