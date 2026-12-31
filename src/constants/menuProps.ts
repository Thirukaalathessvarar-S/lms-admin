import type {SidebarLink , SelectOption , FileType} from '../interfaces/types.ts'

export const sidebarLinks : SidebarLink[] = [
    {to:'/' , label:'Dashboard' , icon:'fa-solid fa-gauge' , group:'Work' , minimum:'teacher'},
    {to:'/courses' , label:'Courses' , icon:'fa-solid fa-book-open' , group:'Work' , minimum:'teacher'},
    {to:'/categories' , label:'Categories' , icon:'fa-solid fa-shapes' , group:'Work' , minimum:'admin'},
    {to:'/approvals' , label:'Approvals' , icon:'fa-solid fa-circle-check' , group:'Work' , minimum:'admin'},
    {to:'/announcements' , label:'Announcements' , icon:'fa-solid fa-bullhorn' , group:'Work' , minimum:'admin'},
    {to:'/reports' , label:'Reports' , icon:'fa-solid fa-chart-column' , group:'Work' , minimum:'admin'},
    {to:'/users' , label:'Users' , icon:'fa-solid fa-users' , group:'People' , minimum:'admin'},
    {to:'/certificates' , label:'Certificates' , icon:'fa-solid fa-award' , group:'People' , minimum:'admin'},
    {to:'/activity' , label:'Activity log' , icon:'fa-solid fa-clock-rotate-left' , group:'People' , minimum:'super_admin'},
    {to:'/notifications' , label:'Notifications' , icon:'fa-solid fa-bell' , group:'Account' , minimum:'teacher'},
    {to:'/profile' , label:'Profile' , icon:'fa-solid fa-user' , group:'Account' , minimum:'teacher'}
]

export const studentSidebarLinks : SidebarLink[] = [
    {to:'/' , label:'Home' , icon:'fa-solid fa-house' , group:'Learn' , minimum:'student'},
    {to:'/courses' , label:'All Courses' , icon:'fa-solid fa-magnifying-glass' , group:'Learn' , minimum:'student'},
    {to:'/my-courses' , label:'My Courses' , icon:'fa-solid fa-book-open' , group:'Learn' , minimum:'student'},
    {to:'/certificates' , label:'Certificates' , icon:'fa-solid fa-award' , group:'Learn' , minimum:'student'},
    {to:'/notifications' , label:'Notifications' , icon:'fa-solid fa-bell' , group:'Account' , minimum:'student'},
    {to:'/profile' , label:'Profile' , icon:'fa-solid fa-user' , group:'Account' , minimum:'student'}
]

export const levelOptions : SelectOption[] = [
    {value:'beginner' , label:'Beginner'},
    {value:'intermediate' , label:'Intermediate'},
    {value:'advanced' , label:'Advanced'}
]

export const userRoleOptions : SelectOption[] = [
    {value:'' , label:'Everyone'},
    {value:'student' , label:'Students'},
    {value:'teacher' , label:'Teachers'},
    {value:'admin' , label:'Admins'}
]

export const staffRoleOptions : SelectOption[] = [
    {value:'teacher' , label:'Teacher'},
    {value:'admin' , label:'Admin'}
]

export const userStatusOptions : SelectOption[] = [
    {value:'active' , label:'Active'},
    {value:'suspended' , label:'Suspended'}
]

// only the super admin may look at removed accounts
export const removedStatusOption : SelectOption = {value:'removed' , label:'Removed'}

export const courseStatusOptions : SelectOption[] = [
    {value:'draft' , label:'Draft'},
    {value:'pending' , label:'Waiting for an admin'},
    {value:'changes_requested' , label:'Changes asked for'},
    {value:'rejected' , label:'Rejected'},
    {value:'approved' , label:'Live'},
    {value:'unpublished' , label:'Unpublished'}
]

// the 8 quiz question types , an exam adds essay and file upload
export const quizTypeOptions : SelectOption[] = [
    {value:'single' , label:'Single choice'},
    {value:'multiple' , label:'Multiple choice'},
    {value:'true_false' , label:'True or false'},
    {value:'fill_blank' , label:'Fill in the blanks'},
    {value:'matching' , label:'Matching'},
    {value:'ordering' , label:'Ordering'},
    {value:'hotspot' , label:'Hotspot on a picture'},
    {value:'code' , label:'Code'}
]

export const examTypeOptions : SelectOption[] = [
    ...quizTypeOptions,
    {value:'essay' , label:'Essay'},
    {value:'file_upload' , label:'File upload'}
]

export const languageOptions : SelectOption[] = [
    {value:'python' , label:'Python'},
    {value:'javascript' , label:'JavaScript'},
    {value:'sql' , label:'SQL'}
]

export const fileTypeOptions : SelectOption[] = [
    {value:'pdf' , label:'PDF'},
    {value:'docx' , label:'Word'},
    {value:'zip' , label:'ZIP'},
    {value:'jpg' , label:'JPG'},
    {value:'png' , label:'PNG'}
]

// what a teacher can add to a lesson
export const materialTypes : FileType[] = ['pdf' , 'docx' , 'pptx' , 'xlsx' , 'csv' , 'zip'];

export const codeSelectionOptions : SelectOption[] = [
    {value:'random' , label:'A few at random'},
    {value:'passed_all' , label:'Passed every test'},
    {value:'flagged' , label:'Flagged'}
]

// student side
export const priceOptions : SelectOption[] = [
    {value:'true' , label:'Free'},
    {value:'false' , label:'With a price'}
]

export const sortOptions : SelectOption[] = [
    {value:'newest' , label:'Newest first'},
    {value:'rating' , label:'Top rated'},
    {value:'price' , label:'Lowest price'}
]

export const audienceOptions = [
    {value:'students' , label:'Students'},
    {value:'teachers' , label:'Teachers'},
    {value:'everyone' , label:'Students and teachers'}
];
