import {CourseCover} from '../common/CourseCover.tsx'
import {Button} from '../common/Button.tsx'
import type {CategoryCardProps} from '../../interfaces/types.ts'

export function CategoryCard({category , onEdit , onDelete} : CategoryCardProps){
    return(
        <article className="category-card">
            <div className="category-cover"><CourseCover title={category.name} category={category.name} url={category.coverUrl ?? ''} isPlain={true}></CourseCover></div>
            <h3 className="capitalize">{category.name}</h3>
            <div className="flex flex-wrap justify-between items-center gap-[10px]">
                <Button label={category.coverUrl ? 'Change cover' : 'Add cover'} icon="fa-solid fa-image" variant="btn-quiet" onClick={onEdit}></Button>
                <Button label="Delete" variant="btn-text" onClick={onDelete}></Button>
            </div>
        </article>
    )
}
