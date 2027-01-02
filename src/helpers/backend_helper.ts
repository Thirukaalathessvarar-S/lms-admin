import { get, post, put, patch, del, putFile, getText } from './api_client';
import * as url from './url_helper';
import type { CourseBody, LessonBody, LiveClassBody, QuizBody, AssignmentBody, ChangedFields, ExamBody, StaffBody, ProfileBody, PasswordBody, OverrideBody, CodeSelection, AnswerKind } from '../interfaces/types';
import {getFile} from './api_client'
import type {ListQuery , PageQuery , ReviewBody , PublicCourseQuery , SubmittedAnswer , AnswerValue , StoredFile , TestimonialBody , AnnouncementBody , ActivityQuery} from '../interfaces/types'

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

// Auth
export const postLogin = (data: { email: string; password: string }) => post(`/${url.AUTH}/login`, data);
export const postForgotPassword = (email: string) => post(`/${url.AUTH}/forgot-password`, { email });

// User
export const getMe = (token: string) => get(`/${url.USER}/me`, auth(token));
export const updateMe = (data: ProfileBody, token: string) => patch(`/${url.USER}/me`, data, auth(token));
export const postChangePassword = (data: PasswordBody, token: string) => post(`/${url.USER}/me/change-password`, data, auth(token));
export const getUsers = (skip: number, limit: number, search: string | undefined, role: string | undefined, status: string | undefined, token: string) => get(`/${url.USER}`, { ...auth(token), params: { skip, limit, search, role, status } });
export const postStaffUser = (data: StaffBody, token: string) => post(`/${url.USER}`, data, auth(token));
export const updateUserStatus = (id: string, action: string, token: string) => patch(`/${url.USER}/${id}/${action}`, undefined, auth(token));
export const patchUserRole = (id: string, role: string, token: string) => patch(`/${url.USER}/${id}/role`, { role }, auth(token));
export const deleteUser = (id: string, token: string) => del(`/${url.USER}/${id}`, auth(token));
export const postEraseUser = (id: string, email: string, token: string) => post(`/${url.USER}/${id}/erase`, { email }, auth(token));

// Dashboard
export const getDashboard = (token: string) => get(`/${url.DASHBOARD}`, auth(token));
export const getCourseCompletion = (skip: number, limit: number, token: string) => get(`/${url.DASHBOARD}/${url.COURSE}`, { ...auth(token), params: { skip, limit } });
export const getStudentSummary = (token: string) => get(`/${url.DASHBOARD}/mine`, auth(token));
export const getStudentCourses = (skip: number, limit: number, search: string | undefined, token: string) => get(`/${url.DASHBOARD}/mine/${url.COURSE}`, { ...auth(token), params: { skip, limit, search } });

// Public
export const getPublicCategories = () => get(`/${url.PUBLIC}/${url.COURSE}/categories`);

// Category
export const getCategories = (token: string) => get(`/${url.CATEGORY}`, auth(token));
export const postCategory = (data: { name: string; coverUrl?: string }, token: string) => post(`/${url.CATEGORY}`, data, auth(token));
export const updateCategory = (id: string, data: { coverUrl?: string }, token: string) => patch(`/${url.CATEGORY}/${id}`, data, auth(token));
export const deleteCategory = (id: string, token: string) => del(`/${url.CATEGORY}/${id}`, auth(token));
export const postCategoryCoverUpload = (file: { name: string; type: string; sizeBytes: number }, token: string) => post(`/${url.CATEGORY}/cover-uploads`, file, auth(token));

// Course
export const getCourses = ({ skip, limit, search, sort, token }: PageQuery) => get(`/${url.COURSE}`, { ...auth(token), params: { skip, limit, search, sort } });
export const getMyCourses = ({ skip, limit, search, status, sort, token }: PageQuery) => get(`/${url.COURSE}/mine`, { ...auth(token), params: { skip, limit, search, status, sort } });
export const getPendingCourses = ({ skip, limit, search, sort, token }: PageQuery) => get(`/${url.COURSE}/pending`, { ...auth(token), params: { skip, limit, search, sort } });
export const getCourse = (id: string, token: string) => get(`/${url.COURSE}/${id}`, auth(token));
export const postCourse = (data: CourseBody, token: string) => post(`/${url.COURSE}`, data, auth(token));
export const updateCourse = (id: string, data: CourseBody, token: string) => patch(`/${url.COURSE}/${id}`, data, auth(token));
export const deleteCourse = (id: string, token: string) => del(`/${url.COURSE}/${id}`, auth(token));
export const updateCourseStatus = (id: string, action: string, reviewNote: string | undefined, token: string) => patch(`/${url.COURSE}/${id}/${action}`, reviewNote ? { reviewNote } : undefined, auth(token));

// Lesson
export const getLessons = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/${url.LESSON}`, auth(token));
export const getLesson = (id: string, token: string) => get(`/${url.LESSON}/${id}`, auth(token));
export const postLesson = (courseId: string, data: LessonBody, token: string) => post(`/${url.COURSE}/${courseId}/${url.LESSON}`, data, auth(token));
export const updateLessonOrder = (courseId: string, lessonIds: string[], token: string) => patch(`/${url.COURSE}/${courseId}/${url.LESSON}/order`, { lessonIds }, auth(token));
export const deleteLesson = (id: string, token: string) => del(`/${url.LESSON}/${id}`, auth(token));
export const updateLesson = (id: string, data: ChangedFields, token: string) => patch(`/${url.LESSON}/${id}`, data, auth(token));
export const postLiveClass = (courseId: string, data: LiveClassBody, token: string) => post(`/${url.COURSE}/${courseId}/${url.LIVE_CLASS}`, data, auth(token));
export const updateLiveClassStatus = (id: string, action: string, token: string) => patch(`/${url.LIVE_CLASS}/${id}/${action}`, undefined, auth(token));
export const updateLiveClass = (id: string, data: LiveClassBody, token: string) => patch(`/${url.LIVE_CLASS}/${id}`, data, auth(token));
export const deleteLiveClass = (id: string, token: string) => del(`/${url.LIVE_CLASS}/${id}`, auth(token));
export const getDeletedLiveClasses = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/${url.LIVE_CLASS}/deleted`, auth(token));

// Lesson comments (q&a)
export const getComments = ({ id, skip, limit, search, status, token }: ListQuery) => get(`/${url.LESSON}/${id}/comments`, { ...auth(token), params: { skip, limit, search, status } });
export const getReplies = (commentId: string, skip: number, limit: number, token: string) => get(`/${url.LESSON_COMMENT}/${commentId}/replies`, { ...auth(token), params: { skip, limit } });
export const postComment = (lessonId: string, body: string, parentId: string | undefined, token: string) => post(`/${url.LESSON}/${lessonId}/comments`, parentId ? { body, parentId } : { body }, auth(token));
export const deleteComment = (id: string, token: string) => del(`/${url.LESSON_COMMENT}/${id}`, auth(token));
export const updateComment = (id: string, body: string, token: string) => patch(`/${url.LESSON_COMMENT}/${id}`, { body }, auth(token));
export const postCommentLike = (id: string, token: string) => post(`/${url.LESSON_COMMENT}/${id}/like`, undefined, auth(token));

// Enrollment
export const getCourseStudents = ({ id, skip, limit, search, status, token }: ListQuery) => get(`/${url.COURSE}/${id}/students`, { ...auth(token), params: { skip, limit, search, status } });

// Review
export const getCourseReviews = ({ id, skip, limit, search, token }: ListQuery) => get(`/${url.COURSE}/${id}/${url.REVIEW}`, { ...auth(token), params: { skip, limit, search } });
export const getPendingReviews = (skip: number, limit: number, token: string) => get(`/${url.REVIEW}/pending`, { ...auth(token), params: { skip, limit } });
export const deleteReview = (id: string, token: string) => del(`/${url.REVIEW}/${id}`, auth(token));
export const updateReviewStatus = (id: string, action: string, token: string) => patch(`/${url.REVIEW}/${id}/${action}`, undefined, auth(token));

// Revision
export const getPendingRevisions = (skip: number, limit: number, token: string) => get(`/${url.REVISION}/pending`, { ...auth(token), params: { skip, limit } });
export const updateRevisionStatus = (id: string, action: string, reviewNote: string | undefined, token: string) => patch(`/${url.REVISION}/${id}/${action}`, reviewNote ? { reviewNote } : undefined, auth(token));
export const getCourseRevision = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/revision`, auth(token));
export const getRevision = (id: string, token: string) => get(`/${url.REVISION}/${id}`, auth(token));
export const deleteRevision = (id: string, token: string) => del(`/${url.REVISION}/${id}`, auth(token));

// Quiz
export const getQuizzes = (lessonId: string, token: string) => get(`/${url.LESSON}/${lessonId}/${url.QUIZ}`, auth(token));
export const postQuiz = (lessonId: string, data: QuizBody, token: string) => post(`/${url.LESSON}/${lessonId}/${url.QUIZ}`, data, auth(token));
export const deleteQuiz = (id: string, token: string) => del(`/${url.QUIZ}/${id}`, auth(token));
export const getQuiz = (id: string, token: string) => get(`/${url.QUIZ}/${id}`, auth(token));
export const updateQuiz = (id: string, data: ChangedFields, token: string) => patch(`/${url.QUIZ}/${id}`, data, auth(token));
export const getQuizAttempt = (attemptId: string, token: string) => get(`/${url.QUIZ_ATTEMPT}/${attemptId}`, auth(token));
export const getQuizAttempts = ({ id, skip, limit, search, status, token }: ListQuery) => get(`/${url.QUIZ}/${id}/attempts`, { ...auth(token), params: { skip, limit, search, status } });

// Assignment
export const getAssignments = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/${url.ASSIGNMENT}`, auth(token));
export const getAssignment = (id: string, token: string) => get(`/${url.ASSIGNMENT}/${id}`, auth(token));
export const postAssignment = (courseId: string, data: AssignmentBody, token: string) => post(`/${url.COURSE}/${courseId}/${url.ASSIGNMENT}`, data, auth(token));
export const deleteAssignment = (id: string, token: string) => del(`/${url.ASSIGNMENT}/${id}`, auth(token));
export const updateAssignment = (id: string, data: ChangedFields, token: string) => patch(`/${url.ASSIGNMENT}/${id}`, data, auth(token));
export const getDeletedAssignments = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/${url.ASSIGNMENT}/deleted`, auth(token));
export const updateRestoreAssignment = (id: string, token: string) => patch(`/${url.ASSIGNMENT}/${id}/restore`, undefined, auth(token));
export const getSubmission = (id: string, token: string) => get(`/${url.SUBMISSION}/${id}`, auth(token));
export const getSubmissionFile = (id: string, key: string, token: string) => get(`/${url.SUBMISSION}/${id}/file`, { ...auth(token), params: { key } });
export const getSubmissions = ({ id, skip, limit, search, status, token }: ListQuery) => get(`/${url.ASSIGNMENT}/${id}/submissions`, { ...auth(token), params: { skip, limit, search, status } });
export const updateGrade = (submissionId: string, marks: number, feedback: string, token: string) => patch(`/${url.SUBMISSION}/${submissionId}/grade`, { marks, feedback: feedback === '' ? null : feedback }, auth(token));
export const updateReturn = (submissionId: string, token: string) => patch(`/${url.SUBMISSION}/${submissionId}/return`, undefined, auth(token));

// Exam
export const getExams = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/${url.EXAM}`, auth(token));
export const postExam = (courseId: string, data: ExamBody, token: string) => post(`/${url.COURSE}/${courseId}/${url.EXAM}`, data, auth(token));
export const deleteExam = (id: string, token: string) => del(`/${url.EXAM}/${id}`, auth(token));
export const getExam = (id: string, token: string) => get(`/${url.EXAM}/${id}`, auth(token));
export const updateExam = (id: string, data: ChangedFields, token: string) => patch(`/${url.EXAM}/${id}`, data, auth(token));
export const getDeletedExams = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/${url.EXAM}/deleted`, auth(token));
export const updateRestoreExam = (id: string, token: string) => patch(`/${url.EXAM}/${id}/restore`, undefined, auth(token));
export const getExamBatches = (examId: string, token: string) => get(`/${url.EXAM}/${examId}/${url.BATCH}`, auth(token));
export const putExamBatch = (examId: string, batchId: string, data: { opensAt: string; closesAt: string }, token: string) => put(`/${url.EXAM}/${examId}/${url.BATCH}/${batchId}`, data, auth(token));
export const deleteExamBatch = (examId: string, batchId: string, token: string) => del(`/${url.EXAM}/${examId}/${url.BATCH}/${batchId}`, auth(token));
export const getExamOverrides = (examId: string, skip: number, limit: number, token: string) => get(`/${url.EXAM}/${examId}/overrides`, { ...auth(token), params: { skip, limit } });
export const postExamOverride = (examId: string, data: OverrideBody, token: string) => post(`/${url.EXAM}/${examId}/overrides`, data, auth(token));
export const updateExamOverride = (id: string, data: OverrideBody, token: string) => patch(`/${url.EXAM_OVERRIDE}/${id}`, data, auth(token));
export const deleteExamOverride = (id: string, token: string) => del(`/${url.EXAM_OVERRIDE}/${id}`, auth(token));
export const getExamAttempts = ({ id, skip, limit, search, status, token }: ListQuery) => get(`/${url.EXAM}/${id}/attempts`, { ...auth(token), params: { skip, limit, search, status } });
export const getExamAttempt = (attemptId: string, token: string) => get(`/${url.EXAM_ATTEMPT}/${attemptId}`, { ...auth(token), timeout: 10000 });
export const getExamAnswerFile = (answerId: string, key: string, token: string) => get(`/${url.EXAM_ANSWER}/${answerId}/file`, { ...auth(token), params: { key } });
export const getExamRerunList = (examId: string, token: string) => get(`/${url.EXAM}/${examId}/code-answers/to-rerun`, auth(token));
export const putExamRerun = (answerId: string, passedTests: boolean[], token: string) => put(`/${url.EXAM_ANSWER}/${answerId}/rerun`, { passedTests }, auth(token));
export const updateExamMarks = (answerId: string, data: { points?: number; feedback: string | null }, token: string) => patch(`/${url.EXAM_ANSWER}/${answerId}/marks`, data, auth(token));
export const postExamAttemptPublish = (attemptId: string, token: string) => post(`/${url.EXAM_ATTEMPT}/${attemptId}/publish`, undefined, auth(token));
export const postExamResults = (examId: string, token: string) => post(`/${url.EXAM}/${examId}/publish-results`, undefined, auth(token));

// Marking , the same routes for quiz answers and exam answers
const answerPath = (kind: AnswerKind) => (kind === 'quiz' ? url.QUIZ_ANSWER : url.EXAM_ANSWER);
export const getCodeAnswers = (kind: AnswerKind, id: string, selection: CodeSelection, token: string) => get(`/${kind === 'quiz' ? url.QUIZ : url.EXAM}/${id}/code-answers`, { ...auth(token), params: { selection, limit: 50 } });
export const updateAnswerFlag = (kind: AnswerKind, id: string, isFlagged: boolean, token: string) => patch(`/${answerPath(kind)}/${id}/flag`, { isFlagged }, auth(token));
export const getPenaltyLogs = (kind: AnswerKind, id: string, token: string) => get(`/${answerPath(kind)}/${id}/penalty-logs`, auth(token));
export const putPenalty = (kind: AnswerKind, id: string, isSuggestion: boolean, data: { penaltyPoints: number; reason: string }, token: string) => put(`/${answerPath(kind)}/${id}/${isSuggestion ? 'penalty-suggestion' : 'penalty'}`, data, auth(token));
export const deletePenalty = (kind: AnswerKind, id: string, isSuggestion: boolean, token: string) => del(`/${answerPath(kind)}/${id}/${isSuggestion ? 'penalty-suggestion' : 'penalty'}`, auth(token));

// Question files (hotspot images , csv tables) and the storage bucket
export const postCoverUpload = (file: { name: string; type: string; sizeBytes: number }, token: string) => post(`/${url.COURSE}/cover-uploads`, file, auth(token));
export const postQuestionUpload = (courseId: string, file: { name: string; type: string; sizeBytes: number }, token: string) => post(`/${url.COURSE}/${courseId}/question-uploads`, file, auth(token));
export const putStorageFile = (uploadUrl: string, file: File, contentType: string, onProgress?: (percent: number) => void) => putFile(uploadUrl, file, contentType, onProgress);
export const getStorageText = (signedUrl: string) => getText(signedUrl);
export const getSampleDatabases = (token: string) => get(`/${url.DATASET}/samples`, auth(token));

// Batches
export const getBatches = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/${url.BATCH}`, auth(token));
export const postBatch = (courseId: string, name: string, token: string) => post(`/${url.COURSE}/${courseId}/${url.BATCH}`, { name }, auth(token));
export const postBatchSplit = (courseId: string, token: string) => post(`/${url.COURSE}/${courseId}/${url.BATCH}/split`, undefined, auth(token));
export const getBatch = (id: string, token: string) => get(`/${url.BATCH}/${id}`, auth(token));
export const updateBatch = (id: string, name: string, token: string) => patch(`/${url.BATCH}/${id}`, { name }, auth(token));
export const deleteBatch = (id: string, token: string) => del(`/${url.BATCH}/${id}`, auth(token));
export const getBatchStudents = (id: string, token: string) => get(`/${url.BATCH}/${id}/students`, auth(token));
export const putBatchStudent = (id: string, studentId: string, token: string) => put(`/${url.BATCH}/${id}/students/${studentId}`, undefined, auth(token));
export const deleteBatchStudent = (id: string, studentId: string, token: string) => del(`/${url.BATCH}/${id}/students/${studentId}`, auth(token));

// Certificate
export const getVerifiedCertificate = (code: string) => get(`/${url.CERTIFICATE}/verify/${code}`);
export const updateRevokeCertificate = (code: string, revokeReason: string, token: string) => patch(`/${url.CERTIFICATE}/${code}/revoke`, { revokeReason }, auth(token));

// Notification
export const getNotifications = (skip: number, limit: number, token: string) => get(`/${url.NOTIFICATION}`, { ...auth(token), params: { skip, limit } });
export const getUnreadCount = (token: string) => get(`/${url.NOTIFICATION}/unread-count`, auth(token));
export const updateNotificationRead = (id: string, token: string) => patch(`/${url.NOTIFICATION}/${id}/read`, undefined, auth(token));
export const updateReadAll = (token: string) => patch(`/${url.NOTIFICATION}/read-all`, undefined, auth(token));

// student side
export const postRegister = (data: { firstName: string; lastName: string; email: string; password: string }) => post(`/${url.AUTH}/register`, data);

export const postResetPassword = (token: string, newPassword: string) => post(`/${url.AUTH}/reset-password`, { token, newPassword });

export const postVerifyEmail = (token: string) => post(`/${url.AUTH}/verify-email`, { token });

export const postResendVerification = (email: string) => post(`/${url.AUTH}/resend-verification`, { email });

// Public
export const getPublicCourses = (query: PublicCourseQuery) => get(`/${url.PUBLIC}/${url.COURSE}`, { params: query });

export const getPublicCourse = (slug: string) => get(`/${url.PUBLIC}/${url.COURSE}/${slug}`);

export const getPublicLessons = (slug: string) => get(`/${url.PUBLIC}/${url.COURSE}/${slug}/lessons`);

export const getPublicReviews = (slug: string, skip: number, limit: number) => get(`/${url.PUBLIC}/${url.COURSE}/${slug}/reviews`, { params: { skip, limit } });

export const getLessonPreview = (lessonId: string) => get(`/${url.PUBLIC}/${url.LESSON}/${lessonId}/preview`);

export const getPublicTeacher = (teacherId: string) => get(`/${url.PUBLIC}/teachers/${teacherId}`);

export const updateProgress = (id: string, fromSeconds: number, toSeconds: number, token: string) => patch(`/${url.LESSON}/${id}/progress`, { fromSeconds, toSeconds }, auth(token));

// Lesson comments (q&a)
export const studentGetComments = (lessonId: string, token: string) => get(`/${url.LESSON}/${lessonId}/comments`, { ...auth(token), params: { limit: 50 } });

export const studentGetReplies = (commentId: string, token: string) => get(`/${url.LESSON_COMMENT}/${commentId}/replies`, { ...auth(token), params: { limit: 50 } });

// Enrollment
export const postEnrollment = (courseId: string, token: string) => post(`/${url.ENROLLMENT}`, { courseId }, auth(token));

export const getMyEnrollments = (skip: number, limit: number, token: string) => get(`/${url.ENROLLMENT}/mine`, { ...auth(token), params: { skip, limit } });

export const cancelEnrollment = (id: string, token: string) => patch(`/${url.ENROLLMENT}/${id}/cancel`, undefined, auth(token));

// Review
export const getMyReview = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/${url.REVIEW}/mine`, auth(token));

export const postReview = (data: ReviewBody, token: string) => post(`/${url.REVIEW}`, data, auth(token));

export const updateReview = (id: string, data: { rating: number; body: string }, token: string) => patch(`/${url.REVIEW}/${id}`, data, auth(token));

export const postQuizAttempt = (quizId: string, token: string) => post(`/${url.QUIZ}/${quizId}/attempts`, undefined, auth(token));

export const getMyQuizAttempts = (quizId: string, token: string) => get(`/${url.QUIZ}/${quizId}/attempts/mine`, auth(token));

export const postQuizSubmit = (attemptId: string, answers: SubmittedAnswer[], token: string) => post(`/${url.QUIZ_ATTEMPT}/${attemptId}/submit`, { answers }, auth(token));

export const getMySubmission = (assignmentId: string, token: string) => get(`/${url.ASSIGNMENT}/${assignmentId}/submission`, auth(token));

export const putSubmission = (assignmentId: string, textAnswer: string, files: StoredFile[], token: string) => put(`/${url.ASSIGNMENT}/${assignmentId}/submission`, { textAnswer, files }, auth(token));

export const postSubmissionUpload = (assignmentId: string, file: { name: string; type: string; sizeBytes: number }, token: string) => post(`/${url.ASSIGNMENT}/${assignmentId}/submission/uploads`, file, auth(token));

export const postSubmissionSubmit = (assignmentId: string, token: string) => post(`/${url.ASSIGNMENT}/${assignmentId}/submission/submit`, undefined, auth(token));

export const postExamAttempt = (examId: string, token: string) => post(`/${url.EXAM}/${examId}/attempts`, undefined, auth(token));

export const getMyExamAttempts = (examId: string, token: string) => get(`/${url.EXAM}/${examId}/attempts/mine`, auth(token));

export const putExamAnswer = (attemptId: string, questionId: string, answer: AnswerValue | null, token: string) => put(`/${url.EXAM_ATTEMPT}/${attemptId}/answers/${questionId}`, { answer }, auth(token));

export const studentGetExamAnswerFile = (id: string, key: string, token: string) => get(`/${url.EXAM_ANSWER}/${id}/file`, { ...auth(token), params: { key } });

export const postExamAnswerUpload = (attemptId: string, questionId: string, file: { name: string; type: string; sizeBytes: number }, token: string) => post(`/${url.EXAM_ATTEMPT}/${attemptId}/answers/${questionId}/uploads`, file, auth(token));

export const postExamSubmit = (attemptId: string, token: string) => post(`/${url.EXAM_ATTEMPT}/${attemptId}/submit`, undefined, { ...auth(token), timeout: 10000 });

// Batches
export const getMyBatch = (courseId: string, token: string) => get(`/${url.COURSE}/${courseId}/${url.BATCH}/mine`, auth(token));

// Certificate
export const getMyCertificates = (skip: number, limit: number, token: string) => get(`/${url.CERTIFICATE}/mine`, { ...auth(token), params: { skip, limit } });

export const getCertificateFile = (id: string, token: string) => getFile(`/${url.CERTIFICATE}/${id}/download`, auth(token));

// Testimonial
export const getMyTestimonial = (token: string) => get(`/${url.TESTIMONIAL}/mine`, auth(token));
export const postTestimonial = (data: TestimonialBody, token: string) => post(`/${url.TESTIMONIAL}`, data, auth(token));
export const patchMyTestimonial = (data: TestimonialBody, token: string) => patch(`/${url.TESTIMONIAL}/mine`, data, auth(token));
export const deleteMyTestimonial = (token: string) => del(`/${url.TESTIMONIAL}/mine`, auth(token));
export const getTestimonials = (status: string, skip: number, limit: number, token: string) => get(`/${url.TESTIMONIAL}`, { ...auth(token), params: { status, skip, limit } });
export const patchTestimonialStatus = (id: string, action: string, token: string) => patch(`/${url.TESTIMONIAL}/${id}/${action}`, undefined, auth(token));

// Announcement
export const getRecipientCount = (audience: string, token: string) => get(`/${url.ANNOUNCEMENT}/recipient-count`, { ...auth(token), params: { audience } });
export const getAnnouncements = (skip: number, limit: number, token: string) => get(`/${url.ANNOUNCEMENT}`, { ...auth(token), params: { skip, limit } });
export const postAnnouncement = (data: AnnouncementBody, token: string) => post(`/${url.ANNOUNCEMENT}`, data, auth(token));
export const deleteCourseStudent = (courseId: string, studentId: string, token: string) => del(`/${url.COURSE}/${courseId}/students/${studentId}`, auth(token));

// Student record
export const getStudentAccount = (id: string, token: string) => get(`/${url.STUDENT}/${id}`, auth(token));
export const getStudentRecords = (id: string, part: string, skip: number, limit: number, token: string) => get(`/${url.STUDENT}/${id}/${part}`, { ...auth(token), params: { skip, limit } });
export const getStudentCertificateFile = (studentId: string, id: string, token: string) => getFile(`/${url.STUDENT}/${studentId}/certificates/${id}/download`, auth(token));

// Lesson files
export const getMaterials = (lessonId: string, token: string) => get(`/${url.LESSON}/${lessonId}/materials`, auth(token));
export const postMaterialUpload = (lessonId: string, file: { name: string; type: string; sizeBytes: number }, token: string) => post(`/${url.LESSON}/${lessonId}/materials/uploads`, file, auth(token));
export const postMaterial = (lessonId: string, file: StoredFile, token: string) => post(`/${url.LESSON}/${lessonId}/materials`, file, auth(token));
export const getMaterialFile = (id: string, token: string) => get(`/${url.MATERIAL}/${id}/download`, auth(token));
export const deleteMaterial = (id: string, token: string) => del(`/${url.MATERIAL}/${id}`, auth(token));

// Activity log
export const getActivity = ({token , ...params}: ActivityQuery) => get(`/${url.ACTIVITY}`, { ...auth(token), params });

// Reports
export const getEnrollmentReport = (token: string) => get(`/${url.REPORT}/enrollments`, auth(token));
export const getCourseReport = (skip: number, limit: number, token: string) => get(`/${url.REPORT}/courses`, { ...auth(token), params: { skip, limit } });
export const getTeacherReport = (skip: number, limit: number, token: string) => get(`/${url.REPORT}/teachers`, { ...auth(token), params: { skip, limit } });
