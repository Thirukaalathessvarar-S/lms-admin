import {useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {saveExamBatch} from '../../store/asyncThunk/examAccessThunk.ts'
import {Modal} from './Modal.tsx'
import {DateInput} from '../common/DateInput.tsx'
import {Button} from '../common/Button.tsx'
import type {BatchTimeErrors , BatchTimeModalProps} from '../../interfaces/types.ts'

export function BatchTimeModal({examId , batch , time , onClose} : BatchTimeModalProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const saving = useSelector((state:RootState)=>state.examAccess.saving);
    const [opensAt , setOpensAt] = useState<string>(time?.opensAt ?? '');
    const [closesAt , setClosesAt] = useState<string>(time?.closesAt ?? '');
    const [errors , setErrors] = useState<BatchTimeErrors>({});

    async function handleSave(){
        if(opensAt==='' || closesAt===''){
            setErrors({opensAt:opensAt==='' ? 'Opens is required' : '' , closesAt:closesAt==='' ? 'Closes is required' : ''});
            return;
        }
        if(new Date(closesAt) <= new Date(opensAt)){
            setErrors({closesAt:'Closes must be after it opens'});
            return;
        }
        try{
            await dispatch(saveExamBatch({examId , batchId:batch.id , opensAt , closesAt , token})).unwrap();
            toast.success(`times saved for ${batch.name}`);
            onClose();
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not save the times');
        }
    }

    return(
        <Modal title={`Exam Times: ${batch.name}`} onClose={onClose}>
            <form noValidate onSubmit={(event)=>{event.preventDefault();handleSave()}} className="flex flex-col gap-[20px]">
                <div className="flex max-sm:flex-col justify-between items-start gap-y-[18px]">
                    <div className="w-[48%] max-sm:w-[100%]"><DateInput label="Opens" value={opensAt} hasTime={true} isRequired={true} error={errors.opensAt} onChange={(value)=>{setOpensAt(value);setErrors({})}}></DateInput></div>
                    <div className="w-[48%] max-sm:w-[100%]"><DateInput label="Closes" value={closesAt} hasTime={true} isRequired={true} error={errors.closesAt} onChange={(value)=>{setClosesAt(value);setErrors({})}}></DateInput></div>
                </div>
                <div className="flex flex-wrap justify-end gap-[12px]">
                    <Button label="Cancel" variant="btn-quiet" onClick={onClose}></Button>
                    <Button label="Save times" type="submit" isLoading={saving}></Button>
                </div>
            </form>
        </Modal>
    )
}
