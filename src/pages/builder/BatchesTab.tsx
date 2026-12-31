import {useEffect} from 'react'
import {useSearchParams} from 'react-router'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {fetchBatches} from '../../store/asyncThunk/batchThunk.ts'
import useAsk from '../../hooks/UseAsk.ts'
import useListPlace from '../../hooks/UseListPlace.ts'
import {headAsks} from '../../constants/courseAsks.ts'
import {countWord} from '../../utils/format.ts'
import {Button} from '../../components/common/Button.tsx'
import {EmptyState} from '../../components/common/EmptyState.tsx'
import {FailNote} from '../../components/common/FailNote.tsx'
import {ListHead} from '../../components/common/ListHead.tsx'
import {Loader} from '../../components/common/Loader.tsx'
import {PartPicker} from '../../components/common/PartPicker.tsx'
import {BatchAsk} from './BatchAsk.tsx'
import {BatchStudents} from './BatchStudents.tsx'
import type {CourseTabProps} from '../../interfaces/types.ts'

export function BatchesTab({course , addLook} : CourseTabProps){
    const dispatch = useDispatch<AppDispatch>();
    const [searchParams] = useSearchParams();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , listId , loading , error} = useSelector((state:RootState)=>state.batch);
    const {setPlace} = useListPlace([]);
    const isLoading = loading || listId!==course.id;
    const isReady = !isLoading && error==='';
    const batch = items.find((item)=>item.id===searchParams.get('batch')) ?? items[0];
    const {ask , askItem , openAsk , closeAsk} = useAsk(isReady , (name , id)=>headAsks.includes(name) || name==='new-batch' || (name==='divide' && items.length > 0) || (['rename-batch' , 'delete-batch'].includes(name) && items.some((item)=>item.id===id)));

    useEffect(()=>{
        const request = dispatch(fetchBatches({id:course.id , token}));
        return ()=>{
            request.abort();
        };
    },[course.id , token])

    return(
        <section id="batches" className="flex flex-col gap-[20px] max-sm:gap-[12px]">
            <ListHead isTab={true} title="Batches" count={isReady && items.length > 0 ? countWord(items.length , 'batch') : undefined} text="Groups of students, for exams that open at a set time.">
                <div className="btn-group">
                    {items.length > 0 && <div className="max-sm:hidden"><Button label="Divide students" icon="fa-solid fa-shuffle" variant="btn-line" onClick={()=>openAsk('divide')}></Button></div>}
                    <Button label="Add batch" icon="fa-solid fa-plus" variant={addLook} onClick={()=>openAsk('new-batch')}></Button>
                </div>
            </ListHead>
            {isLoading && error==='' && <Loader kind="list" count={3}></Loader>}
            {!loading && error!=='' && <FailNote message="The batches did not load." onRetry={()=>dispatch(fetchBatches({id:course.id , token}))}></FailNote>}
            {isReady && items.length===0 && <EmptyState icon="fa-solid fa-people-group" title="No Batches Yet" text="You only need them when groups take an exam at different times. Press Add batch for the first one."></EmptyState>}
            {isReady && batch &&
                <div className="flex max-lg:flex-col justify-between items-start gap-y-[20px]">
                    <div className="w-[32%] max-lg:w-[100%]"><PartPicker label="Batch" items={items.map((item)=>({id:item.id , label:item.name , icon:'fa-solid fa-people-group'}))} activeId={batch.id} onPick={(id)=>setPlace('batch' , id)}></PartPicker></div>
                    <div className="w-[64%] max-lg:w-[100%]"><BatchStudents key={batch.id} course={course} batch={batch} onAsk={openAsk}></BatchStudents></div>
                </div>
            }
            {isReady && batch && <div className="hidden max-sm:block"><Button label="Divide students" icon="fa-solid fa-shuffle" variant="btn-line" onClick={()=>openAsk('divide')}></Button></div>}
            <BatchAsk ask={ask} courseId={course.id} batch={items.find((item)=>item.id===askItem) ?? null} openId={batch?.id ?? ''} onClose={closeAsk}></BatchAsk>
        </section>
    )
}
