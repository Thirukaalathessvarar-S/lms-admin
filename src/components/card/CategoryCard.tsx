import {CourseCover} from '../common/CourseCover.tsx'
import {Button} from '../common/Button.tsx'
import type {CategoryCardProps} from '../../interfaces/types.ts'

export function CategoryCard({category , onEdit , onDelete} : CategoryCardProps){
    return(
        <article className="category-card">
            <div className="category-cover"><CourseCover title={category.name} category={category.name} url={category.coverUrl ?? ''} isPlain={true}></CourseCover></div>
            <p className="card-title capitalize wrap-anywhere">{category.name}</p>
            <div className="flex flex-wrap justify-center items-center gap-x-[20px]">
                <Button label="Edit" icon="fa-solid fa-pen" variant="btn-text" onClick={onEdit}></Button>
                <Button label="Delete" icon="fa-solid fa-trash" variant="btn-text" onClick={onDelete}></Button>
            </div>
        </article>
    )
}
