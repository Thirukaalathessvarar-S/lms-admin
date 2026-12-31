import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {addBatchStudent , fetchBatchStudents , removeBatchStudent} from '../../store/asyncThunk/batchThunk.ts'
import {fetchStudentNames} from '../../store/asyncThunk/enrollmentThunk.ts'
import useAction from '../../hooks/UseAction.ts'
import useStillList from '../../hooks/UseStillList.ts'
import {failLine} from '../../utils/failLine.ts'
import {countWord} from '../../utils/format.ts'
import {Avatar} from '../../components/common/Avatar.tsx'
import {Button} from '../../components/common/Button.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {RowMenu} from '../../components/common/RowMenu.tsx'
import {SearchSelect} from '../../components/common/SearchSelect.tsx'
import type {BatchStudentsProps} from '../../interfaces/types.ts'

export function BatchStudents({course , batch , onAsk} : BatchStudentsProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const names = useSelector((state:RootState)=>state.enrollment.names);
    const {students , openId , studentsLoading , studentsError} = useSelector((state:RootState)=>state.batch);
    const {busyId , failId , failText , runAction} = useAction();
    const [addedId , setAddedId] = useState<string>('');
    const listClass = useStillList(students.length);
    const isLoading = studentsLoading || openId!==batch.id;
    const isReady = !isLoading && studentsError==='';
    const inBatch = students.map((student)=>student.studentId);
    const options = Object.entries(names).filter(([id])=>!inBatch.includes(id)).map(([id , name])=>({value:id , label:name}));

    useEffect(()=>{
        const request = dispatch(fetchStudentNames({id:course.id , token}));
        return ()=>{
            request.abort();
        };
    },[course.id , token])

    useEffect(()=>{
        const request = dispatch(fetchBatchStudents({id:batch.id , token}));
        return ()=>{
            request.abort();
        };
    },[batch.id , token])

    async function handleAdd(studentId:string){
        try{
            await dispatch(addBatchStudent({batchId:batch.id , studentId , token})).unwrap();
            toast.success(`${names[studentId]} is in ${batch.name}`);
            return '';
        }
        catch(err){
            return failLine(`${names[studentId]} is not added` , err , 'Try again').replace(' Press Try again to try again.' , '');
        }
    }

    async function handleRemove(studentId:string , name:string){
        try{
            await dispatch(removeBatchStudent({batchId:batch.id , studentId , token})).unwrap();
            toast.success(`${name} is out of ${batch.name}`);
            return '';
        }
        catch(err){
            return failLine(`${name} is still in the batch` , err , `Take out ${name.split(' ')[0]}`);
        }
    }

    return(
        <div className="flex flex-col gap-[20px] max-sm:gap-[12px]">
            <div className="flex flex-wrap justify-between items-center gap-[10px]">
                <div className="flex flex-wrap items-center gap-[10px]"><h3 className="wrap-anywhere max-lg:hidden">{batch.name}</h3>{isReady && <span className="count-pill">{countWord(students.length , 'student')}</span>}</div>
                <RowMenu title={`More for ${batch.name}`} label="More for this batch" actions={[{label:'Rename batch' , icon:'fa-solid fa-pen' , onPick:()=>onAsk('rename-batch' , batch.id)} , {label:'Delete' , icon:'fa-solid fa-trash' , onPick:()=>onAsk('delete-batch' , batch.id)}]}></RowMenu>
            </div>
            {isLoading && <Loader kind="list" count={3}></Loader>}
            {!isLoading && studentsError!=='' && <FailNote message="The students of this batch did not load." onRetry={()=>dispatch(fetchBatchStudents({id:batch.id , token}))}></FailNote>}
            {isReady && options.length > 0 && <div className="w-[60%] max-sm:w-[100%] flex flex-col gap-[8px]"><SearchSelect key={`${inBatch.join()}-${failId}`} label="Add a student" name="studentId" options={options} placeholder="Type a name" onChange={(id)=>{if(id!==''){setAddedId(id);runAction('add' , ()=>handleAdd(id))}}}></SearchSelect>{busyId==='add' && <p className="small-text">Adding…</p>}{failId==='add' && <FailNote message={failText} onRetry={()=>runAction('add' , ()=>handleAdd(addedId))}></FailNote>}</div>}
            {isReady && students.length===0 && <p>{options.length > 0 ? 'Nobody is in this batch yet. Add a student above.' : 'Nobody is in this batch yet. Students who join the course can be added here.'}</p>}
            {isReady && students.length > 0 &&
                <div className={listClass}>
                    {students.map((student)=>(
                        <div key={student.studentId} className="flex flex-col gap-[6px]">
                            <div className="list-row">
                                <Avatar name={student.studentName}></Avatar>
                                <div className="list-body">
                                    <p className="card-title wrap-anywhere">{student.studentName}</p>
                                    <Button label={`Take out ${student.studentName.split(' ')[0]}`} icon="fa-solid fa-user-minus" variant="tap-link" isLoading={busyId===student.studentId} onClick={()=>runAction(student.studentId , ()=>handleRemove(student.studentId , student.studentName))}></Button>
                                </div>
                            </div>
                            {failId===student.studentId && <FailNote message={failText}></FailNote>}
                        </div>
                    ))}
                </div>
            }
        </div>
    )
}
