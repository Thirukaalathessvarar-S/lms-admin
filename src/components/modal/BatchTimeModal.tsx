import {useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveExamBatch} from '../../store/asyncThunk/examAccessThunk.ts'
import {failLine} from '../../utils/failLine.ts'
import {dateProblem} from '../../utils/readDate.ts'
import {FormModal} from './FormModal.tsx'
import {DateInput} from '../common/DateInput.tsx'
import type {BatchTimeErrors , BatchTimeModalProps} from '../../interfaces/types.ts'

export function BatchTimeModal({examId , batch , time , onClose} : BatchTimeModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const [opensAt , setOpensAt] = useState<string>(time?.opensAt ?? '');
    const [closesAt , setClosesAt] = useState<string>(time?.closesAt ?? '');
    const [errors , setErrors] = useState<BatchTimeErrors>({});

    async function handleSubmit(){
        const found = {opensAt:dateProblem('Opens' , opensAt , true) , closesAt:dateProblem('Closes' , closesAt , true)};
        if(found.opensAt!=='' || found.closesAt!==''){
            setErrors(found);
            return '';
        }
        if(new Date(closesAt) <= new Date(opensAt)){
            setErrors({closesAt:'Closes must be after it opens'});
            return '';
        }
        try{
            await dispatch(saveExamBatch({examId , batchId:batch.id , opensAt , closesAt , token})).unwrap();
            toast.success(`times saved for ${batch.name}`);
            onClose();
            return '';
        }
        catch(err){
            return failLine('The times are not saved' , err , 'Save times');
        }
    }

    return(
        <FormModal title="Exam Times" saveLabel="Save times" isChanged={opensAt!==(time?.opensAt ?? '') || closesAt!==(time?.closesAt ?? '')} problems={[errors.opensAt ?? '' , errors.closesAt ?? '']} onSubmit={handleSubmit} onClose={onClose}>
            <p className="wrap-anywhere">{batch.name} can start the exam only between these two times.</p>
            <div className="flex max-sm:flex-col justify-between items-start gap-y-[18px]">
                <div className="w-[48%] max-sm:w-[100%]"><DateInput label="Opens" value={opensAt} hasTime={true} isTyped={true} isRequired={true} error={errors.opensAt} onChange={(value)=>{setOpensAt(value);setErrors({})}}></DateInput></div>
                <div className="w-[48%] max-sm:w-[100%]"><DateInput label="Closes" value={closesAt} hasTime={true} isTyped={true} isRequired={true} error={errors.closesAt} onChange={(value)=>{setClosesAt(value);setErrors({})}}></DateInput></div>
            </div>
        </FormModal>
    )
}
