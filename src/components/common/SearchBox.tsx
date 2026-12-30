import {Button} from './Button.tsx'
import type {SearchBoxProps} from '../../interfaces/types.ts'

export function SearchBox({name , placeholder , defaultValue , isLive , onSearch} : SearchBoxProps){
    return(
        <form onSubmit={(event)=>{event.preventDefault();onSearch(String(new FormData(event.currentTarget).get(name) ?? '').trim())}} className="relative w-[100%]">
            <label htmlFor={name} title={placeholder} className="search-icon"><i className="fa-solid fa-magnifying-glass"></i></label>
            <input type="search" id={name} name={name} key={defaultValue} defaultValue={defaultValue} placeholder={placeholder} autoComplete="off" onChange={(event)=>{if(isLive){onSearch(event.target.value.trim())}}} className={`input input-icon ${isLive ? '' : 'search-input'}`}></input>
            {!isLive && <Button label="" type="submit" icon="fa-solid fa-arrow-right" title="Search" variant="btn-icon search-button"></Button>}
        </form>
    )
}
