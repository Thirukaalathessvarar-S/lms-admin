import {useEffect , useState} from 'react'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {searchPeople} from '../../store/asyncThunk/activityThunk.ts'
import {roleLabel} from '../../utils/roles.ts'
import {Input} from './Input.tsx'
import {Button} from './Button.tsx'
import type {UserPickerProps} from '../../interfaces/types.ts'

export function UserPicker({onPick} : UserPickerProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const {people , searching} = useSelector((state:RootState)=>state.activity);
    const [search , setSearch] = useState<string>('');
    const term = search.trim();

    // waits for a short pause , so typing does not send one request per letter
    useEffect(()=>{
        if(term===''){
            return;
        }
        let request : {abort:()=>void} | null = null;
        const timer = setTimeout(()=>{
            request = dispatch(searchPeople({search:term , token}));
        },300);
        return ()=>{
            clearTimeout(timer);
            request?.abort();
        };
    },[term , token])

    return(
        <div className="flex flex-col gap-[8px]">
            <Input label="Person" name="person" placeholder="Name or email" onChange={setSearch}></Input>
            {term!=='' && !searching && people.length===0 && <p className="small-text">Nobody here matches.</p>}
            {term!=='' && people.map((person)=>(
                <Button key={person.id} label="" variant="pick-row" onClick={()=>onPick({id:person.id , name:`${person.firstName} ${person.lastName}`})}>
                    <span className="label">{person.firstName} {person.lastName} , {roleLabel(person.role)}</span>
                    <span className="small-text wrap-anywhere">{person.email}</span>
                </Button>
            ))}
        </div>
    )
}
