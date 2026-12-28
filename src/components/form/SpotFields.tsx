import {useRef , useState} from 'react'
import toast from 'react-hot-toast'
import {useDispatch , useSelector} from 'react-redux'
import type {AppDispatch , RootState} from '../../store/store.ts'
import {uploadQuestionFile} from '../../store/asyncThunk/codeThunk.ts'
import {checkFiles , MAX_FILE_BYTES} from '../../utils/fileCheck.ts'
import {FileInput} from '../common/FileInput.tsx'
import {Input} from '../common/Input.tsx'
import type {UploadFieldsProps} from '../../interfaces/types.ts'

const startArea = {leftPercent:35 , topPercent:35 , widthPercent:30 , heightPercent:30};

export function SpotFields({courseId , settings , onChange} : UploadFieldsProps){
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state:RootState)=>state.auth.accessToken) ?? '';
    const imageRef = useRef<HTMLImageElement | null>(null);
    const [preview , setPreview] = useState<string>('');
    const [error , setError] = useState<string>('');
    const [isUploading , setUploading] = useState<boolean>(false);
    const [clickCount , setClickCount] = useState<number>(0);       // a click writes new numbers into the fields
    const area = settings.area ?? startArea;
    const fields: {name:'leftPercent' | 'topPercent' | 'widthPercent' | 'heightPercent'; label:string}[] = [{name:'leftPercent' , label:'Left %'} , {name:'topPercent' , label:'Top %'} , {name:'widthPercent' , label:'Width %'} , {name:'heightPercent' , label:'Height %'}];

    async function handleFile(files:File[]){
        const problem = files.length===0 ? '' : checkFiles(files , ['jpg' , 'png'] , MAX_FILE_BYTES);
        setError(problem);
        if(files.length===0 || problem!==''){
            return;
        }
        setUploading(true);
        try{
            const image = await dispatch(uploadQuestionFile({courseId , file:files[0] , token})).unwrap();
            setPreview(URL.createObjectURL(files[0]));
            onChange({image , area});
        }
        catch(err){
            toast.error(typeof err==='string' ? err : 'could not upload the picture');
        }
        setUploading(false);
    }

    // the click becomes the middle of the area , kept inside the picture
    function handleSpot(clientX:number , clientY:number){
        const box = imageRef.current?.getBoundingClientRect();
        if(!box){
            return;
        }
        const left = (clientX - box.left) / box.width * 100 - area.widthPercent / 2;
        const top = (clientY - box.top) / box.height * 100 - area.heightPercent / 2;
        onChange({area:{...area , leftPercent:Math.round(Math.max(0 , Math.min(100 - area.widthPercent , left))) , topPercent:Math.round(Math.max(0 , Math.min(100 - area.heightPercent , top)))}});
        setClickCount(clickCount + 1);
    }

    return(
        <div className="flex flex-col gap-[14px]">
            <FileInput label={isUploading ? 'Uploading the picture...' : settings.image ? `Picture: ${settings.image.name}. Choose a new file to change it` : 'Picture, JPG or PNG *'} accept=".jpg,.jpeg,.png" isDisabled={isUploading} error={error} onChange={handleFile}></FileInput>
            {preview!=='' &&
                <div className="flex flex-col gap-[8px]">
                    <p className="small-text">Click the middle of the right area.</p>
                    <div className="hotspot-box">
                        <img ref={imageRef} src={preview} alt="The picture of this question" onClick={(event)=>handleSpot(event.clientX , event.clientY)} className="w-[100%] block"></img>
                        <span className="hotspot-area" style={{left:`${area.leftPercent}%` , top:`${area.topPercent}%` , width:`${area.widthPercent}%` , height:`${area.heightPercent}%`}}></span>
                    </div>
                </div>
            }
            {preview==='' && settings.image && <p className="small-text">The saved picture cannot be shown here. The right area stays as it is.</p>}
            <div className="flex flex-wrap justify-between gap-y-[12px]">
                {fields.map((field)=><div key={`${field.name}-${clickCount}`} className="w-[23%] max-sm:w-[47%]"><Input label={field.label} name={field.name} inputMode="decimal" defaultValue={area[field.name]} onChange={(value)=>onChange({area:{...area , [field.name]:value==='' ? NaN : Number(value)}})}></Input></div>)}
            </div>
        </div>
    )
}
