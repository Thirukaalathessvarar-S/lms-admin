import {useEffect , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../store/store.ts'
import {fetchCategories , deleteCategory} from '../store/asyncThunk/categoryThunk.ts'
import usePageTitle from '../hooks/UsePageTitle.ts'
import {CategoryCard} from '../components/card/CategoryCard.tsx'
import {CategoryModal} from '../components/modal/CategoryModal.tsx'
import {ConfirmModal} from '../components/modal/ConfirmModal.tsx'
import {PageHead} from '../components/common/PageHead.tsx'
import {Button} from '../components/common/Button.tsx'
import {Loader} from '../components/common/Loader.tsx'
import {ErrorState} from '../components/common/ErrorState.tsx'
import {EmptyState} from '../components/common/EmptyState.tsx'
import type {Category} from '../interfaces/types.ts'

export function Categories(){
    usePageTitle('Categories');
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {items , loading , error} = useSelector((state:RootState)=>state.category);
    const [isAdding , setAdding] = useState<boolean>(false);
    const [editing , setEditing] = useState<Category | null>(null);
    const [removing , setRemoving] = useState<Category | null>(null);

    useEffect(()=>{
        const request = dispatch(fetchCategories(token));
        return ()=>{
            request.abort();
        };
    },[token])

    async function handleDelete(category:Category){
        try{
            await dispatch(deleteCategory({id:category.id , token})).unwrap();
            toast.success('category deleted');
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not delete the category');
        }
    }

    return(
        <section id="categories" className="flex flex-col gap-[24px]">
            <PageHead title="Categories" text="Teachers pick one of these for each course."><Button label="New category" icon="fa-solid fa-plus" onClick={()=>setAdding(true)}></Button></PageHead>
            {loading && <Loader kind="rows" count={3}></Loader>}
            {!loading && error!=='' && <ErrorState message={error} onRetry={()=>dispatch(fetchCategories(token))}></ErrorState>}
            {!loading && error==='' && items.length===0 && <EmptyState icon="fa-solid fa-shapes" title="Add Your First Category" text="A course needs a category before it can be saved."><Button label="New category" icon="fa-solid fa-plus" onClick={()=>setAdding(true)}></Button></EmptyState>}
            {!loading && error==='' && items.length > 0 &&
                <div className="flex flex-wrap gap-x-[2%] gap-y-[20px]">
                    {items.map((category)=><CategoryCard key={category.id} category={category} onEdit={()=>setEditing(category)} onDelete={()=>setRemoving(category)}></CategoryCard>)}
                </div>
            }
            {isAdding && <CategoryModal category={null} onClose={()=>setAdding(false)}></CategoryModal>}
            {editing && <CategoryModal category={editing} onClose={()=>setEditing(null)}></CategoryModal>}
            {removing && <ConfirmModal icon="fa-trash" title="Delete Category" text={`Delete ${removing.name}? A category that courses use cannot be deleted.`} label="Delete" action={()=>handleDelete(removing)} onClose={()=>setRemoving(null)}></ConfirmModal>}
        </section>
    )
}
