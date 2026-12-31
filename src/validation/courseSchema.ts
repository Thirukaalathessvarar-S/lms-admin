import * as yup from 'yup'
import {textRule , optionalText , urlRule , optionalWebAddress , wholeNumber , blankToUndefined} from './rules.ts'
import {meetingPattern} from '../constants/patterns.ts'

export const courseSchema = yup.object({
    title:textRule('Title' , 1 , 120),
    description:textRule('Description' , 1 , 10000),
    category:textRule('Category' , 1 , 50),
    level:yup.string<'beginner' | 'intermediate' | 'advanced'>().required('Level is required').oneOf(['beginner' , 'intermediate' , 'advanced'] , 'Level must be one of the list'),
    price:yup.number().transform(blankToUndefined).typeError('Price must be a number').required('Price is required').min(0 , 'Price must be 0 or more'),
    thumbnailUrl:optionalWebAddress('Cover picture link')
})

export const categorySchema = yup.object({
    name:textRule('Category name' , 1 , 50)
})

export const lessonSchema = yup.object({
    title:textRule('Lesson title' , 1 , 120),
    order:wholeNumber('Order' , 1 , 500),
    videoUrl:urlRule('Video link'),
    durationSeconds:wholeNumber('Length in seconds' , 1 , 86400),
    notes:optionalText('Notes' , 50000),
    section:optionalText('Section' , 120),
    thumbnailUrl:optionalWebAddress('Thumbnail link'),
    transcript:optionalText('Transcript' , 50000)
})

export const liveClassSchema = yup.object({
    title:textRule('Class title' , 1 , 120),
    order:wholeNumber('Order' , 1 , 500),
    meetingUrl:urlRule('Meeting link').matches(meetingPattern , 'Meeting link must be a Google Meet or Zoom link'),
    durationMinutes:wholeNumber('Minutes' , 1 , 720),
    notes:optionalText('Notes' , 50000),
    recordingUrl:yup.string().trim().url('Recording link must be a full link').matches(/^(https:|$)/i , 'Recording link must start with https://')
})

// a saved class whose link the server keeps back until it starts
export const savedClassSchema = liveClassSchema.omit(['meetingUrl'])

export const assignmentSchema = yup.object({
    title:textRule('Title' , 1 , 120),
    instructions:textRule('Instructions' , 1 , 50000),
    maxMb:wholeNumber('Largest file' , 1 , 20),
    maxMarks:wholeNumber('Most marks' , 1 , 1000),
    passMarks:wholeNumber('Marks to pass' , 0 , 1000).test('notAboveMax' , 'Marks to pass must not be above the most marks' , (value , context)=>value===undefined || value <= Number(context.parent.maxMarks))
})

export const gradeSchema = yup.object({
    marks:wholeNumber('Marks' , 0 , 1000),
    feedback:optionalText('Feedback' , 10000)
})

export const noteSchema = textRule('Note' , 1 , 2000);

export const commentSchema = textRule('Question' , 1 , 2000);

export const codeSchema = textRule('Certificate code' , 1 , 100);

// student side
export const reviewSchema = yup.object({
    rating:wholeNumber('Rating' , 1 , 5),
    body:textRule('Review' , 1 , 2000)
})

// a certificate code , like 3f9a-1c07-b2de (older ones are 40 letters and digits)
export const studentCodeSchema = yup.string().trim().lowercase().required('Certificate code is required').matches(/^([0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}|[0-9a-f]{40})$/ , 'Certificate code looks like 3f9a-1c07-b2de , check for a missing part');
