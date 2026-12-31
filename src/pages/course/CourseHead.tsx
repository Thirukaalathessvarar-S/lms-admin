import {useSelector} from 'react-redux'
import type {RootState} from '../../store/store.ts'
import {hasRole} from '../../utils/roles.ts'
import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import {Rating} from '../../components/common/Rating.tsx'

export function CourseHead(){
    const course = useSelector((state:RootState)=>state.public.detail);

    const user = useSelector((state:RootState)=>state.auth.user);
    const isStaff = hasRole(user?.role , 'teacher');
    const canEdit = hasRole(user?.role , 'admin') || user?.id===course?.teacher.id;

    if(!course){
        return null;
    }
    return(
        <section id="course-head">
            <div data-aos="fade-right" data-aos-once={true} data-aos-duration={1600} className="flex flex-col gap-[6px]">
                {isStaff ? <Breadcrumb links={[{to:'/courses' , label:'Courses'} , ...(canEdit ? [{to:`/courses/${course.id}` , label:course.title}] : [])]} current=""></Breadcrumb> : <Breadcrumb links={[{to:'/courses' , label:'All Courses'} , {to:`/courses?category=${encodeURIComponent(course.category)}` , label:course.category}]} current=""></Breadcrumb>}
                <h1>{course.title}</h1>
                <div className="flex flex-wrap items-center gap-x-[20px]">
                    <Rating average={course.ratingAverage} count={course.ratingCount}></Rating>
                    <p className="small-text"><i className="fa-solid fa-user meta-icon"></i> {course.teacher.name}</p>
                </div>
            </div>
        </section>
    )
}
