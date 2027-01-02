// every type of the app , one file (his rule for these projects)

// api
// the part of an axios error the app reads , nest sends one message or a list
export type ApiError = {
    response?:{status?:number; headers?:{[name:string]:string}; data?:{message?:string | string[]}};
}

// what every call resolves to , the interceptor returns the body itself
export type ApiBody = {
    success:boolean;
    statusCode:number;
    data:any;                   // each endpoint sends its own shape , the thunk gives it its type
    message?:string;
    total?:number;              // paged lists only
    hasMore?:boolean;
    counts?:FilterCounts;       // lists with filters only
}

// what the api client needs from the store , set once by store.ts
export type AuthHandlers = {
    getAccessToken:()=>string;
    signOut:()=>void;
}

export type UserListQuery = {
    skip:number;
    limit:number;
    search?:string;
    role?:string;
    token:string;
    status?:string;
}

export type PageQuery = {
    skip:number;
    limit:number;
    token:string;
    search?:string;
    status?:string;
    sort?:string;
}

// one page of a list under a course , a lesson , a quiz , an assignment or an exam
export type ListQuery = PageQuery & {
    id:string;
}

export type FilterCounts = {[filter:string]:number}

// a page of a list , the counts cover every row that matches the search
export type CountedPage<Item> = {
    items:Item[];
    total:number;
    counts:FilterCounts;
}

// the list that was asked for last
export type ListMark = {
    id:string;
    key:string;
    counts:FilterCounts;                // no "all" = not known yet
    edits:number;                       // goes up when a row is changed , the page then reads the list again
}

// user and auth
export type Role = 'super_admin' | 'admin' | 'teacher' | 'student'

export type User = {
    id:string;
    firstName:string;
    lastName:string;
    email:string;
    role:Role;
    status:'active' | 'suspended' | 'removed';
    avatarUrl:string | null;
    isEmailVerified:boolean;
    createdAt:string;
}

export type Auth = {
    accessToken:string | null;
    user:User | null;
}

export type LoginResult = {
    accessToken:string;
    user:User;
}

export type AuthState = {
    loading:boolean;
    error:string;
    message:string;
}

export type UserState = {
    items:User[];
    total:number;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

// courses
export type CourseLevel = 'beginner' | 'intermediate' | 'advanced'

export type Course = {
    id:string;
    title:string;
    slug:string;
    description:string;
    thumbnailUrl:string | null;
    category:string;
    level:CourseLevel;
    price:number;
    teacherId:string;
    status:string;
    reviewNote:string | null;
    ratingAverage:number;
    ratingCount:number;
    publishedAt:string | null;
    createdAt:string;
    revisionId:string | null;
}

export type CourseBody = {
    title:string;
    description:string;
    category:string;
    level:CourseLevel;
    price:number;
    thumbnailUrl?:string;
}

export type CourseState = {
    items:Course[];             // the catalogue (/courses)
    total:number;
    mine:Course[];              // a teacher's own courses
    mineTotal:number;
    pending:Course[];           // waiting for an admin
    pendingTotal:number;
    mark:ListMark;
    waiting:WaitingCounts;
    detail:Course | null;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type Category = {
    id:string;
    name:string;
    coverUrl:string | null;
}

// what a visitor or student sees , only categories with a live course
export type PublicCategory = {
    name:string;
    coverUrl:string | null;
    courseCount:number;
}

export type CategoryState = {
    items:Category[];
    loading:boolean;
    error:string;
    saving:boolean;
}

export type SaveCategoryQuery = {
    id?:string;                 // none = a new category
    name:string;
    coverFile:File | null;
    token:string;
}

export type CategoryCardProps = {
    category:Category;
    onEdit:()=>void;
    onDelete:()=>void;
}

export type CategoryModalProps = {
    category:Category | null;   // null = a new category
    onClose:()=>void;
}

export type CategoryValues = {
    name:string;
}

export type WaitingCounts = {
    courses:number;
    changes:number;
    reviews:number;
    testimonials:number;
}

export type SaveCourseQuery = {
    id?:string;                 // none = a new course
    body:CourseBody;
    coverFile:File | null;      // a picked picture , uploaded before the save
    token:string;
}

export type CourseAction = 'submit' | 'publish' | 'unpublish' | 'approve' | 'reject' | 'request-changes'

export type CourseActionQuery = {
    id:string;
    action:CourseAction;
    reviewNote?:string;
    token:string;
}

export type IdQuery = {
    id:string;
    token:string;
}

// lessons
export type Progress = {
    lastPositionSeconds:number;
    watchedSeconds:number;
    isVideoFinished:boolean;
    completedAt:string | null;
}

export type Lesson = {
    id:string;
    courseId:string;
    title:string;
    order:number;
    type:'video' | 'live';
    videoUrl:string | null;
    durationSeconds:number | null;
    notes:string | null;
    isFreePreview:boolean;
    section:string | null;
    isDraft:boolean;                    // hidden from students
    isRequired:boolean;                 // counts for completing the course
    isDownloadable:boolean;
    thumbnailUrl:string | null;
    transcript:string | null;
    startsAt:string | null;
    durationMinutes:number | null;
    meetingUrl:string | null;
    recordingUrl:string | null;
    cancelledAt:string | null;
    progress:Progress | null;
    revisionId:string | null;
    isUnlocked?:boolean;
}

export type LessonBody = {
    title:string;
    order:number;
    videoUrl:string;
    durationSeconds:number;
    notes?:string;
    isFreePreview:boolean;
    section?:string;
    isDraft?:boolean;
    isRequired?:boolean;
    isDownloadable?:boolean;
    thumbnailUrl?:string;
    transcript?:string;
}

export type LiveClassBody = {
    title:string;
    order:number;
    meetingUrl?:string;         // left out = the saved link stays
    startsAt:string;
    durationMinutes:number;
    notes?:string;
    recordingUrl?:string;       // a change only , after the class
}

export type LessonState = {
    listId:string;              // the course whose lessons are in the list
    items:Lesson[];
    deleted:Lesson[];           // deleted live classes , they can come back
    detail:Lesson | null;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

// the fields of a change , a missing field stays as it is
export type ChangedFields = {[field:string]:unknown}

export type SaveLessonQuery = {
    courseId:string;
    id?:string;                 // set = change this lesson
    saved?:Lesson;                 // the item before this change
    body:LessonBody;
    token:string;
}

export type SaveLiveClassQuery = {
    courseId:string;
    id?:string;                 // set = change this class
    body:LiveClassBody;
    token:string;
}

// q&a under a lesson
export type Comment = {
    id:string;
    lessonId:string;
    parentId:string | null;
    body:string;
    authorId:string;
    authorName:string;
    authorRole:Role;
    isEdited:boolean;
    isApproved:boolean;         // false = the teacher has not answered yet
    likesCount:number;
    createdAt:string;
}

export type CommentState = {
    items:Comment[];
    total:number;
    mark:ListMark;
    replies:Comment[];
    repliesLoading:boolean;
    repliesError:string;
    loading:boolean;
    error:string;
    saving:boolean;
}

export type CommentQuery = {
    lessonId:string;
    body:string;
    parentId?:string;
    token:string;
}

// questions , shared by quizzes and exams
export type QuestionType = 'single' | 'multiple' | 'true_false' | 'fill_blank' | 'matching' | 'ordering' | 'hotspot' | 'code' | 'essay' | 'file_upload'

export type OptionContent = {
    body:string;
    isCorrect:boolean;
}

export type FileType = 'pdf' | 'docx' | 'zip' | 'jpg' | 'png' | 'csv' | 'pptx' | 'xlsx'

export type CodeLanguage = 'python' | 'javascript' | 'sql'

// a file kept in the storage bucket , the database keeps only this
export type StoredFile = {
    key:string;
    name:string;
    type:FileType;
    sizeBytes:number;
}

// the browser sends the file to uploadUrl , then the file goes back to the api unchanged
export type UploadLink = {
    file:StoredFile;
    uploadUrl:string;
    contentType:string;
}

// coverUrl is saved as the course thumbnailUrl once the picture is uploaded
export type CoverUploadLink = {
    uploadUrl:string;
    contentType:string;
    coverUrl:string;
}

export type CodeTestCase = {
    input:string;
    expectedOutput:string;
    isHidden:boolean;
}

export type SqlCell = string | number | boolean | null

// the settings of every question type in one shape , each type fills its own fields
export type QuestionSettings = {
    blanks?:string[][];                             // fill blank : the accepted answers of each blank
    pairs?:{left:string; right:string}[];           // matching
    items?:string[];                                // ordering , in the right order
    image?:StoredFile;                              // hotspot
    area?:{leftPercent:number; topPercent:number; widthPercent:number; heightPercent:number};
    language?:CodeLanguage;                         // code
    starterCode?:string;
    referenceSolution?:string;
    testCases?:CodeTestCase[];
    sampleDatabase?:string;
    csvFile?:StoredFile;
    correctQuery?:string;
    expectedRows?:SqlCell[][];
    isOrderImportant?:boolean;
    allowedFileTypes?:FileType[];                   // file upload
    maxFileSizeBytes?:number;
}

export type QuestionContent = {
    id?:string;
    body:string;
    type:QuestionType;
    settings:QuestionSettings;
    explanation:string | null;
    options:OptionContent[];
    marks?:number;
}

// what a student gets , nothing that gives the answer away (code keeps its tests , the browser runs them)
export type StudentSettings = {
    blankCount?:number;
    lefts?:string[];
    rights?:string[];
    items?:string[];
    imageUrl?:string;
    language?:CodeLanguage;
    starterCode?:string;
    testCases?:CodeTestCase[];
    sampleDatabase?:string;
    csvUrl?:string;
    expectedRows?:SqlCell[][];
    isOrderImportant?:boolean;
    allowedFileTypes?:FileType[];
    maxFileSizeBytes?:number;
}

export type StudentQuestion = {
    id:string;
    type:QuestionType;
    body:string;
    options:{id:string; body:string}[];
    settings:StudentSettings;
}

// one answer of any type , the api checks it against the question type
export type AnswerValue = {
    optionIds?:string[];
    blanks?:string[];
    matches?:string[];
    items?:string[];
    xPercent?:number;
    yPercent?:number;
    code?:string;
    passedTests?:boolean[];
    text?:string;
    files?:StoredFile[];
}

export type AnswerResult = {
    answerId:string;
    question:StudentQuestion;
    answer:AnswerValue | null;
    points:number | null;
    correctOptionIds:string[];
    correctSettings:QuestionSettings;
    explanation:string | null;
    penaltyPoints:number | null;
    penaltyReason:string | null;
    maxMarks?:number;                   // exams only
    feedback?:string | null;
}

// quizzes
export type Quiz = {
    id:string;
    lessonId:string;
    title:string;
    type:'normal' | 'practice';
    timeLimitSeconds:number | null;
    passPercent:number;
    isRequired:boolean;
    revisionId:string | null;
    questions?:QuestionContent[];
}

export type QuizBody = {
    title:string;
    type:'normal' | 'practice';
    timeLimitSeconds:number | null;
    passPercent:number;
    isRequired:boolean;
    questions:QuestionContent[];
}

export type QuizAttempt = {
    id:string;
    quizId:string;
    studentId:string;
    status:string;
    passPercent:number;
    scorePercent:number | null;
    isPassed:boolean;
    startedAt:string;
    submittedAt:string | null;
    questions?:StudentQuestion[];
    results?:AnswerResult[];
}

export type QuizState = {
    listId:string;                      // the lesson whose quizzes are in the list
    items:Quiz[];
    detail:Quiz | null;                 // one quiz with its questions , for editing
    attempt:QuizAttempt | null;
    attemptError:string;
    attempts:QuizAttempt[];
    attemptTotal:number;
    mark:ListMark;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type SaveQuizQuery = {
    lessonId:string;
    id?:string;                         // set = change this quiz
    saved?:Quiz;                 // the item before this change
    body:QuizBody;
    token:string;
}

// assignments
export type Assignment = {
    id:string;
    courseId:string;
    lessonId:string | null;
    title:string;
    instructions:string;
    dueAt:string;
    cutOffAt:string | null;
    isPublished:boolean;
    isRequired:boolean;
    maxMarks:number;
    passMarks:number;
    allowsText:boolean;
    allowsFiles:boolean;
    allowedFileTypes:FileType[];
    maxFileSizeBytes:number;
    unlockLessonId:string | null;
    revisionId:string | null;
}

export type AssignmentBody = {
    lessonId:string | null;
    unlockLessonId:string | null;
    title:string;
    instructions:string;
    dueAt:string;
    cutOffAt:string | null;
    maxMarks:number;
    passMarks:number;
    isPublished:boolean;
    isRequired:boolean;
    allowsText:boolean;
    allowsFiles:boolean;
    allowedFileTypes:FileType[];
    maxFileSizeBytes:number;
}

export type Submission = {
    id:string;
    assignmentId:string;
    studentId:string;
    status:string;
    textAnswer:string | null;
    files:StoredFile[];
    marks:number | null;
    feedback:string | null;
    isLate:boolean;
    submittedAt:string | null;
    gradedAt:string | null;
}

export type AssignmentState = {
    listId:string;
    items:Assignment[];
    deleted:Assignment[];
    detail:Assignment | null;
    submissions:Submission[];
    submissionTotal:number;
    mark:ListMark;
    missingId:string;                   // a link asked for this work , it did not load
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type SaveAssignmentQuery = {
    courseId:string;
    id?:string;                 // set = change this assignment
    saved?:Assignment;                 // the item before this change
    body:AssignmentBody;
    token:string;
}

export type FileLinkQuery = {
    id:string;                  // the submission or the exam answer
    file:StoredFile;
    token:string;
}

export type GradeQuery = {
    submissionId:string;
    marks:number;
    feedback:string;
    token:string;
}

// exams
export type Exam = {
    id:string;
    courseId:string;
    title:string;
    instructions:string;
    isPublished:boolean;
    isMandatory:boolean;
    mode:'self_paced' | 'batch';
    windowDays:number | null;
    timeLimitSeconds:number;
    questionCount:number;
    passPercent:number;
    maxAttempts:number;
    retryWaitHours:number;
    revisionId:string | null;
    questions?:QuestionContent[];
    isUnlocked?:boolean;        // student only
    opensAt?:string | null;
    closesAt?:string | null;
}

export type ExamBody = {
    title:string;
    instructions:string;
    isPublished:boolean;
    isMandatory:boolean;
    mode:'self_paced' | 'batch';
    windowDays:number | null;   // a self-paced exam stays open this many days after it unlocks
    timeLimitSeconds:number;
    questionCount:number;       // how many of the pool each student gets
    passPercent:number;
    maxAttempts:number;
    retryWaitHours:number;
    questions:QuestionContent[];
}

export type ExamQuestion = StudentQuestion & {
    answer:AnswerValue | null;
}

export type ExamAttempt = {
    id:string;
    examId:string;
    studentId:string;
    status:string;
    scorePercent:number | null;
    isPassed:boolean | null;
    startedAt:string;
    deadlineAt:string;
    submittedAt:string | null;
    passPercent:number;
    publishedAt:string | null;
    questions?:ExamQuestion[];
    results?:AnswerResult[];
    answers?:ReviewAnswer[];    // staff only
}

export type ExamState = {
    listId:string;
    items:Exam[];
    deleted:Exam[];
    detail:Exam | null;         // one exam with its pool , for editing
    attempt:ExamAttempt | null;
    attemptError:string;
    courseIds:{[examId:string]:string};     // looked up for links without a course
    attempts:ExamAttempt[];
    attemptTotal:number;
    mark:ListMark;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type SaveExamQuery = {
    courseId:string;
    id?:string;                 // set = change this exam
    saved?:Exam;                 // the item before this change
    body:ExamBody;
    token:string;
}

// enrollments , reviews , certificates , notifications
export type Enrollment = {
    id:string;
    courseId:string;
    status:string;
    type:string;
    progressPercent:number;
    isInactive:boolean;
    enrolledAt:string;
    completedAt:string | null;
}

export type CourseStudent = {
    studentId:string;
    studentName:string;
    status:string;
    accountStatus:User['status'];
    progressPercent:number;
    enrolledAt:string;
    lastAccessedAt:string | null;
    completedAt:string | null;
}

export type EnrollmentState = {
    students:CourseStudent[];
    total:number;
    mark:ListMark;
    names:{[studentId:string]:string};      // the lists of work know only the student id
    savingId:string | null;             // the student being removed
    loading:boolean;
    error:string;
}

export type Review = {
    id:string;
    courseId:string;
    rating:number;
    body:string;
    status:string;
    studentName:string;
    createdAt:string;
}

export type ReviewState = {
    items:Review[];
    total:number;
    mark:ListMark;
    pending:Review[];
    pendingTotal:number;
    loading:boolean;
    error:string;
    savingId:string | null;
}

export type ReviewActionQuery = {
    id:string;
    action:'approve' | 'reject';
    token:string;
}

export type Revision = {
    id:string;
    courseId:string;
    courseTitle:string;
    status:string;
    reviewNote:string | null;
    createdAt:string;
}

// one changed lesson , quiz , assignment or exam , only its changed fields
export type RevisionItem = {
    id:string;
    isNew:boolean;
    action:string;
    content:{[field:string]:unknown};
}

export type RevisionDetail = Revision & {
    course:{[field:string]:unknown};    // an empty field was not changed
    lessons:RevisionItem[];
    quizzes:RevisionItem[];
    assignments:RevisionItem[];
    exams:RevisionItem[];
}

export type RevisionState = {
    pending:Revision[];
    pendingTotal:number;
    open:RevisionDetail | null;         // the teacher's open changes , or the one an admin opened
    checkedId:string;                   // the course whose open changes were read , also when it has none
    changeCount:number;                 // goes up on every saved change to the course , the panel reads the revision again
    loading:boolean;
    error:string;
    savingId:string | null;
}

export type RevisionActionQuery = {
    id:string;
    action:'approve' | 'reject' | 'request-changes' | 'submit';
    reviewNote?:string;
    token:string;
}

export type Certificate = {
    id:string;
    certificateCode:string;
    courseId:string;
    studentName:string;
    courseTitle:string;
    teacherName:string;
    issuedAt:string;
    revokedAt:string | null;
    revokeReason:string | null;
}

export type VerifiedCertificate = {
    studentName:string;
    courseTitle:string;
    teacherName:string;
    issuedAt:string;
    validity:'valid' | 'revoked';
}

export type CertificateState = {
    verified:VerifiedCertificate | null;
    loading:boolean;
    error:string;
    savingId:string | null;
}

export type RevokeQuery = {
    code:string;
    reason:string;
    token:string;
}

export type Notification = {
    id:string;
    title:string;
    body:string;
    event:string;
    link:string;
    readAt:string | null;
    createdAt:string;
}

export type NotificationState = {
    items:Notification[];
    total:number;
    unreadCount:number;
    loading:boolean;
    error:string;
}

export type StaffBody = {
    firstName:string;
    lastName:string;
    email:string;
    password:string;
    role:'admin' | 'teacher';
}

export type ProfileBody = {
    firstName:string;
    lastName:string;
    avatarUrl:string | null;
}

export type PasswordBody = {
    currentPassword:string;
    newPassword:string;
}

export type UserActionQuery = {
    id:string;
    action:'suspend' | 'reactivate';
    token:string;
}

// batches , groups of students in one course
export type Batch = {
    id:string;
    courseId:string;
    name:string;
    createdAt:string;
}

export type BatchStudent = {
    studentId:string;
    studentName:string;
}

export type BatchState = {
    listId:string;
    items:Batch[];
    students:BatchStudent[];
    openId:string;                      // the batch whose students are shown
    studentsLoading:boolean;
    studentsError:string;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type BatchQuery = {
    courseId:string;
    id?:string;                         // set = rename this batch
    name:string;
    token:string;
}

export type BatchStudentQuery = {
    batchId:string;
    studentId:string;
    token:string;
}

// exam access : batch times and per-student overrides
export type ExamBatch = {
    examId:string;
    batchId:string;
    batchName:string;
    opensAt:string;
    closesAt:string;
}

export type ExamBatchQuery = {
    examId:string;
    batchId:string;
    opensAt:string;
    closesAt:string;
    token:string;
}

export type ExamOverride = {
    id:string;
    examId:string;
    studentId:string;
    extraSeconds:number;
    extendedUntil:string | null;
    extraAttempts:number;
    reason:string;
    createdById:string;
    createdAt:string;
}

export type OverrideBody = {
    studentId?:string;                  // only when creating
    extraSeconds:number;
    extendedUntil:string | null;
    extraAttempts:number;
    reason:string;
}

export type OverrideQuery = {
    examId:string;
    id?:string;                         // set = change this override
    body:OverrideBody;
    token:string;
}

export type ExamAccessState = {
    batches:ExamBatch[];
    overrides:ExamOverride[];
    overrideTotal:number;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

// marking : what the staff sees of one answer , with the flag and the penalty
export type ReviewAnswer = {
    id:string;
    attemptId:string;
    studentId:string;
    questionId:string;
    questionBody:string;
    questionType:QuestionType;
    questionSettings:QuestionSettings;
    answer:AnswerValue | null;
    points:number | null;
    isFlagged:boolean;
    suggestedPenaltyPoints:number | null;
    suggestedReason:string | null;
    suggestedById:string | null;
    penaltyPoints:number | null;
    penaltyReason:string | null;
    penalisedById:string | null;
    penalisedAt:string | null;
    maxMarks?:number;                   // exam answers only
    feedback?:string | null;
    rerunPassed?:boolean | null;
    rerunAt?:string | null;
    reviewedById?:string | null;
    reviewedAt?:string | null;
}

export type PenaltyLog = {
    id:string;
    action:string;
    penaltyPoints:number | null;
    reason:string | null;
    changedByName:string;
    createdAt:string;
}

export type AnswerKind = 'quiz' | 'exam'

export type CodeSelection = 'random' | 'passed_all' | 'flagged'

export type MarkingState = {
    answers:ReviewAnswer[];             // the code answers picked for a check
    toRerun:ReviewAnswer[];
    rerunLoading:boolean;
    rerunError:string;
    logs:PenaltyLog[];
    logsId:string;                      // the answer whose history is shown
    loading:boolean;
    error:string;
    savingId:string | null;
    isRerunning:boolean;
}

export type CodeAnswerQuery = {
    kind:AnswerKind;
    id:string;                          // the quiz or the exam
    selection:CodeSelection;
    token:string;
}

export type AnswerActionQuery = {
    kind:AnswerKind;
    id:string;                          // the answer
    token:string;
}

export type FlagQuery = AnswerActionQuery & {
    isFlagged:boolean;
}

export type PenaltyQuery = AnswerActionQuery & {
    penaltyPoints:number;
    reason:string;
    isSuggestion:boolean;               // a teacher suggests , an admin applies
}

export type MarkQuery = {
    id:string;
    points?:number;
    feedback:string | null;
    token:string;
}

export type RerunQuery = {
    examId:string;
    csvFiles:{[questionId:string]:File};    // the csv of a question , picked again by the staff
    token:string;
}

// running code in the browser
export type DatasetTable = {
    name:string;
    columns:string[];
    rows:(string | number)[][];
}

export type TestResult = {
    input:string;
    expectedOutput:string;
    output:string;
    error:string;
    isPassed:boolean;
    isHidden:boolean;
}

export type CodeRun = {
    passedTests:boolean[];
    tests:TestResult[];                 // python and javascript
    rows:SqlCell[][];                   // sql
    columns:string[];
    error:string;
}

export type CodeRunQuery = {
    key:string;                         // where the result shows , a question or an answer id
    language:CodeLanguage;
    code:string;
    testCases?:CodeTestCase[];
    sampleDatabase?:string;
    csvUrl?:string;
    expectedRows?:SqlCell[][];
    isOrderImportant?:boolean;
}

export type CodeState = {
    samples:DatasetTable[];
    runs:{[key:string]:CodeRun};
    runningKey:string;
    error:string;
}

export type QuestionUploadQuery = {
    courseId:string;
    file:File;
    token:string;
}

export type CourseRevisionQuery = IdQuery & {
    isMissingFine:boolean;              // a course with no open changes is not an error
}

// forms
// what collectErrors returns , it fits every <Form>Errors type below
export type FieldErrors = {[field:string]:string}

export type LoginValues = {
    email:string;
    password:string;
}

export type LoginErrors = {
    email?:string;
    password?:string;
}

export type LoginField = 'email' | 'password'

export type PasswordValues = {
    currentPassword:string;
    newPassword:string;
}

export type PasswordErrors = {
    currentPassword?:string;
    newPassword?:string;
}

export type PasswordField = 'currentPassword' | 'newPassword'

export type ProfileValues = {
    firstName:string;
    lastName:string;
    avatarUrl?:string;
}

export type ProfileErrors = {
    firstName?:string;
    lastName?:string;
    avatarUrl?:string;
}

export type ProfileField = 'firstName' | 'lastName' | 'avatarUrl'

export type StaffValues = {
    firstName:string;
    lastName:string;
    email:string;
    password:string;
    role:'admin' | 'teacher';
}

export type StaffErrors = {
    firstName?:string;
    lastName?:string;
    email?:string;
    password?:string;
    role?:string;
}

export type StaffField = 'firstName' | 'lastName' | 'email' | 'password' | 'role'

export type CourseValues = {
    title:string;
    description:string;
    category:string;
    level:CourseLevel;
    price:number;
    thumbnailUrl?:string;
}

export type CourseErrors = {
    title?:string;
    description?:string;
    category?:string;
    level?:string;
    price?:string;
    thumbnailUrl?:string;
}

export type CourseField = 'title' | 'description' | 'category' | 'level' | 'price' | 'thumbnailUrl'

export type LessonValues = {
    title:string;
    order:number;
    videoUrl:string;
    durationSeconds:number;
    notes?:string;
    section?:string;
    thumbnailUrl?:string;
    transcript?:string;
}

export type LessonErrors = {
    title?:string;
    order?:string;
    videoUrl?:string;
    durationSeconds?:string;
    notes?:string;
    section?:string;
    thumbnailUrl?:string;
    transcript?:string;
}

export type LessonField = 'title' | 'order' | 'videoUrl' | 'durationSeconds' | 'notes' | 'section' | 'thumbnailUrl' | 'transcript'

export type LiveClassValues = {
    title:string;
    order:number;
    meetingUrl?:string;
    durationMinutes:number;
    notes?:string;
    recordingUrl?:string;
}

export type LiveClassErrors = {
    title?:string;
    order?:string;
    meetingUrl?:string;
    durationMinutes?:string;
    startsAt?:string;
    notes?:string;
    recordingUrl?:string;
}

export type LiveClassField = 'title' | 'order' | 'meetingUrl' | 'durationMinutes' | 'startsAt' | 'notes' | 'recordingUrl'

// one question of any type , the type-specific fields are text the editor turns into settings
export type QuestionValues = {
    body:string;
    marks:number;
    explanation?:string;
}

export type QuestionErrors = {
    body?:string;
    marks?:string;
    explanation?:string;
    options?:string;
    settings?:string;
}

export type QuestionField = 'body' | 'marks' | 'explanation' | 'options' | 'settings'

export type QuizValues = {
    title:string;
    passPercent:number;
    timeLimitMinutes?:number;
}

export type QuizErrors = {
    title?:string;
    passPercent?:string;
    timeLimitMinutes?:string;
    questions?:string;
}

export type QuizField = 'title' | 'passPercent' | 'timeLimitMinutes' | 'questions'

export type ExamValues = {
    title:string;
    instructions?:string;
    passPercent:number;
    timeLimitMinutes:number;
    questionCount:number;
    maxAttempts:number;
    retryWaitHours:number;
    windowDays?:number;
}

export type ExamErrors = {
    title?:string;
    instructions?:string;
    passPercent?:string;
    timeLimitMinutes?:string;
    questionCount?:string;
    maxAttempts?:string;
    retryWaitHours?:string;
    windowDays?:string;
    questions?:string;
}

export type ExamField = 'title' | 'instructions' | 'passPercent' | 'timeLimitMinutes' | 'questionCount' | 'maxAttempts' | 'retryWaitHours' | 'windowDays' | 'questions'

export type PenaltyValues = {
    penaltyPoints:number;
    reason:string;
}

export type PenaltyErrors = {
    penaltyPoints?:string;
    reason?:string;
}

export type PenaltyField = 'penaltyPoints' | 'reason'

export type MarkValues = {
    points?:number;
    feedback?:string;
}

export type MarkErrors = {
    points?:string;
    feedback?:string;
}

export type MarkField = 'points' | 'feedback'

export type OverrideValues = {
    extraMinutes:number;
    extraAttempts:number;
    reason:string;
}

export type OverrideErrors = {
    until?:string;
    studentId?:string;
    extraMinutes?:string;
    extraAttempts?:string;
    extra?:string;                      // nothing extra was given
    reason?:string;
}

export type OverrideField = 'until' | 'studentId' | 'extra' | 'extraMinutes' | 'extraAttempts' | 'reason'

export type BatchValues = {
    name:string;
}

export type AssignmentValues = {
    title:string;
    instructions:string;
    maxMb:number;
    maxMarks:number;
    passMarks:number;
}

export type AssignmentErrors = {
    title?:string;
    instructions?:string;
    maxMarks?:string;
    passMarks?:string;
    maxMb?:string;
    dueAt?:string;
    cutOffAt?:string;
    answers?:string;
}

export type AssignmentField = 'title' | 'instructions' | 'maxMarks' | 'passMarks' | 'maxMb' | 'dueAt' | 'cutOffAt' | 'answers'

export type GradeValues = {
    marks:number;
    feedback?:string;
}

export type GradeErrors = {
    marks?:string;
    feedback?:string;
}

export type GradeField = 'marks' | 'feedback'

// props
export type ButtonProps = {
    label:string;                       // empty = an icon button , it then needs a title
    icon?:string;                       // font awesome classes , e.g. 'fa-solid fa-xmark'
    variant?:string;                    // an index.css class name , never utilities
    type?:'button' | 'submit';
    title?:string;
    isDisabled?:boolean;
    isLoading?:boolean;
    onClick?:()=>void;
    children?:React.ReactNode;
}

export type InputProps = {
    label:string;
    name:string;                        // also the id , the label points at it
    type?:string;
    placeholder?:string;
    defaultValue?:string | number;
    inputMode?:'text' | 'numeric' | 'decimal' | 'email' | 'tel' | 'url';
    autoComplete?:string;
    isRequired?:boolean;
    isTextarea?:boolean;
    isDisabled?:boolean;
    help?:string;
    error?:string;
    onChange?:(value:string)=>void;
    onBlur?:()=>void;
    children?:React.ReactNode;          // a button inside the field , on the right
}

export type PasswordInputProps = {
    label:string;
    name:string;
    placeholder?:string;
    autoComplete?:string;
    isRequired?:boolean;
    help?:string;
    error?:string;
    onChange?:()=>void;
}

export type SelectOption = {
    value:string;
    label:string;
}

export type SelectProps = {
    label?:string;                      // left out when the picked option says it itself
    isInline?:boolean;                  // the label sits before the field , not above it
    name:string;
    options:SelectOption[];
    defaultValue?:string;
    placeholder?:string;
    isAnyAllowed?:boolean;              // the first option can be picked again , for filters
    isRequired?:boolean;
    isDisabled?:boolean;
    error?:string;
    onChange?:(value:string)=>void;
}

export type CheckOptionProps = {
    label:string;
    letter?:string;                     // A , B , C before an answer
    name?:string;
    type?:'checkbox' | 'radio';
    variant?:string;
    isChecked?:boolean;                 // controlled when onChange is given
    defaultChecked?:boolean;
    isDisabled?:boolean;
    onChange?:(isChecked:boolean)=>void;
}

export type DateInputProps = {
    label:string;
    value:string;                       // yyyy-mm-ddThh:mm , empty when not picked
    hasTime?:boolean;
    isRequired?:boolean;
    isTyped?:boolean;                   // reads a typed date too
    error?:string;
    onChange:(value:string)=>void;
}

export type BadgeProps = {
    label:string;
    icon:string;
    variant?:string;
}

export type EmptyStateProps = {
    icon:string;
    title:string;
    text:string;
    children?:React.ReactNode;          // one action
}

export type ModalProps = {
    title:string;
    isWide?:boolean;
    isBusy?:boolean;                   // a save runs , the dialog stays until it ends
    onClose:()=>void;
    children:React.ReactNode;
}

export type ConfirmModalProps = {
    icon:string;                       // font awesome name , fa-right-from-bracket
    title:string;
    text:string;
    label:string;                      // the confirm button text
    variant?:string;                   // class for the confirm button , btn-danger for a risky action
    actionIcon?:string;                // on the confirm button , a trash or a cross for a risky action
    action?:()=>void;                  // runs when the user confirms , the dialog closes at once
    run?:()=>Promise<string>;          // in place of action : the dialog waits , an empty text means it worked
    onClose:()=>void;
}

// a dialog around a form
export type FormModalProps = {
    title:string;
    saveLabel:string;
    saveIcon?:string;
    saveVariant?:string;
    isWide?:boolean;
    isChanged?:boolean;                // edits that are not fields of the form , a date or a picked file
    problems?:string[];                // the field errors , the first one shows beside Save too
    onSubmit:(formElement:HTMLFormElement)=>Promise<string>;      // an empty text , or what went wrong
    onClose:()=>void;
    children:React.ReactNode;
}

export type BackStep = {
    isAllowed:boolean;
    isReturning:boolean;               // a held Back is on its way forward again
    guards:(()=>number)[];
}

export type LeaveGuard = {
    isDialog:boolean;                  // false = a page with a form , its links are held too
    isPage?:boolean;                   // held only when the page is left , not when a tab of it is
    hasLinks?:boolean;                 // a form that fills the page but opens like a dialog
    mustHold:()=>boolean;
    onHeld:(leave:()=>void)=>void;     // leave goes where the user was going
}

export type FormSaveProps = {
    isChanged?:boolean;                // edits that are not fields of the form
    hasLinks?:boolean;
    isPage?:boolean;
    onSubmit:(formElement:HTMLFormElement)=>Promise<string>;     // an empty text , or what went wrong
    onClose:()=>void;
}

export type EditFormProps = {
    title?:string;                     // left out when the page has its own head
    isPage?:boolean;
    text?:string;
    badges?:React.ReactNode;
    saveLabel:string;
    isChanged?:boolean;
    problems?:string[];                // the field errors , the first one shows beside Save too
    beside?:React.ReactNode;           // what is edited next to the form , outside of it
    onSubmit:(formElement:HTMLFormElement)=>Promise<string>;
    onClose:()=>void;
    children:React.ReactNode;
}

export type FailToastProps = {
    message:string;
    onRetry:()=>void;
    onClose:()=>void;
}

export type ListToolsProps = {
    search?:string;
    placeholder?:string;
    filterLabel:string;
    filters:TabItem[];
    filter:string;
    onSearch?:(text:string)=>void;     // left out for a list without a search
    onFilter:(id:string)=>void;
}

export type PartPickerProps = {
    label:string;
    items:TabItem[];
    activeId:string;
    onPick:(id:string)=>void;
}

export type NoteModalProps = {
    title:string;
    about?:string;              // the course , where the page under the dialog shows many
    text:string;
    label:string;               // the send button
    isHard?:boolean;            // a no : red with an icon
    run:(note:string)=>Promise<string>;       // an empty text , or what went wrong
    onClose:()=>void;
}

export type QuestionEditorProps = {
    kind:AnswerKind;
    courseId:string;
    question:QuestionContent | null;    // null = a new question
    onSave:(question:QuestionContent)=>void;
    onCancel:()=>void;
}

export type QuestionPoolProps = {
    kind:AnswerKind;
    courseId:string;
    questions:QuestionContent[];
    onChange:(questions:QuestionContent[])=>void;
    onWriting:(isOpen:boolean)=>void;   // a question is open in its editor
}

export type QuestionStart = {
    text:string;
    settings:QuestionSettings;
    options:OptionContent[];
}

export type CodeEditorProps = {
    label:string;
    name:string;
    value:string;
    onChange:(value:string)=>void;
}

export type FileInputProps = {
    label:string;
    accept:string;                      // .pdf,.png
    isMultiple?:boolean;
    isDisabled?:boolean;
    error?:string;
    onChange:(files:File[])=>void;
}

export type AnswerViewProps = {
    type:QuestionType;
    answer:AnswerValue | null;
    options?:{id:string; body:string}[];
    pickText?:string;
    onFile?:(file:StoredFile)=>void;     // staff download a handed in file
}

export type ReviewAnswerCardProps = {
    kind:AnswerKind;
    answer:ReviewAnswer;
    name?:string;                       // the student , in a list of many
    pickText?:string;                   // what was picked , the api names no options to the staff
    isClosed?:boolean;                  // the result is out , only an admin's penalty can change it
    number?:number;                     // its place in one student's attempt
    onAsk:(ask:string , item:string)=>void;
}

export type AnswerAskProps = {
    kind:AnswerKind;
    ask:string;
    answer?:ReviewAnswer;
    onClose:()=>void;
}

export type RerunPanelProps = {
    examId:string;
    onDone:()=>void;
}

export type PenaltyModalProps = {
    kind:AnswerKind;
    answer:ReviewAnswer;
    isSuggestion:boolean;
    onClose:()=>void;
}

export type MarkModalProps = {
    answer:ReviewAnswer;
    onClose:()=>void;
}

export type OverrideModalProps = {
    examId:string;
    override:ExamOverride | null;       // null = a new one
    onClose:()=>void;
}

export type BatchTimeModalProps = {
    examId:string;
    batch:Batch;
    time:ExamBatch | null;
    onClose:()=>void;
}

export type TextEditModalProps = {
    title:string;
    label:string;
    value:string;
    isSaving:boolean;
    action:(value:string)=>void;
    onClose:()=>void;
}

export type VideoPlayerProps = {
    url:string;
    title:string;
    startSeconds:number;
    poster?:string | null;              // the picture before the video plays
    onStretch?:(fromSeconds:number , toSeconds:number)=>void;
    onLength?:(seconds:number)=>void;
    onBroken?:()=>void;
}

export type SidebarLink = {
    to:string;
    label:string;
    icon:string;
    group:'Work' | 'Learn' | 'People' | 'Account';
    minimum:Role;               // this role and every higher one sees it
}

export type NavLink = {
    to:string;
    label:string;
}

export type CourseModalProps = {
    course:Course | null;               // null = a new course
    waiting?:{[field:string]:unknown};  // values that wait for approval , they win over the live ones
    onClose:()=>void;
}

export type PageHeadProps = {
    title:string;
    count?:string;                      // in a small pill beside the title
    text?:string;
    links?:NavLink[];
    children?:React.ReactNode;
}

export type DataTableProps = {
    columns:{label:string; width:string}[];
    children:React.ReactNode;
}

export type ProtectedRouteProps = {
    minimum?:Role;
}

export type CourseLineProps = {
    course:Course;
    isMain:boolean;                     // the one filled button of the page
    onAsk:(ask:string , id:string)=>void;
}

export type CourseAskProps = {
    ask:string;
    course:Course | null;
    onAsk:(ask:string , id:string , isSwap?:boolean)=>void;
    onClose:()=>void;
}

export type CourseToolsProps = {
    hasCourses:boolean;
    counts:FilterCounts;                // of the teacher's own list
    tab:string;
    search:string;
    status:string;
    sort:string;
    onPlace:(name:string , value:string , isTyping?:boolean)=>void;
    onTab:(id:string)=>void;
}

export type ListPlace = {
    name:string;
    values?:string[];                   // what the address may ask for , nothing = free text
}

export type CourseTileProps = {
    cover:React.ReactNode;
    title:string;
    to?:string;                         // the picture and the title open it
    facts:{icon:string; text:string}[];
    footer?:React.ReactNode;
    children:React.ReactNode;
}

export type ApprovalRowProps = {
    title:string;
    text:string;
    note?:string;
    isBusy:boolean;
    canAskChanges:boolean;              // a review is only approved or rejected
    person?:string;                     // shows the avatar of who wrote it
    rating?:number;                     // stars a student gave , out of 5
    rejectTitle:string;                 // asked before a plain reject
    rejectText?:string;
    onApprove:()=>void;
    onDecide:(action:'reject' | 'request-changes' , note:string)=>Promise<string>;      // an empty text , or what went wrong
    onRefresh:()=>void;                 // reads the list again , someone else may have decided
    children?:React.ReactNode;
}

export type UserRowProps = {
    user:User;
}

export type StaffModalProps = {
    onClose:()=>void;
}

export type LatestNewsProps = {
    count:number;
}

export type CourseTabProps = {
    course:Course;
    addLook:string;                     // the look of the tab's Add button , filled when the head has no next step
}

export type CourseProps = {
    course:Course;
}

export type HeadStep = {
    ask:string;
    label:string;
    icon:string;
}

export type CourseHeadAskProps = {
    ask:string;
    course:Course;
    revision:RevisionDetail | null;
    onClose:()=>void;
}

export type ChangesTabProps = {
    course:Course;
    revision:RevisionDetail;
}

export type CourseHeadProps = {
    course:Course;
    revision:RevisionDetail | null;     // the open changes of a live course
    isStepMain:boolean;                 // the next step is the one filled button of the page
}

export type RowFact = {
    icon:string;
    text:string;
}

export type ContentRowProps = {
    icon:string;
    title:string;
    name?:string;                       // a short name for the menu , the title when it has none
    to?:string;
    facts:RowFact[];
    moreFacts?:RowFact[];               // on a phone these and the extras stand under the button
    statuses:string[];
    extras?:React.ReactNode;
    action?:React.ReactNode;
    actions:MenuAction[];
    children?:React.ReactNode;
}

export type LiveClassRowProps = {
    lesson:Lesson;
    view:string;
    onAsk:(ask:string , item?:string)=>void;
}

export type LiveDeletedProps = {
    courseId:string;
    items:Lesson[];
}

export type LiveAskProps = {
    ask:string;
    courseId:string;
    lesson:Lesson | null;
    nextOrder:number;
    onClose:()=>void;
}

export type QuizRowProps = {
    quiz:Quiz;
    changes?:RevisionItem[];
    onAsk:(ask:string , item?:string)=>void;
}

export type AssignmentRowProps = {
    assignment:Assignment;
    changes?:RevisionItem[];
    onAsk:(ask:string , item?:string)=>void;
}

export type ExamRowProps = {
    exam:Exam;
    changes?:RevisionItem[];
    onAsk:(ask:string , item?:string)=>void;
}

export type StudentRowProps = {
    student:CourseStudent;
    onRemove:(studentId:string)=>void;
}

export type BatchStudentsProps = {
    course:Course;
    batch:Batch;
    onAsk:(ask:string , item?:string)=>void;
}

export type BatchAskProps = {
    ask:string;
    courseId:string;
    batch:Batch | null;
    openId:string;                      // the batch on screen , its students load again
    onClose:()=>void;
}

export type EditorPageProps = {
    course:Course;
    tab:string;
    tabLabel:string;
    title:string;
    isLoading:boolean;
    failText:string;
    onRetry:()=>void;
    children:React.ReactNode;
}

export type DeletedListProps = {
    items:{id:string; title:string}[];
    waitingIds:string[];                // restored , but an admin has to approve first
    onRestore:(id:string)=>Promise<string>;      // an empty text , or what went wrong
}

export type ChangeCardProps = {
    icon:string;
    title:string;
    status:string;
    live:{[field:string]:unknown} | null;       // null = a new item
    content:{[field:string]:unknown};
}

export type LiveClassModalProps = {
    courseId:string;
    lesson:Lesson | null;
    nextOrder:number;
    onClose:()=>void;
}

export type AssignmentModalProps = {
    courseId:string;
    assignment:Assignment | null;
    onClose:()=>void;
}

export type BatchModalProps = {
    courseId:string;
    batch:Batch | null;
    onClose:()=>void;
}

export type LessonRef = {
    id:string;
    title:string;
    order:number;
}

export type QuizFormProps = {
    courseId:string;
    lesson:LessonRef;
    quiz:Quiz | null;                   // null = a new one
    onClose:()=>void;
}

export type QuizEditorProps = {
    course:Course;
    lesson:LessonRef;
    quizId:string;                      // '' = a new one
    change?:RevisionItem;
    onClose:()=>void;
}

export type ExamFormProps = {
    courseId:string;
    exam:Exam | null;
    onClose:()=>void;
}

export type ExamEditorProps = {
    course:Course;
    examId:string;
    change?:RevisionItem;
    onClose:()=>void;
}

export type OptionRow = OptionContent & {
    rowId:number;
}

export type TestRow = CodeTestCase & {
    rowId:number;
}

export type ChoiceFieldsProps = {
    isSingle:boolean;
    options:OptionContent[];
    onChange:(options:OptionContent[])=>void;
}

export type SettingsFieldsProps = {
    settings:QuestionSettings;
    onChange:(changed:QuestionSettings)=>void;      // only the changed fields
}

export type LineFieldsProps = SettingsFieldsProps & {
    type:QuestionType;
}

export type UploadFieldsProps = SettingsFieldsProps & {
    courseId:string;
}

export type SqlFieldsProps = UploadFieldsProps & {
    onCsv:(url:string)=>void;
}

export type ResultCardProps = {
    result:AnswerResult;
    number:number;
    fileError?:string;
    onFile?:(answerId:string , file:StoredFile)=>void;
}

export type LessonHeadProps = {
    course:Course;
    lesson:Lesson | null;
    change?:RevisionItem;
    place:number;                       // 0 = not in the list yet
    isForm:boolean;                     // the open tab is the form
}

export type LessonFormProps = {
    courseId:string;
    lesson:Lesson | null;
    nextOrder:number;
}

// one student's work in the list of a marking page
export type WorkRow = {
    id:string;
    name:string;
    status:string;
    facts:RowFact[];
    isUnsaved?:boolean;                 // marks are typed and not saved
}

export type PersonRowProps = {
    row:WorkRow;
    to:string;
    isOpen:boolean;
    isPicked:boolean;                   // false = open because it is the first , a phone shows only the list then
}

export type NextWork = {
    id:string;
    label:string;
    isMain?:boolean;                    // the open work is done , this is the next step
}

// search and status of a list of students
export type WorkTools = {
    search:string;
    find:string;                        // the search once the typing stops
    view:string;
    setPlace:(name:string , value:string , isTyping?:boolean)=>void;
}

export type WorkDeskProps = {
    tools:WorkTools;
    id:string;
    param:string;                       // the open work in the address
    rows:WorkRow[];
    counts:FilterCounts;
    statuses:string[];
    loading:boolean;
    error:string;
    onRetry:()=>void;
    shownId:string;
    next?:NextWork;
    backLabel:string;
    page:number;
    total:number;
    onPage:(page:number)=>void;
    children:React.ReactNode;           // the open work
}

export type MarkingHeadProps = {
    title:string;
    links:NavLink[];
    facts:RowFact[];
}

export type PageFailProps = {
    title:string;
    reason:string;
    onRetry:()=>void;
}

// marks as they are typed
export type GradeDraft = {
    marks:string;
    feedback:string;
}

export type SubmissionPanelProps = {
    submission:Submission;
    assignment:Assignment;
    name:string;
    draft?:GradeDraft;
    isUnsaved:boolean;
    onDraft:(draft:GradeDraft | undefined)=>void;
}

export type AnswerNotesProps = {
    answer:ReviewAnswer;
}

export type CodeCheckProps = {
    kind:AnswerKind;
    id:string;
}

export type QuizAttemptsProps = {
    quizId:string;
}

export type ExamProps = {
    examId:string;
}

export type ExamTimesProps = {
    examId:string;
    courseId:string;
}

export type AttemptPanelProps = {
    attempt:ExamAttempt;
    name:string;
    onAsk:(ask:string , item:string)=>void;
}

export type BatchTimeErrors = {
    opensAt?:string;
    closesAt?:string;
}

export type LinkKind = 'lesson' | 'submission' | 'revision' | 'examAttempt' | 'quizAttempt'

export type LinkQuery = {
    kind:LinkKind;
    id:string;
    token:string;
}

export type LinkState = {
    key:string;                         // the link the path belongs to
    path:string;
    error:string;
}

export type OpenLinkProps = {
    kind:LinkKind;
}

export type SideMenuProps = {
    onPick?:()=>void;
}

// the shared ui kit
export type StatusLook = {
    label:string;
    icon:string;
    variant:string;                     // badge-green , badge-mustard , badge-slate , badge-dark , badge-sage
}

export type LinkButtonProps = {
    to:string;
    label:string;
    icon?:string;
    variant?:string;
    isOutside?:boolean;                 // a link to another site
}

export type SearchSelectProps = {
    label:string;
    name:string;
    options:SelectOption[];
    defaultValue?:string;
    placeholder?:string;
    isRequired?:boolean;
    error?:string;
    onChange?:(value:string)=>void;
}

export type StatusBadgeProps = {
    status:string;
    isDot?:boolean;                     // a dot and a word , for table rows
}

export type AvatarProps = {
    name:string;
    url?:string | null;
    isLarge?:boolean;
    isSmall?:boolean;
}

export type RatingProps = {
    average:number;
    count?:number;
}

export type ProgressBarProps = {
    percent:number;
}

// student pages
export type MeterProps = {
    percent:number;
}

export type StatTileProps = {
    icon:string;
    value:string | number;
    label:string;
    note?:string;                       // how it compares with an earlier time
    noteIcon?:string;
    to?:string;
}

export type KeyFactsProps = {
    facts:{icon:string; label:string; value:string}[];
}

export type FailNoteProps = {
    message:string;
    onRetry?:()=>void;
}

export type ListHeadProps = {
    title:string;
    isTab?:boolean;                     // a phone hides the title , the select above it has the same word
    count?:string;                      // a small pill beside the title
    text?:string;
    children?:React.ReactNode;          // a search box or a button at the right end
}

export type ComingRowProps = {
    item:ComingItem;
    isMain:boolean;                     // the one filled button of the page
}

export type CourseRowProps = {
    course:StudentCourse;
    url:string | null | undefined;
    isMain:boolean;
}

export type CourseListProps = {
    hasMain:boolean;                    // its first row has the filled button of the page
}

export type MyNumbersProps = {
    isWide:boolean;                     // four in one row , or two beside a list
}

export type JoinedCourseProps = {
    course:PublicCourse;
    enrollment:StudentEnrollment;
}

export type OutlineRowProps = {
    item:OutlineItem;
}

export type InfoRow = {
    label:string;
    value:React.ReactNode;
}

export type StatBlockProps = {
    icon:string;
    value:string | number;
    label:string;
    isCompact?:boolean;                 // three in one row on a phone , the icon sits above the number
    isPlain?:boolean;                   // no card around it , it stands on the page
    isFilled?:boolean;
    rows?:InfoRow[];                    // splits the number into its parts
    percent?:number;                    // draws a bar under the number
    to?:string;                         // the whole block is a link
    change?:string;                     // how it moved since last week
}

export type PanelProps = {
    id?:string;
    title:string;
    text?:string;
    action?:React.ReactNode;
    children:React.ReactNode;
}

export type FactListProps = {
    facts:{icon:string; text:string}[];
}

export type InfoRowsProps = {
    rows:InfoRow[];
}

export type CountLinkProps = {
    to:string;
    label:string;
    count:number;
}

export type BreadcrumbProps = {
    links:NavLink[];
    current:string;
}

export type TabItem = {
    id:string;
    label:string;
    icon?:string;
    count?:number;
}

export type TabsProps = {
    items:TabItem[];
    activeId:string;
    onPick:(id:string)=>void;
    children?:React.ReactNode;          // one control at the right end of the row
}

export type SideTabsProps = {
    items:TabItem[];
    activeId:string;
    onPick:(id:string)=>void;
    rowAction?:(id:string)=>React.ReactNode;          // a menu beside each tab
}

export type PaginationProps = {
    currentPage:number;
    pageSize:number;
    total:number;
    onPage:(page:number)=>void;
}

export type MenuAction = {
    label:string;
    icon:string;
    onPick:()=>void;
}

export type RowMenuProps = {
    title:string;
    label?:string;                      // a word beside the dots
    actions:MenuAction[];
}

export type CourseCoverProps = {
    title:string;
    category:string;
    url?:string | null;
    isPlain?:boolean;                   // no words on the cover , for small sizes
}

export type LoaderProps = {
    kind:'cards' | 'rows' | 'page' | 'panel' | 'tiles' | 'list' | 'form' | 'record';
    count?:number;
}

export type ErrorStateProps = {
    message:string;
    onRetry?:()=>void;
    children?:React.ReactNode;
}

export type ErrorTextProps = {
    message?:string;
}

export type SectionHeadProps = {
    eyebrow?:string;
    title:string;
    text?:string;
    children?:React.ReactNode;
}

export type AuthPanelProps = {
    title:string;
    text:string;
    image:string;
    alt:string;
    children:React.ReactNode;
}

export type VerifyResultProps = {
    certificate:VerifiedCertificate;
}

export type VideoControlsProps = {
    isPlaying:boolean;
    isMuted:boolean;
    time:number;
    duration:number;
    speed:number;
    onToggle:()=>void;
    onSeek:(seconds:number)=>void;
    onMute:()=>void;
    onSpeed:()=>void;
    onFull:()=>void;
}

export type CommentBodyProps = {
    comment:Comment;
    isWaiting?:boolean;
    isShort?:boolean;                   // a phone shows the start , the open question shows it all
}

export type StudentCommentCardProps = {
    comment:Comment;
    isOpen:boolean;
    onToggle:()=>void;
}

export type AnswerThreadProps = {
    comment:Comment;
    draft:string;                       // written and not sent yet
    onDraft:(text:string)=>void;
    onAsk:(ask:string , item:string)=>void;
}

export type CommentCardProps = AnswerThreadProps & {
    isOpen:boolean;
    isNext:boolean;                     // the first one that waits for an answer
    onToggle:()=>void;
}

export type CommentModalProps = {
    comment:Comment;
    onClose:()=>void;
}

export type NewsRowProps = {
    notification:Notification;
}

export type NewsBoardProps = {
    heading:React.ReactNode;
    action?:React.ReactNode;
    rows:React.ReactNode[];                // empty while loading , so no old notice shows
    children?:React.ReactNode;          // loader , error or empty state
}

export type NoticeRowProps = {
    title:string;
    body:string;
    event:string;
    createdAt:string;
    isNew:boolean;
    hasLink:boolean;
    onOpen:()=>void;
}

export type CodeResultProps = {
    run:CodeRun;
    isSql:boolean;
}

export type FileRowProps = {
    name:string;
    sizeBytes:number;
    openLabel?:string;
    onOpen?:()=>void;
    onRemove?:()=>void;
}

export type LessonProps = {
    lesson:Lesson;
}

// student side
export type StudentUserState = {
    me:User | null;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type StudentCourseState = {
    detail:Course | null;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

// public
export type PublicTeacherSummary = {
    id:string;
    name:string;
    avatarUrl:string | null;
    bio?:string | null;                 // optional : an older api leaves them out
    yearsOfExperience?:number | null;
}

export type PublicCourse = {
    id:string;
    title:string;
    slug:string;
    description:string;
    thumbnailUrl:string | null;
    category:string;
    level:CourseLevel;
    price:number;
    ratingAverage:number;
    ratingCount:number;
    publishedAt:string | null;
    lessonCount:number;
    totalDurationSeconds:number;
    teacher:PublicTeacherSummary;
}

export type PublicLesson = {
    id:string;
    title:string;
    order:number;
    type:string;
    durationSeconds:number | null;
    isFreePreview:boolean;
    section:string | null;
}

export type PublicReview = {
    rating:number;
    body:string;
    reviewerName:string;
    createdAt:string;
}

export type PublicTeacher = {
    courseCount?:number;                // optional : an older api leaves it out
    id:string;
    name:string;
    avatarUrl:string | null;
    bio?:string | null;
    yearsOfExperience?:number | null;
    studentsTaught?:number;
    ratingAverage?:number;
    ratingCount?:number;
    courses:PublicCourse[];
}

export type LessonPreview = {
    title:string;
    notes:string | null;
    videoUrl:string | null;
    durationSeconds:number | null;
    thumbnailUrl:string | null;
}

export type PublicCourseQuery = {
    search?:string;
    category?:string;
    level?:string;
    isFree?:string;             // 'true' or 'false' , left out = both
    sort?:string;
    skip?:number;
    limit?:number;
}

export type PublicReviewQuery = {
    slug:string;
    skip:number;
}

// a review on the home page , with the course it is about
export type HomeReview = PublicReview & {
    courseTitle:string;
    courseSlug:string;
}

export type PublicState = {
    courses:PublicCourse[];
    total:number;
    categories:string[];
    detail:PublicCourse | null;
    lessons:PublicLesson[];
    reviews:PublicReview[];
    reviewTotal:number;
    homeReviews:HomeReview[];
    suggested:PublicCourse[];           // shown under a search with no match
    teacher:PublicTeacher | null;
    preview:LessonPreview | null;
    previewError:string;
    categoryError:string;
    loadingReviews:boolean;
    loading:boolean;
    error:string;
}

export type StudentLesson = {
    id:string;
    courseId:string;
    title:string;
    order:number;
    type:'video' | 'live';
    videoUrl:string | null;
    durationSeconds:number | null;
    notes:string | null;
    isFreePreview:boolean;
    section:string | null;
    isDraft:boolean;                    // hidden from students
    isRequired:boolean;                 // counts for completing the course
    isDownloadable:boolean;
    thumbnailUrl:string | null;
    transcript:string | null;
    startsAt:string | null;
    durationMinutes:number | null;
    meetingUrl:string | null;
    recordingUrl:string | null;
    cancelledAt:string | null;
    progress:Progress | null;
    isLocked?:boolean;          // the lesson list only
    isCompleted?:boolean;
}

export type StudentLessonState = {
    items:StudentLesson[];
    detail:StudentLesson | null;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type ProgressQuery = {
    lessonId:string;
    courseId:string;
    fromSeconds:number;
    toSeconds:number;
    token:string;
}

export type ProgressResult = {
    lessonId:string;
    progress:Progress;
}

export type StudentCommentState = {
    items:Comment[];
    replies:Comment[];
    loading:boolean;
    error:string;
    repliesLoading:boolean;
    repliesError:string;
    saving:boolean;
}

export type SubmittedAnswer = {
    questionId:string;
    answer:AnswerValue | null;
}

// quizzes
export type StudentQuiz = {
    id:string;
    lessonId:string;
    title:string;
    type:'normal' | 'practice';
    timeLimitSeconds:number | null;
    passPercent:number;
    isRequired:boolean;
    questions?:QuestionContent[];
}

// answers per attempt , then per question
export type QuizDrafts = {
    [attemptId:string]:{[questionId:string]:AnswerValue | null};
}

export type DraftAnswer = {
    attemptId:string;
    questionId:string;
    answer:AnswerValue | null;
}

export type StudentQuizState = {
    drafts:QuizDrafts;
    items:StudentQuiz[];
    detail:StudentQuiz | null;                 // one quiz with its questions , for editing
    attempt:QuizAttempt | null;
    attempts:QuizAttempt[];
    loading:boolean;
    error:string;
    saving:boolean;
}

export type SubmitQuizQuery = {
    attemptId:string;
    answers:SubmittedAnswer[];
    token:string;
}

// assignments
export type StudentAssignment = {
    id:string;
    courseId:string;
    lessonId:string | null;
    title:string;
    instructions:string;
    dueAt:string;
    cutOffAt:string | null;
    isPublished:boolean;
    isRequired:boolean;
    maxMarks:number;
    passMarks:number;
    allowsText:boolean;
    allowsFiles:boolean;
    allowedFileTypes:FileType[];
    maxFileSizeBytes:number;
    unlockLessonId:string | null;
    deletedAt?:string | null;
}

export type StudentAssignmentState = {
    items:StudentAssignment[];
    detail:StudentAssignment | null;
    submission:Submission | null;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type SaveSubmissionQuery = {
    assignmentId:string;
    textAnswer:string;
    files:StoredFile[];         // already uploaded and kept
    newFiles:File[];            // uploaded by the thunk before the save
    isSubmit:boolean;           // false = save a draft only
    onProgress:(percent:number)=>void;
    token:string;
}

// exams
export type StudentExam = {
    id:string;
    title:string;
    instructions:string;
    isPublished:boolean;
    isMandatory:boolean;
    mode:'self_paced' | 'batch';
    windowDays:number | null;
    timeLimitSeconds:number;
    questionCount:number;
    passPercent:number;
    maxAttempts:number;
    retryWaitHours:number;
    revisionId:string | null;
    questions?:QuestionContent[];
    isUnlocked?:boolean;        // student only
    opensAt?:string | null;
    closesAt?:string | null;
}

export type ChecklistItem = {
    id:string;
    title:string;
    note:string;
    to:string;
}

export type ExamChecklist = {
    courseId:string;
    items:ChecklistItem[];
}

export type StudentExamState = {
    checklist:ExamChecklist | null;     // what is still open before a locked exam
    items:StudentExam[];
    detail:StudentExam | null;         // one exam with its pool , for editing
    attempt:ExamAttempt | null;
    attempts:ExamAttempt[];
    courseId:string;            // the course of the open exam , the api does not send it with the exam
    loading:boolean;
    error:string;
    saving:boolean;
    savingIds:string[];         // the questions whose answer is on its way
    failedIds:string[];         // the questions whose last save failed
}

export type ExamAnswerQuery = {
    attemptId:string;
    questionId:string;
    answer:AnswerValue | null;
    token:string;
}

export type ExamFileQuery = {
    attemptId:string;
    questionId:string;
    files:StoredFile[];         // kept
    newFiles:File[];            // uploaded first
    token:string;
}

// enrollments , reviews , certificates , notifications
export type StudentEnrollment = {
    id:string;
    courseId:string;
    status:string;
    type:string;
    progressPercent:number;
    isInactive:boolean;
    enrolledAt:string;
    expiresAt:string | null;
    lastAccessedAt:string | null;
    completedAt:string | null;
}

// what comes next in one course , for the student home
export type CourseOutlook = {
    courseId:string;
    lessons:StudentLesson[];
    assignments:StudentAssignment[];
    exams:StudentExam[];
    works:WorkState[];
}

// where the student stands with one assignment or exam
export type WorkState = {
    id:string;
    step:string;                        // open , submitted , returned , passed , failed , running ...
    text:string;                        // the marks , '' when there are none
    deadlineAt:string;                  // the clock of a try that is still running
    attemptId:string;
}

// a quiz of a lesson with the best try of the student
export type LessonQuiz = {
    id:string;
    lessonId:string;
    title:string;
    step:string;
    text:string;
}

export type LessonQuizQuery = {
    courseId:string;
    lessonIds:string[];
    token:string;
}

// one row of the student's own outline : a lesson or the work that belongs to it
export type OutlineItem = {
    id:string;
    kind:'lesson' | 'work';
    icon:string;
    title:string;
    text:string;
    state:string;                       // done , next , open , locked , late , or a status word
    note:string;                        // why it is locked , or the marks
    to:string;
}

export type IdListQuery = {
    ids:string[];
    token:string;
}

export type EnrollmentQuery = {
    skip:number;
    limit:number;
    token:string;
}

export type StudentEnrollmentState = {
    items:StudentEnrollment[];
    total:number;
    courses:{[courseId:string]:Course | null};      // null = the course no longer opens
    outlooks:CourseOutlook[];
    loadingOutlook:boolean;
    outlookError:string;
    quizzes:LessonQuiz[];               // of the open course page
    quizError:string;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type StudentReview = {
    id:string;
    courseId:string;
    status:string;
    rating:number | null;       // the api hides both until an admin approves the review
    body:string | null;
}

export type ReviewBody = {
    courseId:string;
    rating:number;
    body:string;
}

export type StudentReviewState = {
    mine:StudentReview | null;
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type StudentCertificateState = {
    items:Certificate[];
    total:number;
    verified:VerifiedCertificate | null;
    loading:boolean;
    error:string;
    savingId:string | null;
}

export type DownloadQuery = {
    id:string;
    code:string;
    token:string;
}

export type NoticeText = {
    title:string;
    body:string;
    link:string;
}

export type NoticeIcon = {
    icon:string;
    variant:string;                     // an index.css class name
}

export type StudentBatchState = {
    mine:Batch | null;                  // the student's own batch
    loading:boolean;
    error:string;
    saving:boolean;
    savingId:string | null;
}

export type RegisterValues = {
    firstName:string;
    lastName:string;
    email:string;
    password:string;
}

export type SocialLink = {
    label:string;
    icon:string;
    url:string;
}

export type FeatureItem = {
    icon:string;
    title:string;
    text:string;
}

export type StudentLink = {
    to:string;
    label:string;
    icon:string;
}

export type RegisterErrors = {
    firstName?:string;
    lastName?:string;
    email?:string;
    password?:string;
}

export type RegisterField = 'firstName' | 'lastName' | 'email' | 'password'

export type ResetValues = {
    newPassword:string;
    confirmPassword:string;
}

export type ResetErrors = {
    newPassword?:string;
    confirmPassword?:string;
}

export type ResetField = 'newPassword' | 'confirmPassword'

export type ReviewValues = {
    rating:number;
    body:string;
}

export type ReviewErrors = {
    rating?:string;
    body?:string;
}

export type ReviewField = 'rating' | 'body'

export type SearchBoxProps = {
    name:string;
    placeholder:string;
    defaultValue?:string;
    isLive?:boolean;                    // searches while typing , without the arrow button
    onSearch:(text:string)=>void;
}

export type StudentStatBlockProps = {
    icon:string;
    value:string | number;
    label:string;
    isCompact?:boolean;                 // three in one row on a phone , the icon sits above the number
}

export type StudentSectionHeadProps = {
    eyebrow?:string;
    title:string;
    text?:string;
}

export type StarProps = {
    fill:string;                        // the solid icon in the outline , empty for an empty star
}

export type CourseFilterProps = {
    isNoMatch:boolean;                  // the empty state under it has the button that clears the filters
    title:string;
    count?:string;                      // the pill beside the title
    text:string;
}

export type CourseCardProps = {
    course:PublicCourse;
    aos?:string;
}

export type EnrolledCardProps = {
    enrollment:StudentEnrollment;
    course:Course | null | undefined;   // undefined = still loading
    onLeave:()=>void;
    isMain:boolean;                     // the one filled button of the list
}

export type FeatureCardProps = {
    item:FeatureItem;
    step?:number;
    aos:string;
}

export type EnrollCardProps = {
    course:PublicCourse;
}

export type PreviewModalProps = {
    lessonId:string;
    onClose:()=>void;
}

export type ComingItem = {
    id:string;
    icon:string;
    title:string;
    courseTitle:string;
    at:string;
    word:string;                        // Starts , Due , Closes
    length:string;                      // '' for work without a set length
    state:string;                       // running , late , now , next
    label:string;                       // the one action of the row
    to:string;
}

export type CertificateCardProps = {
    certificate:Certificate;
    isOpen:boolean;
}

export type StudentLessonProps = {
    lesson:StudentLesson;
}

export type LearnPanel = {
    id:string;
    label:string;
    text:string;
    icon:string;
}

export type LessonOutlineProps = {
    lessonId:string;                    // the open lesson , empty when a panel is open
    onPick:(lessonId:string)=>void;
}

export type StudentVideoPlayerProps = {
    url:string;
    title:string;
    startSeconds:number;
    onStretch?:(fromSeconds:number , toSeconds:number)=>void;
}

export type CoursePanelProps = {
    courseId:string;
}

export type StarInputProps = {
    name:string;
    defaultValue:number;
    error?:string;
    onChange:()=>void;
}

export type AnswerFieldProps = {
    question:StudentQuestion;
    answer:AnswerValue | null;
    hasLetters?:boolean;                // A , B , C before each option
    onAnswer:(answer:AnswerValue | null)=>void;
    onFiles?:(files:File[])=>void;
}

export type QuizRunProps = {
    attempt:QuizAttempt;
    courseId:string;
}

export type ExamRunProps = {
    attempt:ExamAttempt;
}

export type ExamTimeUpProps = {
    lostNumbers:number[];
    hasFailed:boolean;
    onRetry:()=>void;
}

export type ResultSummaryProps = {
    percent:number | null;
    passPercent:number;
    isPassed:boolean | null;
    text:string;
    children?:React.ReactNode;
}

export type AttemptListProps = {
    attempts:{id:string; status:string; scorePercent:number | null; isPassed:boolean | null; startedAt:string}[];
    onOpen:(attemptId:string)=>void;
}

export type StudentAnswerViewProps = {
    type:QuestionType;
    answer:AnswerValue | null;
    options?:{id:string; body:string}[];
    onFile?:(file:StoredFile)=>void;
}

export type QuestionStageProps = {
    questions:StudentQuestion[];
    answers:{[questionId:string]:AnswerValue | null};
    note:string;                        // where the answers are kept
    isSubmitting:boolean;
    onAnswer:(questionId:string , answer:AnswerValue | null)=>void;
    onFiles?:(questionId:string , files:File[])=>void;
    onSubmit:()=>void;
    stateOf?:(questionId:string)=>string;       // '' , 'saving' , 'saved' , 'failed'
    onRetry?:(questionId:string)=>void;
}

export type QuestionNavigatorProps = {
    questions:StudentQuestion[];
    answers:{[questionId:string]:AnswerValue | null};
    current:number;
    onPick:(index:number)=>void;
}

export type FocusHeadProps = {
    title:string;
    exitTo:string;
    exitLabel:string;
    endsAt?:string;                     // shows the clock
    onEnd?:()=>void;
    progress?:string;                   // how far the student is , for example 2 of 5 answered
}

export type ExamIntroProps = {
    exam:StudentExam;
    courseId:string;
    openError:string;
    onOpen:(attemptId:string)=>void;
}

export type ExamStartProps = {
    exam:StudentExam;
    courseId:string;
    onOpen:(attemptId:string)=>void;
}

export type ExamResultProps = {
    exam:StudentExam;
    attempt:ExamAttempt;
    courseId:string;
    openError:string;
    onOpen:(attemptId:string)=>void;
}

export type ExamTriesProps = {
    shownId:string;                     // the try that is open on the page , '' for none
    openError:string;
    onOpen:(attemptId:string)=>void;
}

export type ExamStepsProps = {
    questions:StudentQuestion[];
    answers:{[questionId:string]:AnswerValue | null};
    current:number;
    onPick:(index:number)=>void;
}

export type ExamQuestionProps = {
    title:string;                       // of the exam , the bar cuts it on a phone
    question:StudentQuestion;
    number:number;
    total:number;
    answer:AnswerValue | null;
    saveState:string;                   // '' , saving , saved , failed
    failText:string;
    onAnswer:(answer:AnswerValue | null)=>void;
    onFiles:(files:File[])=>void;
    onRetry:()=>void;
    onMove:(index:number)=>void;
    onCheck:()=>void;
}

export type ExamSummaryProps = {
    questions:StudentQuestion[];
    answers:{[questionId:string]:AnswerValue | null};
    failedIds:string[];
    isSending:boolean;
    sendError:string;
    onPick:(index:number)=>void;
    onSubmit:()=>void;
}

export type AssignmentHeadProps = {
    assignment:StudentAssignment;
}

export type SubmissionStateProps = {
    isClosed:boolean;
}

// one row of course work , ready to show
export type WorkRowItem = {
    id:string;
    icon:string;
    title:string;
    state:string;                       // a status word of statusProps
    isRequired:boolean;
    note:string;                        // why it is in this state , '' for none
    facts:{icon:string; text:string}[];
    label:string;                       // the next step with the name of the work
    to:string;
}

export type WorkRowProps = {
    row:WorkRowItem;
    isMain:boolean;
}

export type StepMovesProps = {
    onPrevious?:()=>void;               // left out on the first step
    children:React.ReactNode;           // the one way on
}

export type QuizIntroProps = {
    quiz:StudentQuiz;
    lessonTitle:string;                 // '' when the lesson is not loaded
    onOpen:(attemptId:string)=>void;
}

export type QuizTriesProps = {
    shownId:string;                     // the try open on the page , '' for none
    onOpen:(attemptId:string)=>void;
}

export type QuizQuestionProps = {
    title:string;                       // of the quiz , the bar cuts it on a phone
    question:StudentQuestion;
    number:number;
    total:number;
    answer:AnswerValue | null;
    isSubmitting:boolean;
    onAnswer:(answer:AnswerValue | null)=>void;
    onMove:(index:number)=>void;
    onHandIn:()=>void;
}

export type AnswerFormProps = {
    assignment:StudentAssignment;
    submission:Submission | null;
}

export type MobileMenuProps = {
    onClose:()=>void;
}

export type ResendButtonProps = {
    email:string;
    variant?:string;
}

export type CertificateDownloadProps = {
    certificate:Certificate;
    variant?:string;                    // an index.css button class
}

export type CopyButtonProps = {
    text:string;
    title:string;
}

export type LinkResolverProps = {
    kind:'lesson' | 'exam' | 'quiz';
}

export type AttemptResultProps = {
    exitTo:string;
    exitLabel:string;
    onClose:()=>void;
    onOpen:(attemptId:string)=>void;
}

export type SectionGroup<Item> = {
    key:string;
    name:string;                        // '' = lessons without a section
    items:Item[];
}

export type LessonRowItem = {
    id:string;
    order:number;
    title:string;
    section:string;
    isLive:boolean;
    isNew:boolean;                      // waits for approval and is not live yet
    isDraft:boolean;
    isRequired:boolean;
    isFreePreview:boolean;
    seconds:number | null;
    minutes:number | null;
    change:string;
    statuses:string[];
}

export type LessonListProps = {
    courseId:string;
    rows:LessonRowItem[];               // every lesson , in order
    shown:LessonRowItem[];              // what the search and the chips leave
    canMove:boolean;
    onDelete:(id:string)=>void;
}

export type ReorderQuery = {
    courseId:string;
    lessonIds:string[];
    token:string;
}

export type SwitchOptionProps = {
    label:string;
    help:string;
    name:string;
    defaultChecked:boolean;
}

export type LessonSettingsProps = {
    lesson:Lesson | null;
}

export type AccordionProps = {
    head:React.ReactNode;
    isOpenAtStart?:boolean;
    children:React.ReactNode;
}

// dashboard
export type WeekCounts = {
    thisWeek:number;
    previousWeek:number;
}

export type ApprovalItem = {
    kind:'course' | 'revision' | 'review';
    id:string;
    courseTitle:string;
    personName:string;
    waitingSince:string;
}

export type MarkingItem = {
    kind:'exam' | 'assignment';
    id:string;
    title:string;
    courseTitle:string;
    studentName:string;
    submittedAt:string;
}

export type AttentionCourse = {
    courseId:string;
    title:string;
    reasons:('low_rated' | 'dropping_out' | 'no_enrollments')[];
    ratingAverage:number;
    ratingCount:number;
    studentCount:number;
    lostCount:number;
    publishedAt:string;
}

export type DashboardDue = {
    kind:'assignment' | 'exam';
    id:string;
    courseId:string;
    title:string;
    courseTitle:string;
    batchName:string | null;            // an exam closes at its own time for each batch
    dueAt:string;
}

// a live class , an assignment or an exam with a date that comes closer
export type TeacherDate = {
    id:string;
    icon:string;
    title:string;
    place:string;
    at:string;
    when:string;
    left:string;
    length:string;
    to:string;                          // where the button goes , a class opens its meeting
    label:string;
    isOutside:boolean;
}

export type TeacherDateRowProps = {
    item:TeacherDate;
}

export type DashboardClass = {
    lessonId:string;
    courseId:string;
    title:string;
    courseTitle:string;
    startsAt:string;
    durationMinutes:number;
    meetingUrl:string;
}

export type DashboardSummary = {
    scope:'school' | 'own';
    totals:{
        students:number;
        teachers:number | null;
        liveCourses:number;
        enrollments:number;
        activeStudents:number;
        newStudents:WeekCounts | null;
        newEnrollments:WeekCounts;
    };
    approvals:{courses:number; revisions:number; reviews:number; items:ApprovalItem[];} | null;
    marking:{examAttempts:number; submissions:number; items:MarkingItem[];};
    needsAttention:{total:number; items:AttentionCourse[];} | null;
    upcomingClasses:DashboardClass[];
    dueDates:DashboardDue[] | null;      // the teacher's own courses , null for an admin
}

export type CourseCompletion = {
    courseId:string;
    title:string;
    status:string;
    studentCount:number;
    completedCount:number;
    completionPercent:number | null;
}

export type DashboardState = {
    summary:DashboardSummary | null;
    loading:boolean;
    error:string;
    completion:{items:CourseCompletion[]; total:number; loading:boolean; error:string;};
}

// the student's own numbers on the home page
export type StudentSummary = {
    watchedSeconds:number;
    lessonsThisWeek:number;
    averageScorePercent:number | null;      // null until a first test has a mark
}

// one row of the course table on the home page
export type StudentCourse = {
    courseId:string;
    title:string;
    category:string;
    teacherName:string;
    progressPercent:number;
    totalDurationSeconds:number;
    lessonCount:number;
    assignmentCount:number;
    examCount:number;
}

export type StudentCourseQuery = {
    skip:number;
    limit:number;
    search?:string;
    token:string;
}

export type StudentSummaryState = {
    summary:StudentSummary | null;
    loading:boolean;
    error:string;
    courses:{items:StudentCourse[]; total:number; loading:boolean; error:string;};
}

export type DashboardRowProps = {
    to:string;
    title:string;
    text:string;
}

export type UserRoleQuery = {
    id:string;
    role:'teacher' | 'admin';
    token:string;
}

export type RefusalModalProps = {
    text:string;
    onClose:()=>void;
}

export type EraseQuery = {
    id:string;
    email:string;
    token:string;
}

export type EraseModalProps = {
    user:User;
    onRefusal:(message:string)=>void;
    onClose:()=>void;
}

export type MyTestimonial = {
    id:string;
    body:string;
    status:'pending' | 'approved' | 'rejected';
    consentedAt:string;
}

export type MyTestimonialAnswer = {
    testimonial:MyTestimonial | null;
    canWrite:boolean;
}

export type Testimonial = MyTestimonial & {
    studentName:string;
    createdAt:string;
}

export type TestimonialBody = {
    body:string;
    hasConsent:boolean;
}

export type SaveTestimonialQuery = {
    body:TestimonialBody;
    isNew:boolean;
    token:string;
}

export type TestimonialState = {
    pending:Testimonial[];
    pendingTotal:number;
    loading:boolean;
    error:string;
    savingId:string | null;
}

export type StudentTestimonialState = {
    mine:MyTestimonial | null;
    canWrite:boolean;
    loading:boolean;
    error:string;
    saving:boolean;
}

export type TestimonialErrors = {
    body?:string;
    hasConsent?:string;
}

export type AnnouncementAudience = 'students' | 'teachers' | 'everyone';

export type AnnouncementBody = {
    title:string;
    message:string;
    audience:AnnouncementAudience;
}

export type Announcement = AnnouncementBody & {
    id:string;
    recipientCount:number;
    sentByName:string;
    createdAt:string;
}

export type AnnouncementState = {
    items:Announcement[];
    total:number;
    loading:boolean;
    error:string;
    busy:boolean;                       // counting or sending , a second click does nothing
    sentCount:number;                   // grows with each send , the list reads it again
}

export type AnnouncementErrors = {
    title?:string;
    message?:string;
    audience?:string;
}

export type AnnouncementDraft = {
    body:AnnouncementBody;
    recipientCount:number;
}

export type RemoveStudentQuery = ListQuery & {
    studentId:string;
}

// one student , as an admin sees them
export type StudentAccount = {
    account:User & {lastLoginAt:string | null};
    erasedAt:string | null;
    counts:{courses:number; completedCourses:number; certificates:number};
}

export type StudentCourseRow = {
    enrollmentId:string;
    courseId:string;
    courseTitle:string;
    status:string;
    progressPercent:number;
    isInactive:boolean;
    enrolledAt:string;
    lastAccessedAt:string | null;
    completedAt:string | null;
}

export type StudentQuizRow = {
    attemptId:string;
    quizTitle:string;
    courseTitle:string;
    scorePercent:number | null;
    isPassed:boolean;
    submittedAt:string | null;
}

export type StudentExamRow = {
    attemptId:string;
    examTitle:string;
    courseTitle:string;
    status:string;
    scorePercent:number | null;
    isPassed:boolean;
    submittedAt:string | null;
    feedback:string[];
}

export type StudentSubmissionRow = {
    submissionId:string;
    assignmentTitle:string;
    courseTitle:string;
    status:string;
    marks:number | null;
    maxMarks:number;
    isLate:boolean;
    feedback:string | null;
    submittedAt:string | null;
}

export type StudentPart = 'courses' | 'quiz-attempts' | 'exam-attempts' | 'submissions' | 'certificates'

export type StudentRecordRow = StudentCourseRow | StudentQuizRow | StudentExamRow | StudentSubmissionRow | Certificate

export type StudentList = {
    items:StudentRecordRow[];
    total:number;
    loading:boolean;
    error:string;
}

export type StudentRecordState = {
    detail:StudentAccount | null;
    error:string;
    lists:{[part:string]:StudentList};
    downloadingId:string | null;
}

export type StudentListQuery = ListQuery & {
    part:StudentPart;
}

export type StudentFileQuery = DownloadQuery & {
    studentId:string;
}

export type RecordListProps = {
    studentId:string;
    part:StudentPart;
    columns:{label:string; width:string}[];
    icon:string;
    emptyTitle:string;
    children:(row:StudentRecordRow)=>React.ReactNode;
}

export type StudentHeadProps = {
    detail:StudentAccount;
}

export type StudentPartProps = {
    studentId:string;
}

// a file a teacher added to a lesson
export type LessonMaterial = {
    id:string;
    name:string;
    type:FileType;
    sizeBytes:number;
    createdAt:string;
}

export type MaterialState = {
    items:LessonMaterial[];
    loading:boolean;
    error:string;
    saving:boolean;
}

export type MaterialUploadQuery = IdQuery & {
    file:File;
}

export type LessonFilesProps = {
    lessonId:string;
}

export type ActivityAction = 'user.created' | 'user.roleChanged' | 'user.suspended' | 'user.reactivated' | 'user.removed' | 'user.erased' | 'testimonial.approved' | 'testimonial.rejected' | 'announcement.sent' | 'enrollment.removed' | 'course.approved' | 'course.rejected' | 'course.changesRequested' | 'revision.approved' | 'revision.rejected' | 'revision.changesRequested' | 'review.approved' | 'review.rejected' | 'penalty.applied' | 'penalty.changed' | 'penalty.removed' | 'penalty.suggestionRejected' | 'certificate.revoked'

export type Activity = {
    id:string;
    action:ActivityAction;
    actor:{id:string; name:string; role:Role};
    targetUser:{id:string; name:string} | null;
    course:{id:string; title:string} | null;
    details:{[key:string]:string | number};
    createdAt:string;
}

export type ActivityQuery = PageQuery & {
    personId?:string;
    action?:string;
    from?:string;
    to?:string;
}

export type ActivityState = {
    items:Activity[];
    total:number;
    loading:boolean;
    error:string;
    people:User[];                       // matches of the person search
    searching:boolean;
}

export type PickedPerson = {
    id:string;
    name:string;
}

export type ActivityRowProps = {
    activity:Activity;
    onPick:(person:PickedPerson)=>void;
}

export type UserPickerProps = {
    onPick:(person:PickedPerson)=>void;
}

export type EnrollmentReport = {
    total:number;
    active:number;
    completed:number;
    expired:number;
    cancelled:number;
}

export type CourseReport = {
    courseId:string;
    title:string;
    teacherName:string;
    status:'approved' | 'unpublished';
    enrollmentCount:number;
    completedCount:number;
}

export type TeacherReport = {
    teacherId:string;
    name:string;
    averageRating:number;
    reviewCount:number;
    courseCount:number;
}

export type ReportList<Row> = {
    items:Row[];
    total:number;
    loading:boolean;
    error:string;
}

export type ReportState = {
    totals:EnrollmentReport | null;
    totalsError:string;
    courses:ReportList<CourseReport>;
    teachers:ReportList<TeacherReport>;
}
