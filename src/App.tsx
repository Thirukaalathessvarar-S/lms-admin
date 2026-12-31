import {Route , Routes} from 'react-router'
import {Toaster} from 'react-hot-toast'
import {ScrollToTop} from './utils/ScrollToTop.tsx'
import {ProtectedRoute} from './utils/ProtectedRoute.tsx'
import {AdminLayout} from './layout/AdminLayout.tsx'
import {StudentLayout} from './layout/StudentLayout.tsx'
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
import {Announcements} from './pages/Announcements.tsx'
import {Activity} from './pages/Activity.tsx'
import {Reports} from './pages/Reports.tsx'
import {Users} from './pages/Users.tsx'
import {Student} from './pages/Student.tsx'
import {Categories} from './pages/Categories.tsx'
import {Certificates} from './pages/Certificates.tsx'
import {Notifications} from './pages/Notifications.tsx'
import {Profile} from './pages/Profile.tsx'
import {NotFound} from './pages/NotFound.tsx'
import {Login} from './pages/auth/Login.tsx'
import {ForgotPassword} from './pages/auth/ForgotPassword.tsx'
import {useSelector} from 'react-redux'
import type {RootState} from './store/store.ts'
import {StudentDashboard} from './pages/StudentDashboard.tsx'
import {StudentCourses} from './pages/StudentCourses.tsx'
import {Course} from './pages/Course.tsx'
import {Teacher} from './pages/Teacher.tsx'
import {MyCourses} from './pages/MyCourses.tsx'
import {StudentCertificates} from './pages/StudentCertificates.tsx'
import {StudentNotifications} from './pages/StudentNotifications.tsx'
import {StudentProfile} from './pages/StudentProfile.tsx'
import {Learn} from './pages/Learn.tsx'
import {Quiz} from './pages/Quiz.tsx'
import {Exam} from './pages/Exam.tsx'
import {Assignment} from './pages/Assignment.tsx'
import {Register} from './pages/auth/Register.tsx'
import {ResetPassword} from './pages/auth/ResetPassword.tsx'
import {VerifyEmail} from './pages/auth/VerifyEmail.tsx'
import {LinkResolver} from './pages/links/LinkResolver.tsx'
import {CourseReviewLink} from './pages/links/CourseReviewLink.tsx'
import {CertificateLink} from './pages/links/CertificateLink.tsx'
import {LearnLayout} from './layout/LearnLayout.tsx'
import {FocusLayout} from './layout/FocusLayout.tsx'
import {ExamLayout} from './layout/ExamLayout.tsx'

export default function App(){
    const user = useSelector((state:RootState)=>state.auth.user);

    return(
        <>
            <ScrollToTop></ScrollToTop>
            <Toaster position="top-center" toastOptions={{className:'toast' , style:{animation:'none'} , duration:4000 , removeDelay:0 , success:{icon:<i className="fa-solid fa-circle-check"></i>} , error:{duration:6000 , icon:<i className="fa-solid fa-triangle-exclamation toast-warning"></i>}}}></Toaster>
            <Routes>
                <Route element={<AuthLayout></AuthLayout>}>
                    <Route path="/login" element={<Login></Login>}></Route>
                    <Route path="/forgot-password" element={<ForgotPassword></ForgotPassword>}></Route>
                    <Route path="/register" element={<Register></Register>}></Route>
                    <Route path="/reset-password" element={<ResetPassword></ResetPassword>}></Route>
                    <Route path="/verify-email" element={<VerifyEmail></VerifyEmail>}></Route>
                </Route>
                {user?.role==='student' ?
                    <Route element={<ProtectedRoute minimum="student"></ProtectedRoute>}>
                        <Route element={<StudentLayout></StudentLayout>}>
                            <Route path="/" element={<StudentDashboard></StudentDashboard>}></Route>
                            <Route path="/dashboard" element={<StudentDashboard></StudentDashboard>}></Route>
                            <Route path="/courses" element={<StudentCourses></StudentCourses>}></Route>
                            <Route path="/courses/:slug" element={<Course></Course>}></Route>
                            <Route path="/teachers/:teacherId" element={<Teacher></Teacher>}></Route>
                            <Route path="/my-courses" element={<MyCourses></MyCourses>}></Route>
                            <Route path="/certificates" element={<StudentCertificates></StudentCertificates>}></Route>
                            <Route path="/notifications" element={<StudentNotifications></StudentNotifications>}></Route>
                            <Route path="/profile" element={<StudentProfile></StudentProfile>}></Route>
                            <Route path="/lessons/:id" element={<LinkResolver kind="lesson"></LinkResolver>}></Route>
                            <Route path="/exam-attempts/:id" element={<LinkResolver kind="exam"></LinkResolver>}></Route>
                            <Route path="/quiz-attempts/:id" element={<LinkResolver kind="quiz"></LinkResolver>}></Route>
                            <Route path="*" element={<NotFound></NotFound>}></Route>
                        </Route>
                        <Route element={<LearnLayout></LearnLayout>}>
                            <Route path="/learn/:courseId" element={<Learn></Learn>}></Route>
                        </Route>
                        <Route path="/courses/:courseId/reviews" element={<CourseReviewLink></CourseReviewLink>}></Route>
                        <Route path="/certificates/:id" element={<CertificateLink></CertificateLink>}></Route>
                        <Route element={<FocusLayout></FocusLayout>}>
                            <Route path="/quizzes/:quizId" element={<Quiz></Quiz>}></Route>
                            <Route path="/assignments/:assignmentId" element={<Assignment></Assignment>}></Route>
                        </Route>
                        <Route element={<ExamLayout></ExamLayout>}>
                            <Route path="/exams/:examId" element={<Exam></Exam>}></Route>
                        </Route>
                    </Route>
                    :
                    <Route element={<ProtectedRoute></ProtectedRoute>}>
                        <Route element={<AdminLayout></AdminLayout>}>
                            <Route path="/" element={<Dashboard></Dashboard>}></Route>
                            <Route path="/courses" element={<Courses></Courses>}></Route>
                            <Route path="/courses/mine" element={<Courses></Courses>}></Route>
                            <Route path="/course-page/:slug" element={<Course></Course>}></Route>
                            <Route path="/teachers/:teacherId" element={<Teacher></Teacher>}></Route>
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
                                <Route path="/reports" element={<Reports></Reports>}></Route>
                                <Route path="/announcements" element={<Announcements></Announcements>}></Route>
                                <Route path="/users" element={<Users></Users>}></Route>
                                <Route path="/students/:studentId" element={<Student></Student>}></Route>
                                <Route path="/categories" element={<Categories></Categories>}></Route>
                                <Route path="/certificates" element={<Certificates></Certificates>}></Route>
                            </Route>
                            <Route element={<ProtectedRoute minimum="super_admin"></ProtectedRoute>}>
                                <Route path="/activity" element={<Activity></Activity>}></Route>
                            </Route>
                            <Route path="*" element={<NotFound></NotFound>}></Route>
                        </Route>
                    </Route>
                }
            </Routes>
        </>
    )
}
