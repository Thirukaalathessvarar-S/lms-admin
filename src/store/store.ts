import {combineReducers , configureStore , type UnknownAction} from '@reduxjs/toolkit'
import toast from 'react-hot-toast'
import authReducer , {clearUser} from './slice/auth/authSlice'
import authFormReducer from './slice/auth/authFormSlice'
import userReducer from './slice/user/userSlice'
import dashboardReducer from './slice/dashboard/dashboardSlice'
import courseReducer from './slice/course/courseSlice'
import categoryReducer from './slice/category/categorySlice'
import lessonReducer from './slice/lesson/lessonSlice'
import commentReducer from './slice/comment/commentSlice'
import enrollmentReducer from './slice/enrollment/enrollmentSlice'
import reviewReducer from './slice/review/reviewSlice'
import revisionReducer from './slice/revision/revisionSlice'
import examAccessReducer from './slice/examAccess/examAccessSlice'
import markingReducer from './slice/marking/markingSlice'
import quizReducer from './slice/quiz/quizSlice'
import assignmentReducer from './slice/assignment/assignmentSlice'
import examReducer from './slice/exam/examSlice'
import certificateReducer from './slice/certificate/certificateSlice'
import notificationReducer from './slice/notification/notificationSlice'
import batchReducer from './slice/batch/batchSlice'
import codeReducer from './slice/code/codeSlice'
import linkReducer from './slice/link/linkSlice'
import studentAssignmentReducer from './slice/student/studentAssignmentSlice'
import studentAuthFormReducer from './slice/student/studentAuthFormSlice'
import studentBatchReducer from './slice/student/studentBatchSlice'
import studentCertificateReducer from './slice/student/studentCertificateSlice'
import studentCommentReducer from './slice/student/studentCommentSlice'
import studentCourseReducer from './slice/student/studentCourseSlice'
import studentEnrollmentReducer from './slice/student/studentEnrollmentSlice'
import studentExamReducer from './slice/student/studentExamSlice'
import studentLessonReducer from './slice/student/studentLessonSlice'
import studentNotificationReducer from './slice/student/studentNotificationSlice'
import studentQuizReducer from './slice/student/studentQuizSlice'
import studentReviewReducer from './slice/student/studentReviewSlice'
import studentSummaryReducer from './slice/student/studentSummarySlice'
import studentUserReducer from './slice/student/studentUserSlice'
import testimonialReducer from './slice/testimonial/testimonialSlice'
import studentTestimonialReducer from './slice/student/studentTestimonialSlice'
import announcementReducer from './slice/announcement/announcementSlice'
import activityReducer from './slice/activity/activitySlice'
import reportReducer from './slice/report/reportSlice'
import publicReducer from './slice/public/publicSlice'
import materialReducer from './slice/material/materialSlice'
import studentRecordReducer from './slice/studentRecord/studentRecordSlice'
import {setupAuthRefresh} from '../helpers/api_client'

const appReducer = combineReducers({
    auth:authReducer,
    authForm:authFormReducer,
    user:userReducer,
    dashboard:dashboardReducer,
    course:courseReducer,
    category:categoryReducer,
    lesson:lessonReducer,
    comment:commentReducer,
    enrollment:enrollmentReducer,
    review:reviewReducer,
    testimonial:testimonialReducer,
    announcement:announcementReducer,
    activity:activityReducer,
    report:reportReducer,
    material:materialReducer,
    studentRecord:studentRecordReducer,
    studentTestimonial:studentTestimonialReducer,
    revision:revisionReducer,
    examAccess:examAccessReducer,
    marking:markingReducer,
    quiz:quizReducer,
    assignment:assignmentReducer,
    exam:examReducer,
    certificate:certificateReducer,
    notification:notificationReducer,
    batch:batchReducer,
    code:codeReducer,
    link:linkReducer,
    studentAssignment:studentAssignmentReducer,
    studentAuthForm:studentAuthFormReducer,
    studentBatch:studentBatchReducer,
    studentCertificate:studentCertificateReducer,
    studentComment:studentCommentReducer,
    studentCourse:studentCourseReducer,
    studentEnrollment:studentEnrollmentReducer,
    studentExam:studentExamReducer,
    studentLesson:studentLessonReducer,
    studentNotification:studentNotificationReducer,
    studentQuiz:studentQuizReducer,
    studentReview:studentReviewReducer,
    studentSummary:studentSummaryReducer,
    studentUser:studentUserReducer,
    public:publicReducer
})

// a logout forgets everything of the person who was here
function rootReducer(state:ReturnType<typeof appReducer> | undefined , action:UnknownAction){
  if(state && clearUser.match(action)){
    return appReducer({auth:state.auth } , action);
  }
  return appReducer(state , action);
}

export const store = configureStore({
  reducer:rootReducer,
})

setupAuthRefresh({
  getAccessToken:()=>store.getState().auth.accessToken ?? '',
  signOut:()=>{
    store.dispatch(clearUser());
    toast.error('your login has ended, please log in again');
  }
})

let lastUser = store.getState().auth;
let lastDrafts = store.getState().studentQuiz.drafts;
store.subscribe(()=>{
  const {auth , studentQuiz} = store.getState();

  if(studentQuiz.drafts!==lastDrafts){
    lastDrafts = studentQuiz.drafts;
    try{
      localStorage.setItem('lms-admin-quiz' , JSON.stringify(lastDrafts));
    }
    catch{

    }
  }

  if(auth!==lastUser){
    lastUser = auth;
    try{
      localStorage.setItem('lms-admin-user' , JSON.stringify(lastUser));
    }
    catch{

    }
  }
})

// a login or logout in another tab is followed here , the only other place that reads localStorage
window.addEventListener('storage' , (event)=>{
  if(event.key!=='lms-admin-user'){
    return;
  }
  window.location.reload();
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
