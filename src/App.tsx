import {Route , Routes} from 'react-router'
import {Toaster} from 'react-hot-toast'
import {ScrollToTop} from './utils/ScrollToTop.tsx'
import {ProtectedRoute} from './utils/ProtectedRoute.tsx'
import {AdminLayout} from './layout/AdminLayout.tsx'
import {AuthLayout} from './layout/AuthLayout.tsx'
import {Dashboard} from './pages/Dashboard.tsx'
import {Courses} from './pages/Courses.tsx'
import {Builder} from './pages/Builder.tsx'
import {LessonEditor} from './pages/LessonEditor.tsx'
import {Submissions} from './pages/Submissions.tsx'
import {QuizReview} from './pages/QuizReview.tsx'
import {ExamManage} from './pages/ExamManage.tsx'
import {OpenLink} from './pages/OpenLink.tsx'
import {ReviewsLink} from './pages/ReviewsLink.tsx'
import {Approvals} from './pages/Approvals.tsx'
import {Users} from './pages/Users.tsx'
import {Certificates} from './pages/Certificates.tsx'
import {Notifications} from './pages/Notifications.tsx'
import {Profile} from './pages/Profile.tsx'
import {NotFound} from './pages/NotFound.tsx'
import {Login} from './pages/auth/Login.tsx'
import {ForgotPassword} from './pages/auth/ForgotPassword.tsx'

export default function App(){
    return(
        <>
            <ScrollToTop></ScrollToTop>
            <Toaster position="top-center" toastOptions={{className:'toast' , style:{animation:'none'} , duration:4000 , removeDelay:0 , success:{icon:<i className="fa-solid fa-circle-check"></i>} , error:{duration:6000 , icon:<i className="fa-solid fa-triangle-exclamation toast-warning"></i>}}}></Toaster>
            <Routes>
                <Route element={<AuthLayout></AuthLayout>}>
                    <Route path="/login" element={<Login></Login>}></Route>
                    <Route path="/forgot-password" element={<ForgotPassword></ForgotPassword>}></Route>
                </Route>
                <Route element={<ProtectedRoute></ProtectedRoute>}>
                    <Route element={<AdminLayout></AdminLayout>}>
                        <Route path="/" element={<Dashboard></Dashboard>}></Route>
                        <Route path="/courses" element={<Courses></Courses>}></Route>
                        <Route path="/courses/mine" element={<Courses></Courses>}></Route>
                        <Route path="/courses/:courseId" element={<Builder></Builder>}></Route>
                        <Route path="/courses/:courseId/reviews" element={<ReviewsLink></ReviewsLink>}></Route>
                        <Route path="/courses/:courseId/lessons/new" element={<LessonEditor key="new"></LessonEditor>}></Route>
                        <Route path="/courses/:courseId/lessons/:lessonId" element={<LessonEditor></LessonEditor>}></Route>
                        <Route path="/assignments/:assignmentId" element={<Submissions></Submissions>}></Route>
                        <Route path="/assignments/:assignmentId/submissions" element={<Submissions></Submissions>}></Route>
                        <Route path="/quizzes/:quizId/review" element={<QuizReview></QuizReview>}></Route>
                        <Route path="/exams/:examId" element={<ExamManage></ExamManage>}></Route>
                        <Route path="/exams/:examId/manage" element={<ExamManage></ExamManage>}></Route>
                        <Route path="/lessons/:id" element={<OpenLink kind="lesson"></OpenLink>}></Route>
                        <Route path="/submissions/:id" element={<OpenLink kind="submission"></OpenLink>}></Route>
                        <Route path="/revisions/:id" element={<OpenLink kind="revision"></OpenLink>}></Route>
                        <Route path="/exam-attempts/:id" element={<OpenLink kind="examAttempt"></OpenLink>}></Route>
                        <Route path="/quiz-attempts/:id" element={<OpenLink kind="quizAttempt"></OpenLink>}></Route>
                        <Route path="/notifications" element={<Notifications></Notifications>}></Route>
                        <Route path="/profile" element={<Profile></Profile>}></Route>
                        <Route element={<ProtectedRoute minimum="admin"></ProtectedRoute>}>
                            <Route path="/approvals" element={<Approvals></Approvals>}></Route>
                            <Route path="/users" element={<Users></Users>}></Route>
                            <Route path="/certificates" element={<Certificates></Certificates>}></Route>
                        </Route>
                        <Route path="*" element={<NotFound></NotFound>}></Route>
                    </Route>
                </Route>
            </Routes>
        </>
    )
}
