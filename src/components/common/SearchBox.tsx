import {useEffect , useRef , useState} from 'react'
import {Button} from './Button.tsx'
import type {SearchBoxProps} from '../../interfaces/types.ts'

export function SearchBox({name , placeholder , defaultValue , isLive , onSearch} : SearchBoxProps){
    const typedRef = useRef<string>(defaultValue ?? '');
    const [version , setVersion] = useState<number>(0);

    // a live field starts again only when the text was changed from outside , never while typing
    useEffect(()=>{
        if(isLive && defaultValue!==undefined && defaultValue!==typedRef.current){
            typedRef.current = defaultValue;
            setVersion(version + 1);
        }
    },[defaultValue])

    function handleType(value:string){
        typedRef.current = value;
        onSearch(value);
    }

    return(
        <form onSubmit={(event)=>{event.preventDefault();onSearch(String(new FormData(event.currentTarget).get(name) ?? '').trim())}} className="relative w-[100%]">
            <label htmlFor={name} title={placeholder} className="search-icon"><i className="fa-solid fa-magnifying-glass"></i></label>
            <input type="search" id={name} name={name} key={isLive ? version : defaultValue} defaultValue={defaultValue} placeholder={placeholder} maxLength={100} autoComplete="off" onChange={(event)=>{if(isLive){handleType(event.target.value.trim())}}} className={`input input-icon ${isLive ? '' : 'search-input'}`}></input>
            {!isLive && <Button label="" type="submit" icon="fa-solid fa-arrow-right" title="Search" variant="btn-icon search-button"></Button>}
        </form>
    )
}
