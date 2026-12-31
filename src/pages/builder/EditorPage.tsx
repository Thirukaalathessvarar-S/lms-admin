import {Breadcrumb} from '../../components/common/Breadcrumb.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import type {EditorPageProps} from '../../interfaces/types.ts'

// the way back and what is loading around a quiz or an exam that is being written
export function EditorPage({course , tab , tabLabel , title , isLoading , failText , onRetry , children} : EditorPageProps){
    return(
        <section id="editor" className="flex flex-col gap-[20px]">
            <Breadcrumb links={[{to:'/courses' , label:'Courses'} , {to:`/courses/${course.id}?tab=${tab}` , label:course.title}]} current={title}></Breadcrumb>
            {isLoading && <><h1>{title}</h1><Loader kind="form" count={5}></Loader></>}
            {failText!=='' && <><h1>{title}</h1><FailNote message={failText} onRetry={onRetry}></FailNote><p className="small-text">Or go back to {tabLabel} from the line above.</p></>}
            {!isLoading && failText==='' && children}
        </section>
    )
}
