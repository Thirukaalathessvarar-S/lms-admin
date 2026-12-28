import {useEffect} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {addBatchStudent , removeBatchStudent} from '../../store/asyncThunk/batchThunk.ts'
import {fetchStudentNames} from '../../store/asyncThunk/enrollmentThunk.ts'
import {countWord} from '../../utils/format.ts'
import {Button} from '../../components/common/Button.tsx'
import {SearchSelect} from '../../components/common/SearchSelect.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

export function BatchStudents({course} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {items , students , openId , savingId} = useSelector((state:RootState)=>state.batch);
    const batch = items.find((item)=>item.id===openId);
    const inBatch = students.map((student)=>student.studentId);
    const options = Object.entries(names).filter(([id])=>!inBatch.includes(id)).map(([id , name])=>({value:id , label:name}));

    useEffect(()=>{
        const request = dispatch(fetchStudentNames({id:course.id , token}));
        return ()=>{
            request.abort();
        };
    },[course.id , token])

    async function handleAdd(studentId:string){
        if(studentId===''){
            return;
        }
        try{
            await dispatch(addBatchStudent({batchId:openId , studentId , token})).unwrap();
            toast.success('student added');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not add the student');
        }
    }

    async function handleRemove(studentId:string){
        try{
            await dispatch(removeBatchStudent({batchId:openId , studentId , token})).unwrap();
            toast.success('student taken out');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not take the student out');
        }
    }

    return(
        <div className="fact-panel">
            <h3>{batch?.name}</h3>
            <p>{countWord(students.length , 'student')}</p>
            {options.length > 0 && <SearchSelect key={inBatch.join()} label="Add a student" name="studentId" options={options} placeholder="Type a name" onChange={handleAdd}></SearchSelect>}
            {students.map((student)=>(
                <div key={student.studentId} className="flex justify-between items-center gap-[12px]">
                    <p className="label">{student.studentName}</p>
                    <Button label="Take out" variant="btn-text" isLoading={savingId===student.studentId} onClick={()=>handleRemove(student.studentId)}></Button>
                </div>
            ))}
        </div>
    )
}
