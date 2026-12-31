import type {LearnPanel} from '../interfaces/types.ts'

// the label is also the panel's heading and the name in the top bar
export const learnPanels : LearnPanel[] = [
    {id:'work' , label:'Course Work' , text:'Assignments and exams' , icon:'fa-solid fa-file-pen'},
    {id:'batch' , label:'My Batch' , text:'Your group and its exam times' , icon:'fa-solid fa-users'},
    {id:'review' , label:'Your Review' , text:'Rate this course' , icon:'fa-solid fa-star'}
]
