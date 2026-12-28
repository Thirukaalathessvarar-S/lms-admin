import {fileTypeOptions} from '../../constants/menuProps.ts'
import {CheckOption} from '../button/CheckOption.tsx'
import {Input} from '../common/Input.tsx'
import type {FileType , SettingsFieldsProps} from '../../interfaces/types.ts'

// what a student may hand in as the answer
export function UploadFields({settings , onChange} : SettingsFieldsProps){
    const types = settings.allowedFileTypes ?? [];

    return(
        <div className="flex flex-col gap-[14px]">
            <span className="label">Students may upload *</span>
            <div className="flex flex-wrap gap-x-[20px] gap-y-[10px]">
                {fileTypeOptions.map((option)=><CheckOption key={option.value} label={option.label} isChecked={types.includes(option.value as FileType)} onChange={(isChecked)=>onChange({allowedFileTypes:isChecked ? [...types , option.value as FileType] : types.filter((type)=>type!==option.value)})}></CheckOption>)}
            </div>
            <div className="w-[30%] max-sm:w-[50%]"><Input label="Largest file, MB" name="questionMaxMb" inputMode="decimal" defaultValue={(settings.maxFileSizeBytes ?? 0) / 1024 / 1024} isRequired={true} onChange={(value)=>onChange({maxFileSizeBytes:Math.round(Number(value) * 1024 * 1024)})}></Input></div>
        </div>
    )
}
