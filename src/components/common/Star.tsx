import type {StarProps} from '../../interfaces/types.ts'

// a teak outline around every star , so an empty one still shows
export function Star({fill} : StarProps){
    return(
        <span className="star">
            {fill!=='' && <i className={`${fill} star-fill`}></i>}
            <i className="fa-regular fa-star star-edge"></i>
        </span>
    )
}
