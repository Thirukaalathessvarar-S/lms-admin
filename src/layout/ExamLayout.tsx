import {Outlet} from 'react-router'
import {ExamHead} from '../components/navigation/ExamHead.tsx'

// no menu and no footer , only the slim bar over the exam
export function ExamLayout(){
    return(
        <div className="min-h-screen">
            <ExamHead></ExamHead>
            <main className="container page"><Outlet></Outlet></main>
        </div>
    )
}
