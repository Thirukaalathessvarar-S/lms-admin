import * as yup from 'yup'
import {textRule , optionalText , wholeNumber , blankToUndefined} from './rules.ts'

// the parts every question has , each type checks its own fields in the editor
export const questionSchema = yup.object({
    body:textRule('Question' , 1 , 5000),
    marks:yup.number().transform(blankToUndefined).typeError('Marks must be a number').required('Marks is required').moreThan(0 , 'Marks must be more than 0').max(1000 , 'Marks must be at most 1000'),
    explanation:optionalText('Explanation' , 5000)
})

export const quizSchema = yup.object({
    title:textRule('Quiz title' , 1 , 120),
    passPercent:wholeNumber('Pass percent' , 1 , 100),
    timeLimitMinutes:yup.number().transform(blankToUndefined).typeError('Time limit must be a number').integer('Time limit must be a whole number').min(1 , 'Time limit must be at least 1').max(1440 , 'Time limit must be at most 1440')
})

export const examSchema = yup.object({
    title:textRule('Exam title' , 1 , 120),
    instructions:optionalText('Instructions' , 50000),
    passPercent:wholeNumber('Pass percent' , 1 , 100),
    timeLimitMinutes:wholeNumber('Time limit' , 1 , 1440),
    questionCount:wholeNumber('Questions per student' , 1 , 500),
    maxAttempts:wholeNumber('Attempts' , 1 , 100),
    retryWaitHours:wholeNumber('Wait between attempts' , 0 , 8760),
    windowDays:yup.number().transform(blankToUndefined).typeError('Open days must be a number').integer('Open days must be a whole number').min(1 , 'Open days must be at least 1').max(365 , 'Open days must be at most 365')
})

export const penaltySchema = yup.object({
    penaltyPoints:yup.number().transform(blankToUndefined).typeError('Points must be a number').required('Points is required').moreThan(0 , 'Points must be more than 0').max(1000 , 'Points must be at most 1000'),
    reason:textRule('Reason' , 1 , 2000)
})

export const markSchema = yup.object({
    points:yup.number().transform(blankToUndefined).typeError('Points must be a number').min(0 , 'Points must be 0 or more').max(1000 , 'Points must be at most 1000'),
    feedback:optionalText('Feedback' , 10000)
})

export const overrideSchema = yup.object({
    extraMinutes:wholeNumber('Extra minutes' , 0 , 1440),
    extraAttempts:wholeNumber('Extra attempts' , 0 , 20),
    reason:textRule('Reason' , 1 , 2000)
})

export const batchSchema = yup.object({
    name:textRule('Batch name' , 1 , 80)
})
